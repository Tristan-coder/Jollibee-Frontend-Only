import { create } from "zustand";
import * as z from "zod/mini";
import {
  findBranch,
  modes,
  payments,
  promoCode,
  zones,
  type Mode,
  type Payment,
} from "../domain/content";
import {
  addLine,
  availableBranches,
  balance,
  checkedLine,
  ecoPoints,
  materialize,
  orderStage,
  pricing,
  updateLine,
  type CartLine,
  type Order,
  type Voucher,
} from "../domain/ordering";

export const storageKey = "jolly-smart-city-v1";
type Snapshot = {
  lines: CartLine[];
  branchId: string;
  mode: Mode;
  promo: string;
  orders: Order[];
  vouchers: Voucher[];
};
const empty: Snapshot = {
  lines: [],
  branchId: "central",
  mode: "pickup",
  promo: "",
  orders: [],
  vouchers: [],
};
const integer = z.int().check(z.gte(0));
const schema = z.object({
  lines: z
    .array(
      z.object({
        key: z.string(),
        productId: z.string(),
        options: z.array(z.string()),
        quantity: integer.check(z.gte(1), z.lte(20)),
      }),
    )
    .check(z.maxLength(60)),
  branchId: z.string(),
  mode: z.enum(modes),
  promo: z.string().check(z.maxLength(24)),
  orders: z.array(
    z.object({
      id: z.string(),
      createdAt: integer,
      branchId: z.string(),
      mode: z.enum(modes),
      payment: z.enum(payments),
      eco: z.boolean(),
      lines: z.array(
        z.object({
          name: z.string(),
          quantity: integer,
          options: z.array(z.string()),
          unit: integer,
        }),
      ),
      subtotal: integer,
      discount: integer,
      fee: integer,
      total: integer,
      prepMinutes: integer.check(z.gte(5), z.lte(15)),
      stage: integer.check(z.lte(3)),
      points: integer,
      zone: z.optional(z.string()),
    }),
  ),
  vouchers: z.array(
    z.object({ id: z.string(), createdAt: integer, cost: z.literal(100) }),
  ),
});
function load(): { data: Snapshot; warning: string } {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { data: empty, warning: "" };
    const data = schema.parse(JSON.parse(raw));
    return {
      data: {
        ...data,
        lines: data.lines.reduce<CartLine[]>((all, line) => {
          const clean = checkedLine(
            line.productId,
            line.options,
            line.quantity,
          );
          return clean ? addLine(all, clean) : all;
        }, []),
        branchId: findBranch(data.branchId)?.services.includes(data.mode)
          ? data.branchId
          : availableBranches(data.mode)[0].id,
      },
      warning: "",
    };
  } catch {
    return {
      data: empty,
      warning:
        "Saved demo data is unavailable or unreadable. You can reset it from the footer.",
    };
  }
}
type Result = { ok: true; id?: string } | { ok: false; reason: string };
type Checkout = { payment: Payment; eco: boolean; zone?: string };
interface Store {
  data: Snapshot;
  warning: string;
  add: (id: string, options: string[], quantity: number) => Result;
  quantity: (key: string, qty: number) => Result;
  setMode: (mode: Mode) => Result;
  pick: (id: string) => Result;
  applyPromo: (code: string) => Result;
  place: (value: Checkout) => Result;
  advance: (id: string) => Result;
  redeem: () => Result;
  reset: () => Result;
}
export const useShop = create<Store>((set, get) => {
  const commit = (data: Snapshot): Result => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      set({ data, warning: "" });
      return { ok: true };
    } catch {
      const reason =
        "Could not save demo data in this browser. Enable site storage and try again.";
      set({ warning: reason });
      return { ok: false, reason };
    }
  };
  const mutate = (next: (current: Snapshot) => Snapshot) =>
    commit(next(get().data));
  return {
    ...load(),
    add: (id, options, quantity) => {
      const line = checkedLine(id, options, quantity);
      if (!line) return { ok: false, reason: "That item is unavailable." };
      const data = get().data,
        previous = data.lines.find((l) => l.key === line.key);
      if (previous && previous.quantity + line.quantity > 20)
        return {
          ok: false,
          reason: "Maximum 20 per item and option combination.",
        };
      if (!previous && data.lines.length >= 60)
        return {
          ok: false,
          reason: "Your demo cart has reached its line limit.",
        };
      return mutate((s) => ({ ...s, lines: addLine(s.lines, line) }));
    },
    quantity: (key, qty) =>
      mutate((s) => ({ ...s, lines: updateLine(s.lines, key, qty) })),
    setMode: (mode) =>
      mutate((s) => ({
        ...s,
        mode,
        branchId: findBranch(s.branchId)?.services.includes(mode)
          ? s.branchId
          : availableBranches(mode)[0].id,
      })),
    pick: (id) => {
      const branch = findBranch(id);
      if (!branch) return { ok: false, reason: "Unknown demo branch." };
      return mutate((s) => ({
        ...s,
        branchId: id,
        mode: branch.services.includes(s.mode) ? s.mode : "pickup",
      }));
    },
    applyPromo: (code) => {
      const normalized = code.trim().toUpperCase();
      if (normalized && normalized !== promoCode)
        return { ok: false, reason: "That demo code is not valid." };
      return mutate((s) => ({ ...s, promo: normalized }));
    },
    place: ({ payment, eco, zone }) => {
      const s = get().data,
        branch = findBranch(s.branchId);
      if (!s.lines.length) return { ok: false, reason: "Your cart is empty." };
      if (!branch?.services.includes(s.mode))
        return {
          ok: false,
          reason: "Choose a branch that supports your order type.",
        };
      if (s.mode === "delivery" && (!zone || !zones.includes(zone)))
        return { ok: false, reason: "Choose a fictional delivery district." };
      if (eco && !branch.eco)
        return {
          ok: false,
          reason: "Reusable containers are not offered at this demo branch.",
        };
      const id =
        "DEMO-" +
        crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
      const price = pricing(s.lines, s.promo, s.mode);
      const order: Order = {
        ...price,
        id,
        branchId: s.branchId,
        createdAt: Date.now(),
        mode: s.mode,
        payment,
        eco,
        zone: s.mode === "delivery" ? zone : undefined,
        lines: s.lines.map(materialize),
        prepMinutes: branch.minutes,
        stage: 0,
        points: ecoPoints(price.subtotal, eco),
      };
      const result = commit({
        ...s,
        orders: [order, ...s.orders],
        lines: [],
        promo: "",
      });
      return result.ok ? { ok: true, id } : result;
    },
    advance: (id) =>
      mutate((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id !== id ? o : { ...o, stage: Math.min(3, orderStage(o) + 1) },
        ),
      })),
    redeem: () => {
      const s = get().data;
      if (balance(s.orders, s.vouchers) < 100)
        return {
          ok: false,
          reason: "You need 100 eco points to redeem a voucher.",
        };
      const id =
        "ECO-" +
        crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
      const result = commit({
        ...s,
        vouchers: [{ id, createdAt: Date.now(), cost: 100 }, ...s.vouchers],
      });
      return result.ok ? { ok: true, id } : result;
    },
    reset: () => {
      try {
        localStorage.removeItem(storageKey);
        set({ data: empty, warning: "" });
        return { ok: true };
      } catch {
        return { ok: false, reason: "Browser storage could not be cleared." };
      }
    },
  };
});
