import { Route, Routes } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { CheckoutPage } from './pages/CheckoutPage';
import { StorePage } from './pages/StorePage';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Navbar />
      <CartDrawer />

      <Routes>
        <Route path="/" element={<StorePage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route
          path="/admin"
          element={
            <AdminPage/>
          }
        />
        <Route path="/login" element={<LoginPage/>}/>
        <Route path="/register" element={<RegisterPage/>}/>
      </Routes>
    </div>
  );
}