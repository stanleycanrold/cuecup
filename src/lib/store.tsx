"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { arrivalWindow, deliveryFee, orderTime, PRODUCTS } from "@/lib/catalog";
import { parsePersist, readPersist, subscribePersist, writePersist } from "@/lib/persist";

export type Cart = Record<string, number>;

export type CheckoutDraft = {
  name: string;
  phone: string;
  addr: string;
  note: string;
  mp: string;
};

export type Shopper = {
  name: string;
  phone: string;
};

export type Order = {
  id: string;
  items: { i: number; n: number }[];
  total: number;
  pay: "M-Pesa" | "Cash";
  paid: boolean;
  addr: string;
  phone: string;
  time: string;
  arrival?: string;
};

type Toast = { message: string; cartLink: boolean } | null;

type Store = {
  ready: boolean;
  cart: Cart;
  query: string;
  setQuery: (value: string) => void;
  pay: "M-Pesa" | "Cash";
  setPay: (value: "M-Pesa" | "Cash") => void;
  draft: CheckoutDraft;
  setDraft: (patch: Partial<CheckoutDraft>) => void;
  user: Shopper | null;
  signIn: (user: Shopper) => void;
  signOut: () => void;
  order: Order | null;
  placeOrder: (draft?: CheckoutDraft) => Order | null;
  markPaid: () => void;
  addToCart: (id: number, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  removeFromCart: (id: number) => void;
  count: number;
  subtotal: number;
  fee: number;
  total: number;
  toast: Toast;
  showToast: (message: string, cartLink?: boolean) => void;
  lastWatched: number;
  setLastWatched: (id: number) => void;
  soundOn: boolean;
  toggleSound: () => void;
  peek: { open: boolean; productId: number; video: number };
  openPeek: (productId: number, video?: number) => void;
  closePeek: () => void;
  setPeekProduct: (productId: number) => void;
  setPeekVideo: (video: number) => void;
};

const StoreContext = createContext<Store | null>(null);

const EMPTY_DRAFT: CheckoutDraft = { name: "", phone: "", addr: "", note: "", mp: "" };

function serverSnapshot() {
  return "";
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const cartRaw = useSyncExternalStore(subscribePersist, () => readPersist("cc-cart"), serverSnapshot);
  const userRaw = useSyncExternalStore(subscribePersist, () => readPersist("cc-user"), serverSnapshot);
  const orderRaw = useSyncExternalStore(subscribePersist, () => readPersist("cc-order"), serverSnapshot);
  const ready = useSyncExternalStore(subscribePersist, () => true, () => false);
  const cart = parsePersist<Cart>(cartRaw, {});
  const user = parsePersist<Shopper | null>(userRaw, null);
  const order = parsePersist<Order | null>(orderRaw, null);
  const [query, setQuery] = useState("");
  const [pay, setPay] = useState<"M-Pesa" | "Cash">("M-Pesa");
  const [draft, setDraftState] = useState<CheckoutDraft>(EMPTY_DRAFT);
  const [toast, setToast] = useState<Toast>(null);
  const [lastWatched, setLastWatched] = useState(-1);
  const [soundOn, setSoundOn] = useState(false);
  const [peek, setPeek] = useState({ open: false, productId: 0, video: 0 });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const persistCart = useCallback((next: Cart) => {
    writePersist("cc-cart", JSON.stringify(next));
  }, []);

  const showToast = useCallback((message: string, cartLink = false) => {
    setToast({ message, cartLink });
  }, []);

  const addToCart = useCallback(
    (id: number, quantity = 1) => {
      const next = { ...cart, [id]: Math.min((cart[id] || 0) + quantity, 5) };
      persistCart(next);
      showToast("Added to cart", true);
    },
    [cart, persistCart, showToast],
  );

  const setQuantity = useCallback(
    (id: number, quantity: number) => {
      const next = { ...cart, [id]: Math.max(1, Math.min(5, quantity)) };
      persistCart(next);
    },
    [cart, persistCart],
  );

  const removeFromCart = useCallback(
    (id: number) => {
      const next = { ...cart };
      delete next[id];
      persistCart(next);
    },
    [cart, persistCart],
  );

  const setDraft = useCallback((patch: Partial<CheckoutDraft>) => {
    setDraftState((current) => ({ ...current, ...patch }));
  }, []);

  const signIn = useCallback((next: Shopper) => {
    writePersist("cc-user", JSON.stringify(next));
    setDraftState((current) => ({
      ...current,
      name: current.name || next.name,
      phone: current.phone || next.phone,
    }));
  }, []);

  const signOut = useCallback(() => {
    writePersist("cc-user", null);
    setDraftState(EMPTY_DRAFT);
  }, []);

  const count = useMemo(() => Object.values(cart).reduce((sum, qty) => sum + qty, 0), [cart]);
  const subtotal = useMemo(
    () =>
      Object.entries(cart).reduce((sum, [id, qty]) => {
        const product = PRODUCTS[Number(id)];
        return product ? sum + product.price * qty : sum;
      }, 0),
    [cart],
  );
  const fee = deliveryFee(subtotal);
  const total = subtotal + fee;

  const placeOrder = useCallback((override?: CheckoutDraft) => {
    if (!count) return null;
    const details = override ?? draft;
    const phone = pay === "M-Pesa" ? details.mp || details.phone : details.phone;
    const next: Order = {
      id: `CC-${1000 + Math.floor(Math.random() * 9000)}`,
      items: Object.keys(cart).map((id) => ({ i: Number(id), n: cart[id] })),
      total,
      pay,
      paid: false,
      addr: details.addr,
      phone,
      time: orderTime(),
      arrival: arrivalWindow(),
    };
    writePersist("cc-order", JSON.stringify(next));
    persistCart({});
    return next;
  }, [cart, count, draft, pay, persistCart, total]);

  const markPaid = useCallback(() => {
    if (!order) return;
    writePersist("cc-order", JSON.stringify({ ...order, paid: true }));
  }, [order]);

  const value: Store = {
    ready,
    cart,
    query,
    setQuery,
    pay,
    setPay,
    draft,
    setDraft,
    user,
    signIn,
    signOut,
    order,
    placeOrder,
    markPaid,
    addToCart,
    setQuantity,
    removeFromCart,
    count,
    subtotal,
    fee,
    total,
    toast,
    showToast,
    lastWatched,
    setLastWatched,
    soundOn,
    toggleSound: () => setSoundOn((current) => !current),
    peek,
    openPeek: (productId, video = 0) => setPeek({ open: true, productId, video }),
    closePeek: () =>
      setPeek((current) => {
        if (current.open) setLastWatched(current.productId);
        return { ...current, open: false };
      }),
    setPeekProduct: (productId) => setPeek((current) => ({ ...current, productId, video: 0 })),
    setPeekVideo: (video) => setPeek((current) => ({ ...current, video })),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
