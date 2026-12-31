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

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  hydrated: boolean;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "nuvera-cart-v1";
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
      quantity < 1
    ) continue;

    normalized.set(productId, Math.min(99, (normalized.get(productId) ?? 0) + quantity));
  }

  return Array.from(normalized, ([productId, quantity]) => ({ productId, quantity }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    let initialItems: CartItem[] = [];

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) initialItems = normalizeItems(JSON.parse(stored));
    } catch {
      initialItems = [];
    }

    void Promise.resolve().then(() => {
      if (!active) return;
      setItems(initialItems);
      setHydrated(true);
    });

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        setItems(normalizeItems(event.newValue ? JSON.parse(event.newValue) : []));
      } catch {
        setItems([]);
      }
    };

    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Keep the in-memory cart usable when browser storage is unavailable.
    }
  }, [items, hydrated]);

  const addItem = useCallback((productId: string, quantity = 1) => {
    if (!productId || productId.length > 128 || !Number.isInteger(quantity) || quantity < 1) return;
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (!existing) return [...current, { productId, quantity: Math.min(99, quantity) }];
      return current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
          : item,
      );
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isInteger(quantity)) return;
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(99, quantity) }
              : item,
          ),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      hydrated,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [items, hydrated, addItem, setQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
