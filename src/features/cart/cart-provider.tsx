"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useSession } from "@/lib/auth-client";

export type CartItem = {
  productId: string;
  quantity: number;
};

export type CartSyncStatus = "syncing" | "ready" | "error";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  hydrated: boolean;
  syncStatus: CartSyncStatus;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  retrySync: () => void;
};

type StoredCart = {
  version: 2;
  ownerUserId: string | null;
  items: CartItem[];
};

const STORAGE_KEY = "nuvera-cart-v2";
const LEGACY_STORAGE_KEY = "nuvera-cart-v1";
const MERGE_KEY = "nuvera-cart-merge-key-v1";
const MAX_CART_LINES = 100;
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

    if (!normalized.has(productId) && normalized.size >= MAX_CART_LINES) continue;
    normalized.set(productId, Math.min(99, (normalized.get(productId) ?? 0) + quantity));
  }

  return Array.from(normalized, ([productId, quantity]) => ({ productId, quantity }));
}

function storedCartValue(ownerUserId: string | null, items: CartItem[]): StoredCart {
  return { version: 2, ownerUserId, items };
}

function getOrCreateMergeKey() {
  const current = window.localStorage.getItem(MERGE_KEY);
  if (current) return current;
  const created = window.crypto.randomUUID();
  window.localStorage.setItem(MERGE_KEY, created);
  return created;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: authSession, isPending: sessionPending } = useSession();
  const sessionUserId = authSession?.user?.id ?? null;
  const isCustomer = authSession?.user?.role === "customer";

  const [items, setItems] = useState<CartItem[]>([]);
  const [cartOwnerUserId, setCartOwnerUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<CartSyncStatus>("syncing");
  const [syncAttempt, setSyncAttempt] = useState(0);

  const latestItemsRef = useRef<CartItem[]>(items);
  const readyUserRef = useRef<string | null>(null);
  const lastServerItemsRef = useRef("");
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    latestItemsRef.current = items;
  }, [items]);

  useEffect(() => {
    let active = true;
    let initialItems: CartItem[] = [];
    let initialOwnerUserId: string | null = null;

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<StoredCart>;
        if (parsed.version === 2 && Array.isArray(parsed.items)) {
          initialItems = normalizeItems(parsed.items);
          initialOwnerUserId =
            typeof parsed.ownerUserId === "string" ? parsed.ownerUserId : null;
        }
      } else {
        const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) initialItems = normalizeItems(JSON.parse(legacy));
      }
    } catch {
      initialItems = [];
      initialOwnerUserId = null;
    }

    void Promise.resolve().then(() => {
      if (!active) return;
      setItems(initialItems);
      setCartOwnerUserId(initialOwnerUserId);
      setHydrated(true);
    });

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        if (!event.newValue) {
          setItems([]);
          setCartOwnerUserId(null);
          return;
        }
        const parsed = JSON.parse(event.newValue) as Partial<StoredCart>;
        if (parsed.version !== 2 || !Array.isArray(parsed.items)) return;
        setItems(normalizeItems(parsed.items));
        setCartOwnerUserId(
          typeof parsed.ownerUserId === "string" ? parsed.ownerUserId : null,
        );
      } catch {
        setItems([]);
        setCartOwnerUserId(null);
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
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(storedCartValue(cartOwnerUserId, items)),
      );
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Keep the in-memory cart usable when browser storage is unavailable.
    }
  }, [items, cartOwnerUserId, hydrated]);

  useEffect(() => {
    if (!hydrated || sessionPending) return;

    let active = true;
    const syncAccountCart = async () => {
      if (!sessionUserId) {
        readyUserRef.current = null;
        if (cartOwnerUserId !== null) {
          setItems([]);
          setCartOwnerUserId(null);
          window.localStorage.removeItem(MERGE_KEY);
          lastServerItemsRef.current = "[]";
        }
        setSyncStatus("ready");
        return;
      }

      if (!isCustomer) {
        setSyncStatus("ready");
        return;
      }

      if (readyUserRef.current === sessionUserId) {
        setSyncStatus("ready");
        return;
      }

      setSyncStatus("syncing");

      let itemsToMerge = normalizeItems(latestItemsRef.current);
      const previousAccountCart =
        cartOwnerUserId !== null && cartOwnerUserId !== sessionUserId;

      if (previousAccountCart) {
        itemsToMerge = [];
        readyUserRef.current = null;
        lastServerItemsRef.current = "";
        setItems([]);
        setCartOwnerUserId(null);
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(storedCartValue(null, [])),
        );
        window.localStorage.removeItem(MERGE_KEY);
      }

      const isAlreadyOwnedByCurrentUser = cartOwnerUserId === sessionUserId;
      const shouldMergeGuestCart = !isAlreadyOwnedByCurrentUser && itemsToMerge.length > 0;

      const response = shouldMergeGuestCart
        ? await fetch("/api/cart/merge", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({
              mergeKey: getOrCreateMergeKey(),
              items: itemsToMerge,
            }),
          })
        : await fetch("/api/cart", { cache: "no-store" });

      if (!response.ok) throw new Error("The customer cart could not be synchronized.");
      const payload = (await response.json()) as { items?: unknown };
      const serverItems = normalizeItems(payload.items);

      if (!active) return;
      readyUserRef.current = sessionUserId;
      lastServerItemsRef.current = JSON.stringify(serverItems);
      setItems(serverItems);
      setCartOwnerUserId(sessionUserId);
      window.localStorage.removeItem(MERGE_KEY);
      setSyncStatus("ready");
    };

    void syncAccountCart().catch(() => {
      if (active) setSyncStatus("error");
    });

    return () => {
      active = false;
    };
  }, [
    hydrated,
    sessionPending,
    sessionUserId,
    isCustomer,
    cartOwnerUserId,
    syncAttempt,
  ]);

  useEffect(() => {
    if (
      !hydrated ||
      sessionPending ||
      !sessionUserId ||
      !isCustomer ||
      readyUserRef.current !== sessionUserId
    ) return;

    const serialized = JSON.stringify(items);
    if (serialized === lastServerItemsRef.current) return;
    const snapshot = normalizeItems(items);

    writeQueueRef.current = writeQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        if (readyUserRef.current !== sessionUserId) return;

        const response = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ items: snapshot }),
        });
        if (!response.ok) throw new Error("The customer cart could not be saved.");

        const payload = (await response.json()) as { items?: unknown };
        const canonicalItems = normalizeItems(payload.items);
        lastServerItemsRef.current = JSON.stringify(canonicalItems);

        if (JSON.stringify(latestItemsRef.current) === serialized) {
          setItems(canonicalItems);
        }
        setSyncStatus("ready");
      })
      .catch(() => {
        setSyncStatus("error");
      });
  }, [items, hydrated, sessionPending, sessionUserId, isCustomer, syncAttempt]);

  const addItem = useCallback((productId: string, quantity = 1) => {
    if (!productId || productId.length > 128 || !Number.isInteger(quantity) || quantity < 1) return;
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (!existing && current.length >= MAX_CART_LINES) return current;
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

  const retrySync = useCallback(() => {
    setSyncStatus("syncing");
    setSyncAttempt((value) => value + 1);
  }, []);

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      hydrated,
      syncStatus,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      retrySync,
    }),
    [
      items,
      hydrated,
      syncStatus,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      retrySync,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
