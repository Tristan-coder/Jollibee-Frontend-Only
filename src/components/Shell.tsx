import { useEffect, useRef, useState } from "react";
import { ArrowRight, Leaf, MapPin, Menu, ShoppingBag } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { findBranch, findProduct, image } from "../domain/content";
import { currency, materialize, pricing } from "../domain/ordering";
import { useShop } from "../store/shop";
import { Dialog, report } from "./shared";

const links = [
  ["Home", "/"],
  ["Menu", "/menu"],
  ["Smart City", "/locations"],
  ["Eco Rewards", "/rewards"],
  ["Offers", "/promos"],
];
function Brand() {
  return (
    <Link className="brand" to="/">
      <img src="/mark.svg" width="43" height="43" alt="" />
      <span>
        Jollibee <strong>Smart City</strong>
        <small>UNOFFICIAL SCHOOL CONCEPT</small>
      </span>
    </Link>
  );
}
export function Shell() {
  const [nav, setNav] = useState(false),
    [cart, setCart] = useState(false),
    [reset, setReset] = useState(false);
  const data = useShop((s) => s.data),
    warning = useShop((s) => s.warning),
    clear = useShop((s) => s.reset);
  const location = useLocation(),
    first = useRef(true);
  const count = data.lines.reduce((sum, l) => sum + l.quantity, 0);
  const branch = findBranch(data.branchId);
  useEffect(() => {
    const title =
      links.find(([, path]) => path === location.pathname)?.[0] ||
      { "/cart": "Cart", "/checkout": "Checkout" }[location.pathname] ||
      (location.pathname.startsWith("/order/")
        ? "Order status"
        : "Page not found");
    document.title = title + " | Jollibee Smart City School Concept";
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [location.pathname]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="wrap navbar">
          <Brand />
          <nav className="main-nav" aria-label="Main navigation">
            {links.map(([label, path]) => (
              <NavLink key={path} to={path} end>
                {label}
              </NavLink>
            ))}
          </nav>
          <Link className="branch-link" to="/locations">
            <MapPin size={17} />
            {branch?.name ?? "Choose branch"}
          </Link>
          <div className="nav-actions">
            <button
              className="cart-trigger"
              type="button"
              onClick={() => setCart(true)}
            >
              <ShoppingBag size={19} />
              <span className="cart-word">Cart</span>
              <b>{count}</b>
              <span className="sr-only"> items</span>
            </button>
            <button
              className="icon mobile-nav"
              type="button"
              aria-label="Open navigation"
              onClick={() => setNav(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>
      {warning && (
        <p className="storage-warning wrap" role="status">
          {warning}
        </p>
      )}
      <main id="main" tabIndex={-1}>
        <div className="page-transition" key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-top">
            <div>
              <Brand />
              <p>
                Good food, smart stops, and greener choices. Built as a
                frontend-only school demonstration.
              </p>
            </div>
            <nav aria-label="Footer navigation">
              {links.slice(1).map(([label, path]) => (
                <Link key={path} to={path}>
                  {label}
                </Link>
              ))}
            </nav>
            <aside>
              <p>
                <Leaf size={17} /> Smart choices, simulated rewards
              </p>
              <button
                type="button"
                className="text-btn"
                onClick={() => setReset(true)}
              >
                Reset demo data
              </button>
            </aside>
          </div>
          <p className="legal">
            Unofficial student concept, not affiliated with or endorsed by
            Jollibee. Branches, prices, orders, payments, and rewards are
            illustrative.
          </p>
        </div>
      </footer>
      {nav && (
        <Dialog name="navigation" drawer onClose={() => setNav(false)}>
          <p className="overline">EXPLORE</p>
          <h2>Smart City</h2>
          <nav className="drawer-nav" aria-label="Mobile navigation">
            {links.map(([label, path]) => (
              <NavLink key={path} to={path} onClick={() => setNav(false)} end>
                {label}
              </NavLink>
            ))}
          </nav>
        </Dialog>
      )}
      {cart && (
        <Dialog name="cart preview" drawer onClose={() => setCart(false)}>
          <p className="overline">YOUR ORDER</p>
          <h2>Cart preview</h2>
          {data.lines.length ? (
            <>
              <ul className="drawer-lines">
                {data.lines.map((line) => {
                  const item = materialize(line);
                  return (
                    <li key={line.key}>
                      <img
                        width="62"
                        height="62"
                        src={image(
                          findProduct(line.productId)?.image ?? "chicken",
                        )}
                        alt=""
                      />
                      <span>
                        {item.quantity} × {item.name}
                        <small>{item.options.join(" · ")}</small>
                      </span>
                      <b>{currency(item.quantity * item.unit)}</b>
                    </li>
                  );
                })}
              </ul>
              <p className="drawer-total">
                Demo total{" "}
                <b>
                  {currency(pricing(data.lines, data.promo, data.mode).total)}
                </b>
              </p>
              <Link
                className="btn red"
                to="/cart"
                onClick={() => setCart(false)}
              >
                View full cart <ArrowRight size={17} />
              </Link>
            </>
          ) : (
            <>
              <p>Your cart is empty. Find something delicious on the menu.</p>
              <Link
                className="btn red"
                to="/menu"
                onClick={() => setCart(false)}
              >
                Browse menu <ArrowRight size={17} />
              </Link>
            </>
          )}
        </Dialog>
      )}
      {reset && (
        <Dialog name="reset demo data" onClose={() => setReset(false)}>
          <p className="overline">BROWSER DATA</p>
          <h2>Reset this demo?</h2>
          <p>
            This clears this browser’s cart, orders, branch preference, and
            rewards.
          </p>
          <div className="actions">
            <button
              type="button"
              className="btn outline"
              onClick={() => setReset(false)}
            >
              Keep data
            </button>
            <button
              type="button"
              className="btn red"
              onClick={() => {
                const result = clear();
                report(result, "Demo data reset.");
                if (result.ok) setReset(false);
              }}
            >
              Reset demo data now
            </button>
          </div>
        </Dialog>
      )}
      <Toaster position="bottom-right" richColors />
    </>
  );
}
