import { Route, Routes } from "react-router-dom";
import { AdminAuthProvider, RequireAdmin } from "./AdminAuth";
import AdminLayout from "./AdminLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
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
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
