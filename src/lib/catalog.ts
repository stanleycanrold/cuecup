export type CreatorId = "kevo" | "wanjiru" | "amina" | "zara" | "maya";

export type Clip = { stream?: string; url: string; caption: string; by?: string; demo?: boolean };

export type Product = {
  id: number;
  delivery?: number;
  clip?: Clip;
  previousClips?: Clip[];
  img: string;
  name: string;
  price: number;
  was: number;
  cat: string;
  bought: string;
  by: string;
  views: string;
  vids: CreatorId[];
  ts: string[];
  shop?: string;
  colors?: [string, string][];
  about?: string[];
};

export type Creator = {
  img: string;
  h: string;
  v: string;
};

export const CATS = ["All", "Fashion", "Beauty", "Phone & audio", "Bags", "Home"] as const;

export const CREATORS: Record<CreatorId, Creator> = {
  kevo: { img: "/media/creator-kevo.jpg", h: "kevo.fits", v: "12.4K" },
  wanjiru: { img: "/media/creator-wanjiru.jpg", h: "wanjiru.reviews", v: "5.6K" },
  amina: { img: "/media/creator-amina.jpg", h: "amina.glow", v: "8.1K" },
  zara: { img: "/media/creator-zara.jpg", h: "zara.style", v: "4.9K" },
  maya: { img: "/media/creator-maya.jpg", h: "maya.k", v: "1.8K" },
};

export const VIDEO_TITLES: Record<CreatorId, string> = {
  kevo: "A week of matatu rides",
  wanjiru: "Honest review after 2 weeks",
  amina: "Two weeks on this rose serum",
  zara: "Styling it three ways",
  maya: "My desk setup",
};

export const PRODUCTS: Product[] = [
  {
    id: 0,
    img: "/media/headphones.jpg",
    name: "Wireless headphones, 30h battery",
    price: 2899,
    was: 3900,
    cat: "Phone & audio",
    bought: "200+ bought this month",
    by: "kevo.fits",
    views: "12.4K",
    vids: ["kevo", "wanjiru"],
    ts: ["0:00", "0:31"],
    shop: "Gadget Hub KE",
    colors: [
      ["Black", "#1b1b1b"],
      ["Yellow", "#f2c230"],
      ["White", "#f4f4f2"],
    ],
    about: [
      "30 hours of play, 10 min charge = 3 hours",
      "Folds flat for your bag, soft ear cushions",
      "Built-in mic for calls, Bluetooth 5.3",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 1,
    img: "/media/sneakers.jpg",
    name: "Everyday running sneakers",
    price: 3450,
    was: 4500,
    cat: "Fashion",
    bought: "150+ bought this month",
    by: "wanjiru.reviews",
    views: "5.6K",
    vids: ["wanjiru", "zara"],
    ts: ["0:00", "0:33"],
    colors: [
      ["Orange", "#e4572e"],
      ["Grey", "#8d8d8d"],
      ["Black", "#1b1b1b"],
    ],
    about: [
      "Light everyday trainer for walks and short runs",
      "Cushioned sole for hard pavements",
      "Breathable upper you can wipe clean",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 2,
    img: "/media/serum.jpg",
    name: "Rose face serum, 30ml",
    price: 1250,
    was: 0,
    cat: "Beauty",
    bought: "300+ bought this month",
    by: "amina.glow",
    views: "8.1K",
    vids: ["amina", "zara"],
    ts: ["0:00", "0:36"],
    shop: "Glow Naturals",
    colors: [
      ["Rose", "#d4788a"],
      ["Clear", "#f4f4f2"],
    ],
    about: [
      "30ml rose serum for daily use",
      "Light texture that sinks in before makeup",
      "Suitable for most skin types",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 3,
    img: "/media/backpack.jpg",
    name: "Everyday laptop backpack",
    price: 2200,
    was: 2800,
    cat: "Bags",
    bought: "90+ bought this month",
    by: "wanjiru.reviews",
    views: "3.2K",
    vids: ["wanjiru"],
    ts: ["0:08"],
    colors: [
      ["Navy", "#1e2a44"],
      ["Black", "#1b1b1b"],
      ["Grey", "#8d8d8d"],
    ],
    about: [
      "Fits a laptop and a day’s essentials",
      "Padded strap and a front pocket for a phone",
      "Light enough for a commute",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 4,
    img: "/media/lamp.jpg",
    name: "Matte black desk lamp",
    price: 1800,
    was: 0,
    cat: "Home",
    bought: "40+ bought this month",
    by: "maya.k",
    views: "1.8K",
    vids: ["maya"],
    ts: ["0:00"],
    colors: [
      ["Black", "#1b1b1b"],
      ["White", "#f4f4f2"],
    ],
    about: [
      "Matte finish for a desk or bedside table",
      "Aimed light for reading and late work",
      "Compact base that stays put",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 5,
    img: "/media/oil.jpg",
    name: "Amber body oil set, 3 bottles",
    price: 1600,
    was: 2000,
    cat: "Beauty",
    bought: "70+ bought this month",
    by: "zara.style",
    views: "4.9K",
    vids: ["amina", "zara"],
    ts: ["0:22", "0:40"],
    shop: "Glow Naturals",
    colors: [
      ["Amber", "#c68642"],
      ["Rose", "#d4788a"],
    ],
    about: [
      "Set of 3 bottles for daily moisture",
      "Light oil that absorbs without a heavy film",
      "Amber scent, fine for most skin",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 6,
    img: "/media/sunglasses.jpg",
    name: "Round tinted sunglasses",
    price: 850,
    was: 1200,
    cat: "Fashion",
    bought: "110+ bought this month",
    by: "zara.style",
    views: "2.4K",
    vids: ["zara"],
    ts: ["0:19"],
    colors: [
      ["Black", "#1b1b1b"],
      ["Tortoise", "#8a5a32"],
      ["Gold", "#c4a35a"],
    ],
    about: [
      "Round tinted lenses for bright days",
      "Light frame that sits close to the face",
      "Comes with a soft pouch",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 7,
    img: "/media/watch.jpg",
    name: "Classic navy wristwatch",
    price: 2400,
    was: 3200,
    cat: "Fashion",
    bought: "60+ bought this month",
    by: "kevo.fits",
    views: "6.0K",
    vids: ["kevo"],
    ts: ["0:12"],
    shop: "Gadget Hub KE",
    colors: [
      ["Navy", "#1e2a44"],
      ["Black", "#1b1b1b"],
      ["Brown", "#6b4423"],
    ],
    about: [
      "Classic navy face with a simple strap",
      "Easy to read, fine for everyday wear",
      "Light on the wrist",
      "6-month shop warranty, 7-day returns",
    ],
  },
  {
    id: 8,
    img: "/media/bag.jpg",
    name: "Chain shoulder bag, floral",
    price: 1950,
    was: 2600,
    cat: "Bags",
    bought: "80+ bought this month",
    by: "amina.glow",
    views: "3.7K",
    vids: ["amina"],
    ts: ["0:04"],
    colors: [
      ["Floral", "#d4788a"],
      ["Black", "#1b1b1b"],
      ["Cream", "#f3ead7"],
    ],
    about: [
      "Shoulder bag with a chain strap",
      "Fits a phone, keys, and a small wallet",
      "Floral cloth with a structured shape",
      "6-month shop warranty, 7-day returns",
    ],
  },
];

export const HEADPHONE_COLORS = [
  ["Black", "#1b1b1b"],
  ["Yellow", "#f2c230"],
  ["White", "#f4f4f2"],
] as const;

export function productById(id: number) {
  return PRODUCTS.find((product) => product.id === id);
}

export function kes(amount: number) {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

export function discount(product: Product) {
  return product.was ? `-${Math.round((1 - product.price / product.was) * 100)}%` : "";
}

export function deliveryFee(products: Product[]) {
  const fees = new Map<string, number>();
  for (const product of products) {
    const shop = product.shop || "CueCup";
    fees.set(shop, Math.max(fees.get(shop) || 0, product.delivery || 0));
  }
  return [...fees.values()].reduce((sum, fee) => sum + fee, 0);
}

export function arrivalWindow() {
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const part = (days: number) => {
    const date = new Date(Date.now() + days * 864e5);
    return { weekday: weekdays[date.getDay()], day: date.getDate(), month: months[date.getMonth()] };
  };
  const start = part(1);
  const end = part(3);
  const startMonth = start.month === end.month ? "" : ` ${start.month}`;
  return `${start.weekday} ${start.day}${startMonth} – ${end.weekday} ${end.day} ${end.month}`;
}

export function orderTime() {
  return new Date().toLocaleTimeString("en-KE", { hour: "numeric", minute: "2-digit" });
}

export function searchHref(category: string) {
  if (!category || category === "All") return "/search";
  return `/search?cat=${encodeURIComponent(category)}`;
}
