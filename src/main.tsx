import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { HomePage, MenuPage, NotFound, PromosPage } from "./pages/HomeMenu";
import "./style.css";

const Cart = lazy(() =>
  import("./pages/OrderFlow").then((m) => ({ default: m.CartPage })),
);
const Checkout = lazy(() =>
  import("./pages/OrderFlow").then((m) => ({ default: m.CheckoutPage })),
);
const Order = lazy(() =>
  import("./pages/OrderFlow").then((m) => ({ default: m.OrderPage })),
);
const Locations = lazy(() =>
  import("./pages/CityRewards").then((m) => ({ default: m.LocationsPage })),
);
const Rewards = lazy(() =>
  import("./pages/CityRewards").then((m) => ({ default: m.RewardsPage })),
);
function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <p className="wrap loading" role="status">
            Loading Smart City…
          </p>
        }
      >
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<HomePage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order/:id" element={<Order />} />
            <Route path="locations" element={<Locations />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="promos" element={<PromosPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
