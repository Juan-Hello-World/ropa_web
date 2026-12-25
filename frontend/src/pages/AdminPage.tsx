import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminNewAdminTab } from '../components/admin/AdminNewAdminTab';
import { AdminNewProductTab } from '../components/admin/AdminNewProductTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { useAuth } from '../context/AuthContext';
import { AdminInventoryTab } from '../components/admin/AdminInventoryTab';

export function AdminPage() {
  const { isAdmin, session, logout } = useAuth();
  const [tab, setTab] = useState<'orders' |'inventory' |'new-product' | 'new-admin'>('orders');

  if (!isAdmin) {
    return <AdminLogin />;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Panel de Administración</h1>
          <p className="text-xs text-neutral-500">Conectado como {session?.email}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Cerrar sesión
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-neutral-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === 'orders'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Pedidos
        </button>

          <button
            type="button"
            onClick={()=> setTab('inventory')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              tab==='inventory'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
            }`}
            >
              Inventario / Stock
          </button>

        <button
          type="button"
          onClick={() => setTab('new-product')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === 'new-product'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Nuevo Polo
        </button>
        <button
          type="button"
          onClick={() => setTab('new-admin')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === 'new-admin'
              ? 'bg-neutral-900 text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Nuevo Admin
        </button>
      </div>

      {tab === 'orders' && <AdminOrdersTab />}
      {tab === 'inventory' && <AdminInventoryTab/>}
      {tab === 'new-product' && <AdminNewProductTab />}
      {tab === 'new-admin' && <AdminNewAdminTab />}
    </main>
  );
}