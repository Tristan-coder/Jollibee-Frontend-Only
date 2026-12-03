import { useState } from "react";
import { Plus, ShoppingBag } from "lucide-react";
import { LazyMotion, m, useReducedMotion } from "motion/react";
const loadMotion = () => import("./motionFeatures").then((f) => f.default);
import { categories, image, type Product } from "../domain/content";
import { currency } from "../domain/ordering";
import { useShop } from "../store/shop";
import { Dialog, report, Stepper } from "./shared";

export function FoodCard({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: (product: Product) => void;
}) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={loadMotion} strict>
      <m.article
        className="food-card"
        initial={reduce ? false : { opacity: 0.94 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="food-media">
          <button
            className="food-photo"
            type="button"
            onClick={() => onOpen(product)}
            aria-label={"View " + product.name}
          >
            <img
              src={image(product.image)}
              alt=""
              width="480"
              height="460"
              loading="lazy"
            />
          </button>
          {product.tag && <span className="food-badge">{product.tag}</span>}
        </div>
        <div className="food-detail">
          <span className="micro">
            {categories.find((c) => c[0] === product.category)?.[1]}
          </span>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <div className="food-bottom">
            <strong>{currency(product.price)}</strong>
            <button
              className="icon add-food"
              type="button"
              aria-label={`Customize ${product.name}`}
              onClick={() => onOpen(product)}
            >
              {product.available ? (
                <Plus size={22} />
              ) : (
                <span aria-hidden="true">–</span>
              )}
            </button>
          </div>
          {!product.available && (
            <p className="sold-out">Unavailable in demo</p>
          )}
        </div>
      </m.article>
    </LazyMotion>
  );
}
export function FoodModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<string[]>([]),
    [qty, setQty] = useState(1);
  const add = useShop((s) => s.add);
  const price =
    product.price +
    (product.options
      ?.filter((o) => selected.includes(o.id))
      .reduce((n, o) => n + o.peso, 0) || 0);
  return (
    <Dialog name={product.name} onClose={onClose}>
      <div className="product-modal">
        <img
          className="modal-food"
          src={image(product.image)}
          width="640"
          height="400"
          alt={product.name}
        />
        <div className="modal-content">
          <p className="overline">DEMO MENU</p>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          {!product.available ? (
            <p className="sold-out">This item is unavailable in the demo.</p>
          ) : (
            <>
              {product.options?.length ? (
                <fieldset className="options">
                  <legend>Make it yours</legend>
                  {product.options.map((o) => (
                    <label key={o.id}>
                      <input
                        type="checkbox"
                        checked={selected.includes(o.id)}
                        onChange={(e) =>
                          setSelected(
                            e.target.checked
                              ? [...selected, o.id]
                              : selected.filter((id) => id !== o.id),
                          )
                        }
                      />
                      <span>{o.label}</span>
                      <strong>+{currency(o.peso)}</strong>
                    </label>
                  ))}
                </fieldset>
              ) : null}
              <div className="product-actions">
                <Stepper label="Meal quantity" value={qty} set={setQty} />
                <button
                  className="btn red"
                  type="button"
                  onClick={() => {
                    const result = add(product.id, selected, qty);
                    report(result, `${qty} × ${product.name} added.`);
                    if (result.ok) onClose();
                  }}
                >
                  <ShoppingBag size={18} /> Add to cart ·{" "}
                  {currency(qty * price)}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}
