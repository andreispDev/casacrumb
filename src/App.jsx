import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Spinner } from "@astryxdesign/core/Spinner";
import { ScrollToTop } from "./components/ScrollToTop";
import StoreLayout from "./store/StoreLayout";
import Home from "./store/pages/Home";
import NotFound from "./store/pages/NotFound";

// Secondary pages load on demand so the home page stays fast.
const Shop = lazy(() => import("./store/pages/Shop"));
const ProductDetail = lazy(() => import("./store/pages/ProductDetail"));
const Checkout = lazy(() => import("./store/pages/Checkout"));
const OrderConfirmation = lazy(() => import("./store/pages/OrderConfirmation"));
const OrderStatus = lazy(() => import("./store/pages/OrderStatus"));
const Blog = lazy(() => import("./store/pages/Blog"));
const BlogPost = lazy(() => import("./store/pages/BlogPost"));
const Policies = lazy(() => import("./store/pages/Policies"));
const Privacy = lazy(() => import("./store/pages/Privacy"));
const Terms = lazy(() => import("./store/pages/Terms"));
const AdminApp = lazy(() => import("./admin/AdminApp"));

const loading = (
  <span className="flex min-h-[60dvh] items-center justify-center">
    <Spinner size="xl" />
  </span>
);

const page = (el) => <Suspense fallback={loading}>{el}</Suspense>;

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="admin/*" element={page(<AdminApp />)} />
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={page(<Shop />)} />
          <Route path="product/:slug" element={page(<ProductDetail />)} />
          <Route path="checkout" element={page(<Checkout />)} />
          <Route path="order/:number" element={page(<OrderConfirmation />)} />
          <Route path="orders/:id" element={page(<OrderStatus />)} />
          <Route path="blog" element={page(<Blog />)} />
          <Route path="blog/:slug" element={page(<BlogPost />)} />
          <Route path="policies" element={page(<Policies />)} />
          <Route path="privacy" element={page(<Privacy />)} />
          <Route path="terms" element={page(<Terms />)} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
