import { Route, Routes } from "react-router-dom";
import { AdminAuthProvider, RequireAdmin } from "./AdminAuth";
import AdminLayout from "./AdminLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
import BlogPosts from "./pages/BlogPosts";
import BlogEditor from "./pages/BlogEditor";
import Notifications from "./pages/Notifications";
import Subscribers from "./pages/Subscribers";
import Discounts from "./pages/Discounts";
import Kitchen from "./pages/Kitchen";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import ProductEditor from "./pages/ProductEditor";
import NotFound from "../store/pages/NotFound";

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Overview />} />
          <Route path="orders" element={<Orders />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="subscribers" element={<Subscribers />} />
          <Route path="discounts" element={<Discounts />} />
          <Route path="kitchen" element={<Kitchen />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="settings" element={<Settings />} />
          <Route path="blog" element={<BlogPosts />} />
          <Route path="blog/new" element={<BlogEditor />} />
          <Route path="blog/:id" element={<BlogEditor />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductEditor />} />
          <Route path="products/:id" element={<ProductEditor />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
