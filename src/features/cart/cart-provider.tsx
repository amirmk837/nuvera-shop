"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export type CartItem = {
  productId: string;
  quantity: number;
};

type CartMutationResult =
  | { ok: true }
  | { ok: false; requiresLogin?: boolean; message?: string };

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  hydrated: boolean;
  authenticated: boolean | null;
  errorMessage: string | null;
  addItem: (productId: string, quantity?: number) => Promise<CartMutationResult>;
  setQuantity: (productId: string, quantity: number) => Promise<CartMutationResult>;
  removeItem: (productId: string) => Promise<CartMutationResult>;
  clearCart: () => Promise<CartMutationResult>;
  refreshCart: () => Promise<boolean>;
};

const CartContext = createContext<CartContextValue | null>(null);

function normalizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const normalized = new Map<string, number>();

  for (const entry of value) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("productId" in entry) ||
      !("quantity" in entry)
    ) continue;

    const productId = entry.productId;
    const quantity = entry.quantity;
    if (
      typeof productId !== "string" ||
      productId.length < 1 ||
      productId.length > 128 ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) continue;

    normalized.set(productId, Math.min(99, (normalized.get(productId) ?? 0) + quantity));
  }

  return Array.from(normalized, ([productId, quantity]) => ({ productId, quantity }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refreshCart = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/cart", {
      cache: "no-store",
      signal,
    });

    if (response.status === 401) {
      setItems([]);
      setAuthenticated(false);
      setErrorMessage(null);
      return false;
    }

    if (response.status === 403) {
      setItems([]);
      setAuthenticated(true);
      setErrorMessage("سبد خرید فقط برای حساب مشتری فعال است.");
      return false;
    }

    if (!response.ok) throw new Error("Cart request failed.");

    const payload = (await response.json()) as { items?: unknown };
    setItems(normalizeItems(payload.items));
    setAuthenticated(true);
    setErrorMessage(null);
    return true;
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    try {
      window.localStorage.removeItem("nuvera-cart-v1");
    } catch {
      // Browser storage is not required for the authenticated cart.
    }

    void refreshCart(controller.signal)
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        if (active) setErrorMessage("بارگذاری سبد خرید انجام نشد. صفحه را دوباره بارگذاری کنید.");
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [pathname, refreshCart]);

  const sendMutation = useCallback(
    async (
      path: string,
      method: "POST" | "PATCH" | "DELETE",
      payload?: Record<string, string | number>,
    ): Promise<CartMutationResult> => {
      setErrorMessage(null);

      try {
        const response = await fetch(path, {
          method,
          headers: payload ? { "Content-Type": "application/json" } : undefined,
          body: payload ? JSON.stringify(payload) : undefined,
        });

        if (response.status === 401) {
          setItems([]);
          setAuthenticated(false);
          return { ok: false, requiresLogin: true };
        }

        const result = (await response.json().catch(() => ({}))) as { error?: string };
        if (!response.ok) {
          const message = result.error || "به‌روزرسانی سبد خرید انجام نشد.";
          setErrorMessage(message);
          return { ok: false, message };
        }

        const isAuthenticated = await refreshCart();
        if (!isAuthenticated) return { ok: false, requiresLogin: true };
        return { ok: true };
      } catch {
        const message = "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.";
        setErrorMessage(message);
        return { ok: false, message };
      }
    },
    [refreshCart],
  );

  const addItem = useCallback(
    (productId: string, quantity = 1) =>
      sendMutation("/api/cart/items", "POST", { productId, quantity }),
    [sendMutation],
  );

  const setQuantity = useCallback(
    (productId: string, quantity: number) =>
      quantity <= 0
        ? sendMutation("/api/cart/items", "DELETE", { productId })
        : sendMutation("/api/cart/items", "PATCH", { productId, quantity }),
    [sendMutation],
  );

  const removeItem = useCallback(
    (productId: string) => sendMutation("/api/cart/items", "DELETE", { productId }),
    [sendMutation],
  );

  const clearCart = useCallback(
    () => sendMutation("/api/cart", "DELETE"),
    [sendMutation],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      hydrated,
      authenticated,
      errorMessage,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      refreshCart: () => refreshCart(),
    }),
    [
      items,
      hydrated,
      authenticated,
      errorMessage,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      refreshCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
