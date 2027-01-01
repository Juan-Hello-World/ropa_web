import { LogOut, Package, Shield, ShoppingBag, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { totalItems, setIsOpen } = useCart();
  const { session, isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="font-display text-2xl font-bold tracking-tight text-neutral-900">
          Textil Store
        </Link>

        <div className="flex items-center gap-3">
          <Link to="/catalogo" className="text-sm font-semibold text-neutral-700 hover:underline"> Home </Link>
          {session ? (
            <div className="flex items-center gap-2 text-xs text-neutral-600">
              <span className="hidden sm:inline font-medium text-neutral-800">
                Hola, {session.fullName.split(' ')[0]}
              </span>
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              ) : (
                <Link
                  to="/my-orders"
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  <Package className="h-3.5 w-3.5" />
                  Mis pedidos
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              <User className="h-3.5 w-3.5" />
              Ingresar
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Carrito</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-neutral-900">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}