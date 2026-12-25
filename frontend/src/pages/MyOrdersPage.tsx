import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Eye, Package, RefreshCw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Order, OrderStatus } from '../types/api';

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Pendiente de pago',
  PAID: 'Pagado',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-800',
  PAID: 'bg-emerald-100 text-emerald-800',
  SHIPPED: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-neutral-200 text-neutral-800',
  CANCELLED: 'bg-red-100 text-red-700',
};

export function MyOrdersPage() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);

  const loadMyOrders = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Order[]>('/orders/my-orders', {
        token: session.accessToken,
      });
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar tus pedidos');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    loadMyOrders();
  }, [loadMyOrders]);

  async function handleViewDetail(orderId: string) {
    if (!session) return;
    setLoadingDetailId(orderId);
    setError(null);
    try {
      const detail = await apiFetch<Order>(`/orders/${orderId}`, {
        token: session.accessToken,
      });
      setSelectedOrder(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el detalle del pedido');
    } finally {
      setLoadingDetailId(null);
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al catálogo
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900">Mis Pedidos</h1>
        </div>

        <button
          type="button"
          onClick={loadMyOrders}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Cargando tus pedidos...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center shadow-xs">
          <Package className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm font-medium text-neutral-700">
            Aún no tienes pedidos registrados en tu cuenta.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-neutral-900 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
          >
            Explorar prendas
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs transition hover:border-neutral-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-neutral-500">
                      #{order.id.slice(0, 8)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[order.status]}`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-500">
                    {formatDate(order.createdAt)} · Pago con {order.paymentMethod}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-base font-bold text-neutral-900">
                    S/ {Number(order.total).toFixed(2)}
                  </p>
                  <button
                    type="button"
                    disabled={loadingDetailId === order.id}
                    onClick={() => handleViewDetail(order.id)}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-neutral-800 underline hover:text-neutral-600 disabled:opacity-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {loadingDetailId === order.id ? 'Cargando...' : 'Ver detalle'}
                  </button>
                </div>
              </div>

              <ul className="mt-3 space-y-1 border-t border-neutral-100 pt-2 text-xs text-neutral-700">
                {order.items.map((item, idx) => (
                  <li key={idx}>
                    {item.quantity}× {item.productTitle} (Talla {item.size}) — S/{' '}
                    {Number(item.unitPrice).toFixed(2)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-neutral-900">Detalle del pedido</h2>
                <p className="font-mono text-xs text-neutral-500">{selectedOrder.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Estado:</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[selectedOrder.status]}`}
                >
                  {STATUS_LABELS[selectedOrder.status]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Fecha:</span>
                <span className="text-neutral-900">{formatDate(selectedOrder.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Método de pago:</span>
                <span className="font-medium text-neutral-900">{selectedOrder.paymentMethod}</span>
              </div>
              {selectedOrder.yapeApprovalCode && (
                <div className="flex justify-between">
                  <span className="text-neutral-500">Cód. seguridad Yape:</span>
                  <span className="font-mono font-semibold text-purple-800">
                    {selectedOrder.yapeApprovalCode}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-neutral-500">Entrega:</span>
                <span className="text-right text-neutral-900">
                  {selectedOrder.shippingAddress}, {selectedOrder.district}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Teléfono:</span>
                <span className="text-neutral-900">{selectedOrder.phone}</span>
              </div>
            </div>

            <div className="mt-4 border-t border-neutral-100 pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Prendas
              </p>
              <ul className="space-y-1.5 text-sm">
                {selectedOrder.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between text-neutral-800">
                    <span>
                      {item.quantity}× {item.productTitle} (Talla {item.size})
                    </span>
                    <span className="font-medium">
                      S/ {(Number(item.unitPrice) * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-neutral-100 pt-3 text-base font-bold text-neutral-900">
                <span>Total (incl. envío)</span>
                <span>S/ {Number(selectedOrder.total).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
