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

export type CartItem = {
  productId: string;
  quantity: number;
};

type CartAccess = "customer" | "anonymous" | "forbidden";

type CartSnapshot = {
  access: CartAccess;
  items: CartItem[];
  errorMessage: string | null;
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

async function requestCart(signal?: AbortSignal): Promise<CartSnapshot> {
  const response = await fetch("/api/cart", {
    cache: "no-store",
    signal,
  });

  if (response.status === 401) {
    return { access: "anonymous", items: [], errorMessage: null };
  }

  if (response.status === 403) {
    return {
      access: "forbidden",
      items: [],
      errorMessage: "سبد خرید فقط برای حساب مشتری فعال است.",
    };
  }

  if (!response.ok) {
    throw new Error("Cart request failed.");
  }

  const payload = (await response.json()) as { items?: unknown };
  return {
    access: "customer",
    items: normalizeItems(payload.items),
    errorMessage: null,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const applySnapshot = useCallback((snapshot: CartSnapshot) => {
    setItems(snapshot.items);
    setAuthenticated(snapshot.access !== "anonymous");
    setErrorMessage(snapshot.errorMessage);
  }, []);

  const refreshCart = useCallback(async (signal?: AbortSignal) => {
    const snapshot = await requestCart(signal);
    applySnapshot(snapshot);
    return snapshot.access === "customer";
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    // Discard the retired anonymous-cart cache; server state is authoritative.
    try {
      window.localStorage.removeItem("nuvera-cart-v1");
    } catch {
      // Browser storage may be unavailable; it is not required by the cart.
    }

    const loadCart = () => {
      void requestCart(controller.signal)
        .then((snapshot) => {
          if (active) applySnapshot(snapshot);
        })
        .catch((error: unknown) => {
          if (error instanceof Error && error.name === "AbortError") return;
          if (active) {
            setErrorMessage("بارگذاری سبد خرید انجام نشد. صفحه را دوباره بارگذاری کنید.");
          }
        })
        .finally(() => {
          if (active) setHydrated(true);
        });
    };

    const refreshAfterAuthChange = () => {
      void requestCart()
        .then((snapshot) => {
          if (active) applySnapshot(snapshot);
        })
        .catch(() => {
          if (active) {
            setErrorMessage("به‌روزرسانی سبد خرید انجام نشد. دوباره تلاش کنید.");
          }
        });
    };

    loadCart();
    window.addEventListener("nuvera:auth-changed", refreshAfterAuthChange);
    window.addEventListener("focus", refreshAfterAuthChange);

    return () => {
      active = false;
      controller.abort();
      window.removeEventListener("nuvera:auth-changed", refreshAfterAuthChange);
      window.removeEventListener("focus", refreshAfterAuthChange);
    };
  }, [applySnapshot]);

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

        const isCustomer = await refreshCart();
        if (!isCustomer) {
          return { ok: false, message: "سبد خرید حساب مشتری در دسترس نیست." };
        }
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
