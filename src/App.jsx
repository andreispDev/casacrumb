import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Spinner } from "@astryxdesign/core/Spinner";
import { ScrollToTop } from "./components/ScrollToTop";
import StoreLayout from "./store/StoreLayout";
import Home from "./store/pages/Home";
import Shop from "./store/pages/Shop";
import ProductDetail from "./store/pages/ProductDetail";
import Checkout from "./store/pages/Checkout";
import Blog from "./store/pages/Blog";
import BlogPost from "./store/pages/BlogPost";
import OrderConfirmation from "./store/pages/OrderConfirmation";
import NotFound from "./store/pages/NotFound";

const AdminApp = lazy(() => import("./admin/AdminApp"));

const loading = (
  <span className="flex min-h-dvh items-center justify-center">
    <Spinner size="xl" />
  </span>
);

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          path="admin/*"
          element={
            <Suspense fallback={loading}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:slug" element={<ProductDetail />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="order/:number" element={<OrderConfirmation />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
