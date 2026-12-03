import {
  branches,
  findProduct,
  products,
  promoCode,
  type Category,
  type Mode,
  type Payment,
} from "./content";
export const currency = (peso: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(peso);
export const maxQty = 20;
export type CartLine = {
  key: string;
  productId: string;
  options: string[];
  quantity: number;
};
export type OrderLine = {
  name: string;
  quantity: number;
  options: string[];
  unit: number;
};
export type Order = {
  id: string;
  createdAt: number;
  branchId: string;
  mode: Mode;
  payment: Payment;
  eco: boolean;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  fee: number;
  total: number;
  prepMinutes: number;
  stage: number;
  points: number;
  zone?: string;
};
export type Voucher = { id: string; createdAt: number; cost: number };
export const statusNames = [
  "Placed",
  "Preparing",
  "Ready",
  "Completed",
] as const;
const clamp = (value: number) =>
  Math.max(1, Math.min(maxQty, Math.trunc(value) || 1));
export function checkedLine(
  productId: string,
  options: string[],
  quantity: number,
): CartLine | null {
  const product = findProduct(productId);
  if (!product?.available) return null;
  const selected = [
    ...new Set(
      options.filter((id) => product.options?.some((o) => o.id === id)),
    ),
  ].sort();
  return {
    key: [productId, ...selected].join(":"),
    productId,
    options: selected,
    quantity: clamp(quantity),
  };
}
export function addLine(lines: CartLine[], line: CartLine) {
  const current = lines.find((l) => l.key === line.key);
  return current
    ? lines.map((l) =>
        l === current
          ? { ...l, quantity: clamp(l.quantity + line.quantity) }
          : l,
      )
    : [...lines, line];
}
export function updateLine(lines: CartLine[], key: string, quantity: number) {
  return quantity <= 0
    ? lines.filter((l) => l.key !== key)
    : lines.map((l) =>
        l.key === key ? { ...l, quantity: clamp(quantity) } : l,
      );
}
export function materialize(line: CartLine): OrderLine {
  const product = findProduct(line.productId);
  if (!product) throw new Error("Item not found.");
  const selected = (product.options || []).filter((o) =>
    line.options.includes(o.id),
  );
  return {
    name: product.name,
    quantity: line.quantity,
    options: selected.map((o) => o.label),
    unit: product.price + selected.reduce((n, o) => n + o.peso, 0),
  };
}
export function pricing(lines: CartLine[], promo: string, mode: Mode) {
  const subtotal = lines.reduce((total, line) => {
    const item = materialize(line);
    return total + item.unit * item.quantity;
  }, 0);
  const discount =
    promo.trim().toUpperCase() === promoCode && subtotal >= 299
      ? Math.min(100, Math.floor(subtotal / 10))
      : 0;
  const fee = mode === "delivery" && subtotal > 0 ? 49 : 0;
  return { subtotal, discount, fee, total: subtotal - discount + fee };
}
export function ecoPoints(subtotal: number, reusable: boolean) {
  return subtotal > 0 ? Math.floor(subtotal / 20) + (reusable ? 10 : 0) : 0;
}
export function balance(orders: Order[], vouchers: Voucher[]) {
  const earned = [
    ...new Map(orders.map((o) => [o.id, o.points])).values(),
  ].reduce((a, b) => a + b, 0);
  const spent = [
    ...new Map(vouchers.map((v) => [v.id, v.cost])).values(),
  ].reduce((a, b) => a + b, 0);
  return Math.max(0, earned - spent);
}
export function orderStage(order: Order, now = Date.now()) {
  const passed = Math.max(0, now - order.createdAt) / 60_000;
  const timed =
    passed >= order.prepMinutes + 5
      ? 3
      : passed >= order.prepMinutes
        ? 2
        : passed >= 1
          ? 1
          : 0;
  return Math.min(3, Math.max(order.stage, timed));
}
export function availableBranches(mode: Mode) {
  return branches.filter((b) => b.services.includes(mode));
}
export function filterProducts(
  query: string,
  category: Category,
  sort: string,
  availableOnly: boolean,
) {
  const q = query.trim().toLowerCase();
  return products
    .filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!availableOnly || p.available) &&
        `${p.name} ${p.description}`.toLowerCase().includes(q),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
    );
}
