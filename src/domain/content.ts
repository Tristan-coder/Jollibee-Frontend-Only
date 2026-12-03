export const categories = [
  ["all", "All food", "🍽️"],
  ["chicken", "Chicken", "🍗"],
  ["burgers", "Burgers", "🍔"],
  ["pasta", "Pasta", "🍝"],
  ["rice", "Rice meals", "🍚"],
  ["sides", "Sides", "🍟"],
  ["dessert", "Desserts", "🥧"],
  ["drinks", "Drinks", "🥤"],
] as const;
export type Category = (typeof categories)[number][0];
export type Option = { id: string; label: string; peso: number };
export type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "all">;
  price: number;
  image: string;
  description: string;
  featured?: boolean;
  options?: Option[];
  available: boolean;
  tag?: string;
};
const addons = [
  { id: "gravy", label: "Extra gravy", peso: 15 },
  { id: "rice", label: "Extra rice", peso: 25 },
  { id: "drink", label: "Add a drink", peso: 35 },
];
const source: Product[] = [
  {
    id: "chickenjoy",
    name: "1-pc Chickenjoy",
    category: "chicken",
    price: 99,
    image: "chicken",
    description:
      "Golden, crispy fried chicken with steamed rice and rich gravy.",
    featured: true,
    options: addons,
    available: true,
    tag: "BESTSELLER",
  },
  {
    id: "spaghetti",
    name: "Jolly Spaghetti",
    category: "pasta",
    price: 79,
    image: "spaghetti",
    description:
      "Sweet-style Filipino spaghetti with sliced hot dogs and grated cheese.",
    featured: true,
    options: [{ id: "cheese", label: "Extra cheese", peso: 15 }],
    available: true,
    tag: "PINAS FAVORITE",
  },
  {
    id: "burger",
    name: "Cheesy Yumburger",
    category: "burgers",
    price: 89,
    image: "burger",
    description: "A savory beef patty and melty cheese on a soft, toasted bun.",
    featured: true,
    options: [
      { id: "cheese", label: "Extra cheese", peso: 20 },
      { id: "fries", label: "Add fries", peso: 45 },
    ],
    available: true,
  },
  {
    id: "pies",
    name: "Peach Mango Pie",
    category: "dessert",
    price: 55,
    image: "pie",
    description: "A crisp golden hand pie filled with warm peach and mango.",
    featured: true,
    available: true,
    tag: "SWEET PICK",
  },
  {
    id: "bucket",
    name: "6-pc Chickenjoy Bucket",
    category: "chicken",
    price: 499,
    image: "bucket",
    description: "Six crispy pieces of fried chicken, ready for sharing.",
    options: addons,
    available: true,
    tag: "FOR SHARING",
  },
  {
    id: "fries",
    name: "Crispy Jolly Fries",
    category: "sides",
    price: 65,
    image: "fries",
    description: "Golden fries, lightly salted and served hot.",
    options: [{ id: "large", label: "Upgrade to large", peso: 25 }],
    available: true,
  },
  {
    id: "cola",
    name: "Iced Cola",
    category: "drinks",
    price: 49,
    image: "cola",
    description: "A chilled fizzy classic over ice.",
    available: true,
  },
  {
    id: "steak",
    name: "2-pc Burger Steak",
    category: "rice",
    price: 149,
    image: "steak",
    description: "Two beef patties with mushroom gravy and steamed rice.",
    options: addons,
    available: true,
  },
  {
    id: "combo",
    name: "Yumburger Meal",
    category: "burgers",
    price: 169,
    image: "combo",
    description: "A burger, golden fries, and an iced drink in one demo meal.",
    available: true,
  },
  {
    id: "spagbox",
    name: "Jolly Spaghetti Sharing Box",
    category: "pasta",
    price: 249,
    image: "spaghetti",
    description: "Shareable sweet-style spaghetti for the whole table.",
    available: false,
  },
];
export const products = source;
export const findProduct = (id: string) => products.find((p) => p.id === id);
export const image = (name: string) => `/images/${name}.webp`;
export const modes = ["pickup", "dine-in", "delivery"] as const;
export type Mode = (typeof modes)[number];
export const modeTitle: Record<Mode, string> = {
  pickup: "Pickup",
  "dine-in": "Dine-in",
  delivery: "Demo delivery",
};
export type Branch = {
  id: string;
  name: string;
  area: string;
  hours: string;
  minutes: number;
  queue: number;
  x: number;
  y: number;
  services: Mode[];
  eco: boolean;
};
export const branches: Branch[] = [
  {
    id: "central",
    name: "Central Plaza",
    area: "Downtown District",
    hours: "8 AM–9 PM",
    minutes: 8,
    queue: 3,
    x: 459,
    y: 321,
    services: ["pickup", "dine-in", "delivery"],
    eco: true,
  },
  {
    id: "riverside",
    name: "Riverside Commons",
    area: "Riverwalk District",
    hours: "9 AM–9 PM",
    minutes: 6,
    queue: 2,
    x: 706,
    y: 168,
    services: ["pickup", "dine-in"],
    eco: true,
  },
  {
    id: "university",
    name: "University Loop",
    area: "Campus District",
    hours: "7 AM–8 PM",
    minutes: 12,
    queue: 6,
    x: 229,
    y: 183,
    services: ["pickup", "delivery"],
    eco: false,
  },
  {
    id: "garden",
    name: "Garden Park",
    area: "South Green District",
    hours: "10 AM–9 PM",
    minutes: 10,
    queue: 4,
    x: 662,
    y: 497,
    services: ["pickup", "dine-in", "delivery"],
    eco: true,
  },
];
export const findBranch = (id: string) => branches.find((b) => b.id === id);
export const promoCode = "JOLLY10";
export const zones = [
  "Downtown District",
  "Riverwalk District",
  "Campus District",
  "South Green District",
];
export const payments = ["cash-demo", "wallet-demo"] as const;
export type Payment = (typeof payments)[number];
export const paymentLabel: Record<Payment, string> = {
  "cash-demo": "Cash simulation",
  "wallet-demo": "Wallet simulation",
};
