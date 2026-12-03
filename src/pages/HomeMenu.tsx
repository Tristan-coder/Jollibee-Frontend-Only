import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  TicketPercent,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import {
  categories,
  image,
  products,
  promoCode,
  type Category,
  type Product,
} from "../domain/content";
import { filterProducts } from "../domain/ordering";
import { useShop } from "../store/shop";
import { FoodCard, FoodModal } from "../components/Food";
import { Empty, PageIntro, report } from "../components/shared";

const smart = [
  {
    icon: MapPin,
    title: "Find your branch",
    text: "Explore pickup, dine-in, and demo delivery across four fictional neighborhoods.",
    to: "/locations",
    link: "Open city map",
  },
  {
    icon: Bike,
    title: "Track your order",
    text: "Watch your order move from placed to ready in a simulated timeline.",
    to: "/cart",
    link: "Start a demo order",
  },
  {
    icon: Leaf,
    title: "Earn eco points",
    text: "Try a reusable container option and unlock a mock voucher.",
    to: "/rewards",
    link: "Explore rewards",
  },
];
export function HomePage() {
  const [product, setProduct] = useState<Product | null>(null);
  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="hero-tag">
              <Sparkles size={15} /> THE SMART CITY FOOD DEMO
            </p>
            <h1>
              Big Flavors.
              <br />
              <em>Big Smiles.</em>
            </h1>
            <p>
              From crispy Chickenjoy to sweet-style spaghetti. Pick a meal, find
              a branch, and see a smarter way to order.
            </p>
            <div className="actions">
              <Link className="btn yellow" to="/menu">
                Explore the Menu <ArrowRight size={19} />
              </Link>
              <Link className="btn hero-outline" to="/locations">
                <MapPin size={18} /> Find a Branch
              </Link>
            </div>
            <p className="hero-foot">
              UNOFFICIAL SCHOOL CONCEPT · NO REAL ORDERS
            </p>
          </div>
          <div className="hero-art">
            <img
              src={image("hero")}
              srcSet={
                image("hero-small") + " 760w, " + image("hero") + " 1480w"
              }
              sizes="(max-width: 760px) 100vw, 64vw"
              width="1536"
              height="1024"
              alt="Crispy fried chicken in a red bucket"
              fetchPriority="high"
            />
            <span className="art-tag">
              <Sparkles size={17} /> Golden, crispy & joyful
            </span>
          </div>
        </div>
      </section>
      <div className="quick-strip">
        <div className="wrap quick-items">
          <span>
            <MapPin /> 4 fictional branches
          </span>
          <span>
            <Bike /> Pickup, dine-in & delivery demo
          </span>
          <span>
            <Leaf /> Eco rewards on every demo order
          </span>
        </div>
      </div>
      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="overline">GOOD FOOD, GOOD MOOD</p>
            <h2>What are you craving?</h2>
          </div>
          <Link className="read-link" to="/menu">
            See full menu <ArrowRight size={18} />
          </Link>
        </div>
        <div className="category-tiles">
          {categories.slice(1).map(([id, label, emoji]) => (
            <Link to={`/menu?category=${id}`} key={id}>
              <span aria-hidden="true">{emoji}</span>
              {label}
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap section feature-section">
        <div className="section-head">
          <div>
            <p className="overline">THE CROWD FAVORITES</p>
            <h2>Big on flavor.</h2>
          </div>
          <Link className="read-link" to="/menu">
            Browse all meals <ArrowRight size={18} />
          </Link>
        </div>
        <div className="food-grid">
          {products
            .filter((p) => p.featured)
            .map((p) => (
              <FoodCard key={p.id} product={p} onOpen={setProduct} />
            ))}
        </div>
      </section>
      <section className="wrap section">
        <div className="offer hero-offer">
          <div>
            <p className="overline">
              <TicketPercent size={16} /> THE CITY SPECIAL
            </p>
            <h2>Make it a meal.</h2>
            <p>
              Get 10% off a demo subtotal of ₱299 or more with{" "}
              <strong>{promoCode}</strong>, up to ₱100 off.
            </p>
            <Link className="btn yellow" to="/promos">
              See the offer <ArrowRight size={17} />
            </Link>
          </div>
          <img
            src={image("combo")}
            alt="Burger, fries and an iced drink"
            width="480"
            height="470"
            loading="lazy"
          />
        </div>
      </section>
      <section className="wrap section smart-section">
        <div className="section-head">
          <div>
            <p className="overline green-word">GOOD FOR THE CITY</p>
            <h2>More than a meal.</h2>
          </div>
        </div>
        <div className="smart-grid">
          {smart.map(({ icon: Icon, title, text, to, link }) => (
            <article className="panel" key={title}>
              <span className="soft-icon">
                <Icon size={25} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <Link className="read-link" to={to}>
                {link} <ArrowUpRight size={17} />
              </Link>
            </article>
          ))}
        </div>
      </section>
      {product && (
        <FoodModal product={product} onClose={() => setProduct(null)} />
      )}
    </>
  );
}
export function MenuPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get("category");
  const category = categories.find((c) => c[0] === raw)?.[0] ?? "all";
  const [query, setQuery] = useState(""),
    [sort, setSort] = useState("featured"),
    [stock, setStock] = useState(false),
    [product, setProduct] = useState<Product | null>(null);
  const visible = filterProducts(query, category, sort, stock);
  const choose = (c: Category) =>
    setParams(c === "all" ? {} : { category: c }, { replace: true });
  const clear = () => {
    choose("all");
    setQuery("");
    setSort("featured");
    setStock(false);
  };
  return (
    <>
      <PageIntro
        eyebrow="THE DEMO MENU"
        title="Find your joy."
        text="Browse crispy classics, sweet favorites, and shareable meals. All menu prices are illustrative."
      />
      <section className="wrap content-margin">
        <div className="chips" role="group" aria-label="Food categories">
          {categories.map(([id, label, emoji]) => (
            <button
              type="button"
              className="chip"
              key={id}
              aria-pressed={category === id}
              onClick={() => choose(id)}
            >
              <span aria-hidden="true">{emoji}</span> {label}
            </button>
          ))}
        </div>
        <div className="menu-filter panel">
          <label className="search-field">
            <span>Search menu</span>
            <span className="input-with-icon">
              <Search size={19} />
              <input
                type="search"
                placeholder="e.g. crispy chicken"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </span>
          </label>
          <label>
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </label>
          <label className="inline">
            <input
              type="checkbox"
              checked={stock}
              onChange={(e) => setStock(e.target.checked)}
            />{" "}
            Available only
          </label>
        </div>
        <div className="result-row">
          <p aria-live="polite">
            {visible.length} {visible.length === 1 ? "item" : "items"}
          </p>
          <button type="button" className="text-btn" onClick={clear}>
            Reset filters
          </button>
        </div>
        {visible.length ? (
          <div className="food-grid">
            {visible.map((p) => (
              <FoodCard key={p.id} product={p} onOpen={setProduct} />
            ))}
          </div>
        ) : (
          <div className="panel empty">
            <h2>No menu matches</h2>
            <p>Try fewer filters or search for a different meal.</p>
            <button className="btn red" type="button" onClick={clear}>
              Clear filters
            </button>
          </div>
        )}
      </section>
      {product && (
        <FoodModal product={product} onClose={() => setProduct(null)} />
      )}
    </>
  );
}
export function PromosPage() {
  const [product, setProduct] = useState<Product | null>(null);
  const apply = useShop((s) => s.applyPromo);
  return (
    <>
      <PageIntro
        eyebrow="DEMO DEALS"
        title="A little extra joy."
        text="Try a demo deal and see the discount applied to the cart. These are not real restaurant offers."
      />
      <section className="wrap content-margin">
        <div className="offer hero-offer">
          <div>
            <p className="overline">
              <TicketPercent size={17} /> DEMO PROMO
            </p>
            <h2>10% off the good stuff.</h2>
            <p>
              Use <strong>{promoCode}</strong> on a demo subtotal of at least
              ₱299. Discount capped at ₱100.
            </p>
            <div className="actions">
              <button
                className="btn yellow"
                type="button"
                onClick={() =>
                  report(
                    apply(promoCode),
                    "JOLLY10 saved. It applies when your subtotal reaches ₱299.",
                  )
                }
              >
                Use JOLLY10
              </button>
              <Link className="btn hero-outline" to="/menu">
                Browse meals <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <img
            src={image("bucket")}
            width="470"
            height="480"
            alt="Fried chicken sharing bucket"
          />
        </div>
        <div className="section-head promo-head">
          <div>
            <p className="overline">BUILD AN ORDER</p>
            <h2>Good to share.</h2>
          </div>
        </div>
        <div className="food-grid">
          {products
            .filter((p) => ["bucket", "combo", "pies", "fries"].includes(p.id))
            .map((p) => (
              <FoodCard key={p.id} product={p} onOpen={setProduct} />
            ))}
        </div>
      </section>
      {product && (
        <FoodModal product={product} onClose={() => setProduct(null)} />
      )}
    </>
  );
}
export function NotFound() {
  return (
    <section className="wrap page-intro">
      <p className="overline">404 · WRONG TURN</p>
      <h1>That page isn’t here.</h1>
      <Empty
        title="Still hungry?"
        text="Let’s get you back to the demo menu."
      />
    </section>
  );
}
