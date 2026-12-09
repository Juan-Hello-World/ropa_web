import { Route, Routes } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { CheckoutPage } from './pages/CheckoutPage';
import { StorePage } from './pages/StorePage';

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
            <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-neutral-500">
              Panel de administrador (lo conectamos en el Bloque 3).
            </div>
          }
        />
      </Routes>
    </div>
  );
}