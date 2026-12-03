import { lazy, Suspense, useState } from "react";
import {
  ArrowRight,
  Bike,
  Check,
  Clock3,
  Gift,
  Leaf,
  MapPin,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { branches, modeTitle, modes, type Mode } from "../domain/content";
import { balance } from "../domain/ordering";
import { useShop } from "../store/shop";
import { Empty, PageIntro, report } from "../components/shared";

const CityMap = lazy(() => import("../components/CityMap"));
export function LocationsPage() {
  const active = useShop((s) => s.data.branchId),
    pick = useShop((s) => s.pick);
  const [filter, setFilter] = useState<Mode | "all">("all"),
    [focused, focus] = useState(active);
  const shown = branches.filter(
    (b) => filter === "all" || b.services.includes(filter),
  );
  const inspected = shown.find((b) => b.id === focused) ?? shown[0];
  const select = (id: string) => {
    focus(id);
  };
  return (
    <>
      <PageIntro
        eyebrow="SMART CITY MAP"
        title="Find your next stop."
        text="Explore four fictional neighborhoods, compare demo wait times, and choose a branch. This map is usable offline."
        icon={<MapPin size={16} />}
      />
      <section className="wrap content-margin">
        <div
          className="chips branch-chips"
          role="group"
          aria-label="Filter branches"
        >
          {(["all", ...modes] as const).map((m) => (
            <button
              className="chip"
              type="button"
              key={m}
              aria-pressed={m === filter}
              onClick={() => setFilter(m)}
            >
              {m === "all" ? "All branches" : modeTitle[m]}
            </button>
          ))}
        </div>
        <div className="map-layout">
          <div className="stack">
            <Suspense
              fallback={
                <div className="panel empty">Loading the offline map…</div>
              }
            >
              <CityMap items={shown} active={inspected.id} select={select} />
            </Suspense>
            <div className="panel pad branch-details" aria-live="polite">
              <span className="micro">BRANCH DETAILS</span>
              <h2>{inspected.name}</h2>
              <p>
                {inspected.area} · {inspected.hours}
              </p>
              <div className="branch-facts">
                <span>
                  <Clock3 size={17} /> {inspected.minutes} min simulated prep
                </span>
                <span>
                  <Bike size={17} /> {inspected.queue} simulated orders in queue
                </span>
                {inspected.eco && (
                  <span>
                    <Leaf size={17} /> Reusable containers
                  </span>
                )}
              </div>
              <div className="actions">
                <button
                  className="btn red"
                  type="button"
                  onClick={() =>
                    report(pick(inspected.id), inspected.name + " selected.")
                  }
                >
                  {active === inspected.id ? (
                    <>
                      <Check size={17} /> Selected branch
                    </>
                  ) : (
                    "Set as my branch"
                  )}
                </button>
                <Link className="btn outline" to="/menu">
                  Browse menu <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
          <div className="branch-list" aria-label="Fictional branches">
            {shown.map((b) => (
              <button
                type="button"
                key={b.id}
                className="branch-card panel"
                aria-pressed={inspected.id === b.id}
                onClick={() => select(b.id)}
              >
                <span className="soft-icon">
                  <MapPin size={20} />
                </span>
                <span className="branch-label">
                  <strong>{b.name}</strong>
                  <small>
                    {b.area} · {b.hours}
                  </small>
                  <small>
                    {b.services.map((s) => modeTitle[s]).join(" · ")}
                  </small>
                </span>
                {active === b.id && <span className="chosen">Selected</span>}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
export function RewardsPage() {
  const { orders, vouchers } = useShop((s) => s.data),
    redeem = useShop((s) => s.redeem);
  const points = balance(orders, vouchers),
    ecoOrders = orders.filter((o) => o.eco).length;
  const [reveal, setReveal] = useState("");
  return (
    <>
      <PageIntro
        eyebrow="ECO REWARDS"
        title="Greener choices, more joy."
        text="Earn demo points with every order, get a bonus for choosing a reusable container, and unlock a fictional voucher."
        icon={<Leaf size={16} />}
      />
      <section className="wrap content-margin">
        <div className="reward-layout">
          <article className="reward-hero panel">
            <p className="overline">
              <Sparkles size={17} /> YOUR DEMO POINTS
            </p>
            <h2>
              {points} <span>eco points</span>
            </h2>
            <label htmlFor="voucher-progress">
              Progress toward a 100-point voucher
            </label>
            <progress
              id="voucher-progress"
              max={100}
              value={Math.min(points, 100)}
            ></progress>
            <p>
              {points >= 100
                ? "You have enough points to redeem."
                : `${100 - points} more points until your next voucher.`}
            </p>
            <div className="reward-rules">
              <span>1 point per ₱20 of demo subtotal</span>
              <span>+10 for a reusable container</span>
            </div>
          </article>
          <article className="panel pad reward-catalog">
            <span className="soft-icon green">
              <Gift size={25} />
            </span>
            <p className="overline green-word">REWARD CATALOG</p>
            <h2>Eco Thank-You Voucher</h2>
            <p>
              Redeem 100 points for a mock voucher. It has no cash value and
              cannot be used at a restaurant.
            </p>
            <button
              type="button"
              className="btn green-btn"
              disabled={points < 100}
              onClick={() => {
                const result = redeem();
                report(result, "Mock voucher unlocked.");
                if (result.ok) setReveal(result.id ?? "");
              }}
            >
              Redeem 100 points <ArrowRight size={17} />
            </button>
            {reveal && (
              <div className="reward-unlock" role="status">
                <span aria-hidden="true">✦ ✧ ✦</span> Voucher unlocked:{" "}
                <strong>{reveal}</strong>
              </div>
            )}
          </article>
        </div>
        <section className="section">
          <div className="section-head">
            <div>
              <p className="overline green-word">YOUR MILESTONES</p>
              <h2>Small wins add up.</h2>
            </div>
          </div>
          <div className="smart-grid badges">
            {[
              [
                "First order",
                orders.length > 0,
                "Place your first demo order.",
              ],
              ["Eco starter", ecoOrders > 0, "Choose a reusable container."],
              [
                "Voucher club",
                vouchers.length > 0,
                "Redeem your first mock reward.",
              ],
            ].map(([name, earned, hint]) => (
              <article key={String(name)} className="panel pad">
                <span className="soft-icon green">
                  <Trophy size={22} />
                </span>
                <h3>{name}</h3>
                <p>{hint}</p>
                <b className={earned ? "earned" : "muted"}>
                  {earned ? "Unlocked" : "Not unlocked yet"}
                </b>
              </article>
            ))}
          </div>
        </section>
        {orders.length || vouchers.length ? (
          <section className="panel pad ledger">
            <h2>Points activity</h2>
            <ul className="mini-lines">
              {[
                ...orders.map((o) => ({
                  id: o.id,
                  delta: o.points,
                  createdAt: o.createdAt,
                })),
                ...vouchers.map((v) => ({
                  id: v.id,
                  delta: -v.cost,
                  createdAt: v.createdAt,
                })),
              ]
                .sort((a, b) => b.createdAt - a.createdAt)
                .map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.delta >= 0 ? (
                        <Link className="text-btn" to={`/order/${item.id}`}>
                          {item.id}
                        </Link>
                      ) : (
                        item.id
                      )}
                      <small>
                        {new Intl.DateTimeFormat("en-PH", {
                          dateStyle: "medium",
                          timeZone: "Asia/Manila",
                        }).format(item.createdAt)}
                      </small>
                    </span>
                    <b>
                      {item.delta >= 0 ? "+" : ""}
                      {item.delta} points
                    </b>
                  </li>
                ))}
            </ul>
          </section>
        ) : (
          <Empty
            title="No points yet"
            text="Place a demo order to start your points activity."
          />
        )}
      </section>
    </>
  );
}
