import { describe, it, expect } from "vitest";
import {
  addLine,
  availableBranches,
  balance,
  checkedLine,
  ecoPoints,
  filterProducts,
  materialize,
  orderStage,
  pricing,
  updateLine,
  type Order,
} from "../src/domain/ordering";
const build = (id: string, options: string[] = [], quantity = 1) => {
  const line = checkedLine(id, options, quantity);
  if (!line) throw Error("Bad test line");
  return line;
};
const sample: Order = {
  id: "DEMO-ONE",
  createdAt: 10000,
  branchId: "central",
  mode: "pickup",
  payment: "cash-demo",
  eco: true,
  lines: [],
  subtotal: 342,
  discount: 34,
  fee: 0,
  total: 308,
  prepMinutes: 8,
  stage: 0,
  points: 27,
};
describe("catalog and cart", () => {
  it("searches without case sensitivity and respects categories", () =>
    expect(
      filterProducts(" SwEEt ", "pasta", "low", true).map((x) => x.id),
    ).toEqual(["spaghetti"]));
  it("filters unavailable items", () =>
    expect(filterProducts("", "pasta", "low", true)).toHaveLength(1));
  it("does not add an unavailable product", () =>
    expect(checkedLine("spagbox", [], 1)).toBeNull());
  it("normalizes options and prices them once", () =>
    expect(
      materialize(build("chickenjoy", ["gravy", "unknown", "gravy"], 3)),
    ).toMatchObject({ unit: 114, quantity: 3, options: ["Extra gravy"] }));
  it("merges only the same product with same options", () => {
    const a = build("chickenjoy"),
      b = build("chickenjoy", ["gravy"]);
    expect(addLine(addLine([a], b), b).map((l) => l.quantity)).toEqual([1, 2]);
  });
  it("caps quantity and removes empty lines", () => {
    const a = build("chickenjoy");
    expect(updateLine([a], a.key, 100)[0].quantity).toBe(20);
    expect(updateLine([a], a.key, 0)).toEqual([]);
  });
});
describe("order rules", () => {
  it("applies demo promo minimum and integer discount", () => {
    expect(
      pricing([build("chickenjoy", ["gravy"], 3)], "jolly10", "pickup"),
    ).toEqual({ subtotal: 342, discount: 34, fee: 0, total: 308 });
    expect(
      pricing([build("chickenjoy", [], 3)], "JOLLY10", "pickup").discount,
    ).toBe(0);
  });
  it("caps promo discounts and adds delivery only to a nonempty delivery cart", () => {
    expect(pricing([build("bucket", [], 4)], "JOLLY10", "delivery")).toEqual({
      subtotal: 1996,
      discount: 100,
      fee: 49,
      total: 1945,
    });
    expect(pricing([], "JOLLY10", "delivery").fee).toBe(0);
  });
  it("filters branches by services", () =>
    expect(
      availableBranches("delivery").some((b) => b.id === "riverside"),
    ).toBe(false));
  it("progress survives reload because it is computed from timestamp", () =>
    expect(
      [0, 60000, 480000, 780000].map((x) =>
        orderStage(sample, sample.createdAt + x),
      ),
    ).toEqual([0, 1, 2, 3]));
  it("manual presentation cannot move backwards or beyond complete", () => {
    expect(orderStage({ ...sample, stage: 2 }, sample.createdAt)).toBe(2);
    expect(orderStage({ ...sample, stage: 3 }, sample.createdAt)).toBe(3);
  });
  it("floors base points and adds reusable bonus only for nonempty orders", () => {
    expect(ecoPoints(342, true)).toBe(27);
    expect(ecoPoints(342, false)).toBe(17);
    expect(ecoPoints(0, true)).toBe(0);
  });
  it("counts each order and voucher once", () => {
    const voucher = { id: "ECO-ONE", cost: 100, createdAt: 0 };
    expect(
      balance(
        [sample, sample, { ...sample, id: "DEMO-TWO", points: 109 }],
        [voucher, voucher],
      ),
    ).toBe(36);
  });
});
