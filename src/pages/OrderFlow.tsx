import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  Bike,
  Check,
  CircleCheck,
  Clock3,
  CreditCard,
  Leaf,
  MapPin,
  ShoppingBag,
  Trash2,
  Utensils,
} from "lucide-react";
import {
  findBranch,
  findProduct,
  image,
  modes,
  modeTitle,
  payments,
  paymentLabel,
  promoCode,
  zones,
} from "../domain/content";
import {
  availableBranches,
  currency,
  materialize,
  orderStage,
  pricing,
  statusNames,
} from "../domain/ordering";
import { useShop } from "../store/shop";
import {
  Empty,
  PageIntro,
  report,
  Stepper,
  Totals,
} from "../components/shared";

const icons = { pickup: ShoppingBag, "dine-in": Utensils, delivery: Bike };
function Fulfillment() {
  const data = useShop((s) => s.data),
    setMode = useShop((s) => s.setMode),
    pick = useShop((s) => s.pick);
  return (
    <div className="fulfillment">
      <fieldset>
        <legend>How do you want your food?</legend>
        <div className="mode-tiles">
          {modes.map((mode) => {
            const Icon = icons[mode];
            return (
              <label key={mode}>
                <input
                  type="radio"
                  name="mode"
                  checked={mode === data.mode}
                  value={mode}
                  onChange={() => report(setMode(mode))}
                />
                <span>
                  <Icon size={21} />
                  {modeTitle[mode]}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <label>
        Demo branch{" "}
        <select
          value={data.branchId}
          onChange={(e) => report(pick(e.target.value))}
        >
          {availableBranches(data.mode).map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </label>
      <Link className="read-link small" to="/locations">
        <MapPin size={16} /> View fictional branches
      </Link>
    </div>
  );
}
export function CartPage() {
  const data = useShop((s) => s.data),
    quantity = useShop((s) => s.quantity),
    applyPromo = useShop((s) => s.applyPromo);
  const [code, setCode] = useState(data.promo),
    [note, setNote] = useState("");
  const price = pricing(data.lines, data.promo, data.mode);
  return (
    <>
      <PageIntro
        eyebrow="REVIEW YOUR ORDER"
        title="Your cart."
        text="Change quantities, choose a way to get your food, and preview the total."
      />
      <section className="wrap content-margin">
        {!data.lines.length ? (
          <Empty
            title="Nothing in your cart yet"
            text="Add a meal to start your school demo order."
          />
        ) : (
          <div className="checkout-layout">
            <div className="stack">
              <section className="panel cart-panel">
                <h2>Meals in your cart</h2>
                <ul className="cart-list">
                  {data.lines.map((l) => {
                    const line = materialize(l);
                    return (
                      <li key={l.key}>
                        <img
                          width="90"
                          height="90"
                          src={image(
                            findProduct(l.productId)?.image ?? "chicken",
                          )}
                          alt=""
                        />
                        <div className="cart-line-main">
                          <h3>{line.name}</h3>
                          <p>{line.options.join(" · ") || "Standard"}</p>
                          <span>{currency(line.unit)} each</span>
                        </div>
                        <Stepper
                          label={line.name + " quantity"}
                          value={l.quantity}
                          set={(n) => report(quantity(l.key, n))}
                        />
                        <strong>{currency(line.unit * line.quantity)}</strong>
                        <button
                          type="button"
                          className="icon delete"
                          aria-label={"Remove " + line.name}
                          onClick={() =>
                            report(quantity(l.key, 0), "Meal removed.")
                          }
                        >
                          <Trash2 size={19} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <Link className="read-link" to="/menu">
                  Add more food <ArrowRight size={17} />
                </Link>
              </section>
              <section className="panel pad">
                <Fulfillment />
              </section>
            </div>
            <aside className="panel pad summary">
              <h2>Order summary</h2>
              <form
                className="promo-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const result = applyPromo(code);
                  setNote(
                    result.ok
                      ? code.trim()
                        ? "Demo promo saved. Minimum subtotal: ₱299."
                        : "Promo cleared."
                      : result.reason,
                  );
                }}
              >
                <label>
                  Demo promo code
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={promoCode}
                    maxLength={24}
                  />
                </label>
                <button type="submit" className="btn outline">
                  Apply
                </button>
              </form>
              {(note || data.promo) && (
                <p className="small muted" role="status">
                  {note ||
                    (price.discount
                      ? "Demo promo applied."
                      : "Add more items to meet the ₱299 minimum.")}
                </p>
              )}
              <Totals price={price} />
              <Link className="btn red full" to="/checkout">
                Continue to checkout <ArrowRight size={17} />
              </Link>
              <p className="small muted">No money will be collected.</p>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}

const inputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a demo guest name with at least 2 characters.")
    .max(50),
  zone: z
    .string()
    .refine((v) => !v || zones.includes(v), "Choose a listed district."),
  payment: z.enum(payments),
  agree: z
    .boolean()
    .refine((v) => v, "Confirm that you understand this is a demo."),
});
type FormFields = z.input<typeof inputSchema>;
export function CheckoutPage() {
  const data = useShop((s) => s.data),
    place = useShop((s) => s.place),
    navigate = useNavigate();
  const [eco, setEco] = useState(false),
    [error, setError] = useState("");
  const lock = useRef(false);
  const {
    register,
    handleSubmit,
    setValue,
    setError: fieldError,
    formState: { errors },
  } = useForm<FormFields>({
    resolver: zodResolver(inputSchema),
    defaultValues: { name: "", zone: "", payment: "cash-demo", agree: false },
  });
  const branch = findBranch(data.branchId),
    price = pricing(data.lines, data.promo, data.mode);
  if (!data.lines.length)
    return (
      <>
        <PageIntro
          eyebrow="DEMO CHECKOUT"
          title="Checkout."
          text="No real payment or restaurant order takes place."
        />
        <section className="wrap content-margin">
          <Empty
            title="Your cart is empty"
            text="Add something to the cart first."
          />
        </section>
      </>
    );
  return (
    <>
      <PageIntro
        eyebrow="DEMO CHECKOUT"
        title="Almost time to eat."
        text="Fill in a fictional guest name and confirm the simulated order. No personal or payment details are needed."
      />
      <section className="wrap content-margin checkout-layout">
        <form
          className="panel pad checkout-form"
          noValidate
          onSubmit={handleSubmit((values) => {
            if (lock.current) return;
            if (data.mode === "delivery" && !values.zone) {
              fieldError(
                "zone",
                { message: "Choose a fictional delivery district." },
                { shouldFocus: true },
              );
              return;
            }
            lock.current = true;
            setError("");
            const result = place({
              payment: values.payment,
              eco: Boolean(branch?.eco && eco),
              zone: values.zone,
            });
            if (result.ok) navigate("/order/" + result.id, { replace: true });
            else {
              lock.current = false;
              setError(result.reason);
            }
          })}
        >
          <h2>Order details</h2>
          <Fulfillment />
          <div className="form-heading">
            <h3>Guest details</h3>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setValue("name", "Alex Reyes", { shouldValidate: true });
                if (data.mode === "delivery")
                  setValue("zone", zones[0], { shouldValidate: true });
              }}
            >
              Use demo details
            </button>
          </div>
          <label>
            <span id="guest-label">Demo guest name</span>
            <input
              aria-labelledby="guest-label"
              {...register("name")}
              placeholder="e.g. Alex Reyes"
              autoComplete="off"
              maxLength={50}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "guest-error" : undefined}
            />
            {errors.name && (
              <span className="error" id="guest-error">
                {errors.name.message}
              </span>
            )}
          </label>
          {data.mode === "delivery" && (
            <label>
              <span id="zone-label">Fictional delivery district</span>
              <select
                aria-labelledby="zone-label"
                {...register("zone")}
                aria-invalid={Boolean(errors.zone)}
                aria-describedby={errors.zone ? "zone-error" : undefined}
              >
                <option value="">Choose a district</option>
                {zones.map((zone) => (
                  <option key={zone}>{zone}</option>
                ))}
              </select>
              {errors.zone && (
                <span className="error" id="zone-error">
                  {errors.zone.message}
                </span>
              )}
            </label>
          )}
          <fieldset className="payment">
            <legend>Demo Payment · No Real Charge</legend>
            {payments.map((p) => (
              <label key={p} className="inline">
                <input type="radio" value={p} {...register("payment")} />{" "}
                <CreditCard size={18} />
                {paymentLabel[p]}
              </label>
            ))}
          </fieldset>
          <label className="inline eco-choice">
            <input
              type="checkbox"
              checked={Boolean(branch?.eco && eco)}
              disabled={!branch?.eco}
              onChange={(e) => setEco(e.target.checked)}
            />
            <Leaf size={19} />
            <span>
              Reusable container{" "}
              <small>
                {branch?.eco
                  ? "+10 demo eco points"
                  : "Not available at this branch"}
              </small>
            </span>
          </label>
          <label className="inline">
            <input
              type="checkbox"
              {...register("agree")}
              aria-invalid={Boolean(errors.agree)}
              aria-describedby={errors.agree ? "terms-error" : undefined}
            />{" "}
            I understand that this order and payment are simulated.
          </label>
          {errors.agree && (
            <p className="error" id="terms-error">
              {errors.agree.message}
            </p>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button type="submit" className="btn red full">
            Place demo order · {currency(price.total)} <ArrowRight size={17} />
          </button>
        </form>
        <aside className="panel pad summary">
          <h2>Order summary</h2>
          <ul className="mini-lines">
            {data.lines.map((l) => {
              const item = materialize(l);
              return (
                <li key={l.key}>
                  <span>
                    {item.quantity} × {item.name}
                    {item.options.length > 0 && (
                      <small>{item.options.join(" · ")}</small>
                    )}
                  </span>
                  <b>{currency(item.quantity * item.unit)}</b>
                </li>
              );
            })}
          </ul>
          <Totals price={price} />
          <p className="small muted">
            The guest name is validated for the demo but not saved.
          </p>
        </aside>
      </section>
    </>
  );
}

export function OrderPage() {
  const { id } = useParams(),
    data = useShop((s) => s.data),
    advance = useShop((s) => s.advance);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const order = data.orders.find((o) => o.id === id);
  if (!order)
    return (
      <>
        <PageIntro
          eyebrow="DEMO ORDER STATUS"
          title="Order not found."
          text="Demo orders only exist in the browser that placed them."
        />
        <section className="wrap content-margin">
          <Empty
            title="Start a new order"
            text="Pick a meal from the demo menu."
          />
        </section>
      </>
    );
  const eta = new Intl.DateTimeFormat("en-PH", {
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(order.createdAt + order.prepMinutes * 60_000);
  const stage = orderStage(order, now),
    branch = findBranch(order.branchId);
  return (
    <>
      <PageIntro
        eyebrow="BROWSER-ONLY ORDER"
        title="Order placed!"
        text="This is a simulated order. No restaurant received it and nothing was charged."
      />
      <section className="wrap content-margin checkout-layout">
        <div className="stack">
          <section className="panel pad order-confirm">
            <span className="soft-icon green">
              <CircleCheck size={27} />
            </span>
            <div>
              <p className="overline">CONFIRMATION</p>
              <h2>{order.id}</h2>
              <p>
                {modeTitle[order.mode]} · {branch?.name ?? "Demo branch"}
              </p>
              {order.zone && <p>Fictional delivery district: {order.zone}</p>}
            </div>
          </section>
          <section className="panel pad">
            <h2>Order progress</h2>
            <p className="small muted">
              <Clock3 size={17} /> Typical preparation: {order.prepMinutes}{" "}
              simulated minutes
            </p>
            {order.mode === "pickup" && (
              <p className="small muted">
                Estimated demo pickup: {eta} Manila time
              </p>
            )}
            <ol className="timeline">
              {statusNames.map((status, i) => (
                <li
                  key={status}
                  aria-current={stage === i ? "step" : undefined}
                  className={stage >= i ? "reached" : ""}
                >
                  <span>{stage > i ? <Check size={18} /> : i + 1}</span>
                  <strong>{status}</strong>
                </li>
              ))}
            </ol>
            <p role="status">
              Current demo status: <strong>{statusNames[stage]}</strong>
            </p>
            <button
              type="button"
              className="btn outline"
              disabled={stage >= 3}
              onClick={() => report(advance(order.id))}
            >
              Advance demo status <ArrowRight size={17} />
            </button>
          </section>
          <section className="panel pad">
            <h2>Your demo receipt</h2>
            <ul className="mini-lines">
              {order.lines.map((l, i) => (
                <li key={i}>
                  <span>
                    {l.quantity} × {l.name}
                    {l.options.length > 0 && (
                      <small>{l.options.join(" · ")}</small>
                    )}
                  </span>
                  <b>{currency(l.quantity * l.unit)}</b>
                </li>
              ))}
            </ul>
            <Totals price={order} />
            <p>{paymentLabel[order.payment]} · No real charge</p>
            <Link className="read-link" to="/menu">
              Back to the menu <ArrowRight size={17} />
            </Link>
          </section>
        </div>
        <aside className="stack">
          {order.mode === "pickup" && (
            <section className="panel pad qr">
              <h2>Demo pickup QR</h2>
              <div>
                <QRCodeSVG
                  value={`JOLLY-SMART-CITY|SCHOOL-DEMO|PICKUP|${order.id}`}
                  title={"Demo pickup QR for " + order.id}
                  size={154}
                  marginSize={3}
                />
              </div>
              <p className="small muted">
                Contains only this demo reference. Not valid at any restaurant.
              </p>
            </section>
          )}
          <section className="panel pad reward-result">
            <span className="soft-icon green">
              <Leaf size={24} />
            </span>
            <h2>+{order.points} eco points</h2>
            <p>
              {order.eco
                ? "Includes a 10-point reusable-container bonus."
                : "Earned from your demo meal subtotal."}
            </p>
            <Link className="read-link" to="/rewards">
              See your eco rewards <ArrowRight size={17} />
            </Link>
          </section>
        </aside>
      </section>
    </>
  );
}
