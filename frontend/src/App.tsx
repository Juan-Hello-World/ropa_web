import { Route, Routes } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { AdminAccessRoute, GuestOnlyRoute, ProtectedRoute } from './components/RouteGuards';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { StorePage } from './pages/StorePage';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { HomePage } from './pages/HomePage';

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Navbar />
      <CartDrawer />

      <Routes>
        <Route path="/" element={<StorePage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute/>}>
          <Route path ="/my-orders" element={<MyOrdersPage/>}/>
        </Route>

        <Route element={<AdminAccessRoute />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="/" element={<HomePage />} />
<Route path="/catalogo" element={<StorePage />} />

        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Routes>
    </div>
  );
}