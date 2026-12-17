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
import { arrivalWindow, deliveryFee, orderTime, type Product } from "@/lib/catalog";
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
  id: string;
  name: string;
  phone: string;
};

export type Order = {
  token?: string;
  stage?: number;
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
  products: Product[];
  ready: boolean;
  cart: Cart;
  query: string;
  setQuery: (value: string) => void;
  pay: "M-Pesa" | "Cash";
  setPay: (value: "M-Pesa" | "Cash") => void;
  draft: CheckoutDraft;
  setDraft: (patch: Partial<CheckoutDraft>) => void;
  user: Shopper | null;
  orders: Order[];
  selectOrder: (id: string) => void;
  signOut: () => void;
  order: Order | null;
  placeOrder: (draft?: CheckoutDraft) => Promise<Order | null>;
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

export function StoreProvider({ children, products, user }: { children: ReactNode; products: Product[]; user: Shopper | null }) {
  const cartRaw = useSyncExternalStore(subscribePersist, () => readPersist("cc-cart"), serverSnapshot);
  const [accountOrders, setAccountOrders] = useState<Order[]>([]);
  const [selected, selectOrder] = useState("");
  const orderRaw = useSyncExternalStore(subscribePersist, () => readPersist("cc-guest-orders"), serverSnapshot);
  const ready = useSyncExternalStore(subscribePersist, () => true, () => false);
  const cart = useMemo(() => Object.fromEntries(
    Object.entries(parsePersist<Cart>(cartRaw, {})).filter(([id, qty]) =>
      products[Number(id)] && Number.isInteger(qty) && qty > 0 && qty <= 5)
  ), [cartRaw, products]);
  const orders = useMemo(() => user ? accountOrders : parsePersist<Order[]>(orderRaw, []), [user, accountOrders, orderRaw]);
  const order = orders.find(item => item.id === selected) || orders[0] || null;
  const updateOrders = useCallback((next: Order[]) => {
    if (user) setAccountOrders(next);
    else writePersist("cc-guest-orders", JSON.stringify(next));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetch("/api/orders?mine", { cache: "no-store", signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(items => {
        if (Array.isArray(items)) setAccountOrders(current => [...current, ...items.filter(item => !current.some(o => o.id === item.id))]);
      }).catch(() => {});
    return () => controller.abort();
  }, [user]);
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

  const signOut = useCallback(async () => {
    try {
      const res = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
      if (!res.ok) throw Error();
      writePersist("cc-user", null);
      writePersist("cc-cart", null);
      window.location.replace("/");
    } catch {
      showToast("Could not sign out. Please retry.");
    }
  }, [showToast]);

  const count = useMemo(() => Object.values(cart).reduce((sum, qty) => sum + qty, 0), [cart]);
  const subtotal = useMemo(
    () =>
      Object.entries(cart).reduce((sum, [id, qty]) => {
        const product = products[Number(id)];
        return product ? sum + product.price * qty : sum;
      }, 0),
    [cart, products],
  );
  const fee = deliveryFee(Object.keys(cart).map(id => products[Number(id)]));
  const total = subtotal + fee;

  const placeOrder = useCallback(async (override?: CheckoutDraft) => {
    if (!count) return null;
    const details = override ?? draft;
    const phone = pay === "M-Pesa" ? details.mp || details.phone : details.phone;
    const items = Object.keys(cart).map((id) => ({ i: Number(id), n: cart[id] }));
    const referrals = Object.fromEntries(items.map(({ i }) => [i, readPersist("cc-ref-" + i)]));
    const response = await fetch("/api/orders", { method: "POST", body: JSON.stringify({ items, total, referrals, shipping: { name: details.name, addr: details.addr, note: details.note, phone: details.phone, pay } }) });
    if (!response.ok) throw Error("Cannot place order");
    const { id, token, stage } = await response.json();
    const next: Order = {
      id, token, stage, items,
      total,
      pay,
      paid: false,
      addr: details.addr,
      phone,
      time: orderTime(),
      arrival: arrivalWindow(),
    };
    for (const item of items) writePersist("cc-ref-" + item.i, null);
    updateOrders([next, ...orders]);
    selectOrder(id);
    persistCart({});
    return next;
  }, [cart, count, draft, pay, persistCart, total, orders, updateOrders]);

  const syncOrder = useCallback(async (paying = false) => {
    if (!order?.token || order.paid || (paying && order.stage !== 3)) return;
    try {
      const response = await fetch("/api/orders", {
        headers: { "x-order-token": order.token },
        method: paying ? "PATCH" : "GET",
        body: paying ? JSON.stringify({ id: order.id, stage: 4 }) : undefined,
        cache: "no-store",
      });
      if (!response.ok) throw Error();
      const { stage } = await response.json();
      if (stage > (order.stage ?? 0)) {
        const merge = (rows: Order[]) => rows.map(item => item.id === order.id && stage > (item.stage ?? 0)
          ? { ...item, stage, paid: stage === 4 } : item);
        if (user) setAccountOrders(merge);
        else updateOrders(merge(parsePersist<Order[]>(readPersist("cc-guest-orders"), [])));
        if (readPersist("cc-order-alerts") !== "false") showToast("Order " + order.id + " updated");

      }
    } catch {
      if (paying) showToast("Could not record payment. Please retry.");
    }
  }, [order, user, updateOrders, showToast]);

  useEffect(() => {
    if (!order?.token || order.paid) return;
    const refresh = () => { void syncOrder(); };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [order, syncOrder]);

  const markPaid = () => { void syncOrder(true); };

  const value: Store = {
    products,
    ready,
    cart,
    query,
    setQuery,
    pay,
    setPay,
    draft,
    setDraft,
    user,
    orders,
    selectOrder,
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
