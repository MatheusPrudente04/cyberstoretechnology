"use client";

import { createContext, use, useSyncExternalStore, type ReactNode } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  brand?: string;
  priceCents: number;
  variant?: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotalCents: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "cyberstore.cart.v1";
const EMPTY: CartItem[] = [];

/**
 * Store externo (useSyncExternalStore) — lê o localStorage de forma segura
 * na hidratação (server snapshot vazio) e sincroniza entre abas via evento
 * 'storage'. Evita setState síncrono em efeito (regra react-hooks).
 */
let cartItems: CartItem[] = EMPTY;
let initialized = false;
const listeners = new Set<() => void>();

function readFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function commit(next: CartItem[]) {
  cartItems = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage indisponível: mantém estado em memória */
  }
  emit();
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cartItems = readFromStorage();
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CartItem[] {
  if (!initialized) {
    initialized = true;
    cartItems = readFromStorage();
  }
  return cartItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function keyOf(productId: string, variant?: string) {
  return `${productId}::${variant ?? ""}`;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    const key = keyOf(item.productId, item.variant);
    const existing = cartItems.find((i) => keyOf(i.productId, i.variant) === key);
    if (existing) {
      commit(
        cartItems.map((i) =>
          keyOf(i.productId, i.variant) === key
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        ),
      );
    } else {
      commit([...cartItems, { ...item, quantity }]);
    }
  };

  const removeItem = (productId: string, variant?: string) => {
    const key = keyOf(productId, variant);
    commit(cartItems.filter((i) => keyOf(i.productId, i.variant) !== key));
  };

  const updateQuantity = (productId: string, quantity: number, variant?: string) => {
    if (quantity < 1) {
      removeItem(productId, variant);
      return;
    }
    const key = keyOf(productId, variant);
    commit(
      cartItems.map((i) => (keyOf(i.productId, i.variant) === key ? { ...i, quantity } : i)),
    );
  };

  const clear = () => commit(EMPTY);

  const subtotalCents = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  const value: CartContextValue = {
    items,
    count,
    subtotalCents,
    addItem,
    removeItem,
    updateQuantity,
    clear,
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const ctx = use(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}
