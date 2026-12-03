import { useEffect, useRef, type ReactNode } from "react";
import { ArrowRight, Minus, Plus, X } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { currency, maxQty } from "../domain/ordering";

export function Dialog({
  name,
  onClose,
  children,
  drawer = false,
}: {
  name: string;
  onClose: () => void;
  children: ReactNode;
  drawer?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    return () => {
      if (el?.open) el.close();
    };
  }, []);
  return (
    <dialog
      className={drawer ? "drawer" : "modal"}
      ref={dialog}
      aria-label={name}
      onClose={onClose}
    >
      <form method="dialog" className="dialog-close">
        <button type="submit" className="icon" aria-label={"Close " + name}>
          <X size={21} />
        </button>
      </form>
      {children}
    </dialog>
  );
}
export function PageIntro({
  eyebrow,
  title,
  text,
  icon,
}: {
  eyebrow: string;
  title: string;
  text: string;
  icon?: ReactNode;
}) {
  return (
    <section className="wrap page-intro">
      <p className="overline">
        {icon}
        {eyebrow}
      </p>
      <h1>{title}</h1>
      <p>{text}</p>
    </section>
  );
}
export function Empty({
  title,
  text,
  link = "Browse menu",
  to = "/menu",
}: {
  title: string;
  text: string;
  link?: string;
  to?: string;
}) {
  return (
    <div className="empty panel">
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="btn red" to={to}>
        {link}
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}
export function Stepper({
  value,
  set,
  label,
  min = 1,
}: {
  value: number;
  set: (n: number) => void;
  label: string;
  min?: number;
}) {
  return (
    <div className="stepper">
      <button
        type="button"
        disabled={value <= min}
        aria-label={"Decrease " + label}
        onClick={() => set(value - 1)}
      >
        <Minus size={17} />
      </button>
      <output aria-label={label} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        disabled={value >= maxQty}
        aria-label={"Increase " + label}
        onClick={() => set(value + 1)}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}
export function Totals({
  price,
}: {
  price: { subtotal: number; discount: number; fee: number; total: number };
}) {
  return (
    <dl className="totals">
      <div>
        <dt>Subtotal</dt>
        <dd>{currency(price.subtotal)}</dd>
      </div>
      <div>
        <dt>Demo discount</dt>
        <dd>{price.discount ? "−" + currency(price.discount) : currency(0)}</dd>
      </div>
      <div>
        <dt>Delivery fee</dt>
        <dd>{currency(price.fee)}</dd>
      </div>
      <div className="total">
        <dt>Demo total</dt>
        <dd>{currency(price.total)}</dd>
      </div>
    </dl>
  );
}
export function report(
  result: { ok: boolean; reason?: string },
  message?: string,
) {
  if (!result.ok) toast.error(result.reason ?? "The action did not finish.");
  else if (message) toast.success(message);
}
