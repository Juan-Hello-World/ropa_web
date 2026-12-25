import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Download, RefreshCw, X } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { Order, OrderStatus, PageResponse } from '../../types/api';

type FilterStatus = 'PENDING_PAYMENT' | 'PAID' | 'CANCELLED' | 'ALL';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1';

export function AdminOrdersTab() {
  const { session } = useAuth();
  const [filter, setFilter] = useState<FilterStatus>('PENDING_PAYMENT');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter !== 'ALL') params.set('status', filter);
      params.set('page', String(page));
      params.set('size', '20');

      const data = await apiFetch<PageResponse<Order> | Order[]>(
        `/orders?${params.toString()}`,
        { token: session.accessToken }
      );

      if (Array.isArray(data)) {
        setOrders(data);
        setTotalPages(1);
      } else {
        setOrders(data.content);
        setTotalPages(Math.max(1, data.totalPages));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  }, [filter, page, session]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function handleChangeFilter(nextFilter: FilterStatus) {
    setFilter(nextFilter);
    setPage(0);
  }

  async function handleAction(orderId: string, action: 'approve' | 'cancel') {
    if (!session) return;
    setBusyId(orderId);
    setError(null);
    try {
      await apiFetch<Order>(`/orders/${orderId}/${action}`, {
        method: 'PATCH',
        token: session.accessToken,
      });
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el pedido');
    } finally {
      setBusyId(null);
    }
  }

  async function handleExportExcel() {
    if (!session || exporting) return;
    setExporting(true);
    setError(null);
    try {
      const query = filter === 'ALL' ? '' : `?status=${filter}`;
      const response = await fetch(`${API_URL}/orders/export${query}`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        const traceId = response.headers.get('X-Trace-Id');
        const msg = traceId
          ? `No se pudo exportar el Excel (Código de soporte: ${traceId})`
          : `Error ${response.status} al exportar el Excel`;
        throw new Error(msg);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filter === 'ALL' ? 'pedidos.xlsx' : `pedidos-${filter.toLowerCase()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al exportar Excel');
    } finally {
      setExporting(false);
    }
  }

  const badgeStyle: Record<OrderStatus, string> = {
    PENDING_PAYMENT: 'bg-amber-100 text-amber-800',
    PAID: 'bg-emerald-100 text-emerald-800',
    SHIPPED: 'bg-blue-100 text-blue-800',
    DELIVERED: 'bg-neutral-200 text-neutral-800',
    CANCELLED: 'bg-red-100 text-red-700',
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['PENDING_PAYMENT', 'Pendientes Yape/Plin'],
              ['PAID', 'Pagados'],
              ['CANCELLED', 'Cancelados'],
              ['ALL', 'Todos'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => handleChangeFilter(value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === value
                  ? 'bg-neutral-900 text-white'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exportando...' : 'Exportar Excel'}
          </button>

          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Actualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Cargando pedidos...</p>
      ) : orders.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white p-6 text-center text-sm text-neutral-500">
          No hay pedidos en esta categoría.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-neutral-900">{order.customerName}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      Tel: {order.phone} · {order.shippingAddress}, {order.district}
                    </p>
                    {order.yapeApprovalCode && (
                      <p className="mt-1 text-xs font-semibold text-purple-800">
                        {order.paymentMethod} — Cód. seguridad: {order.yapeApprovalCode}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-base font-bold text-neutral-900">
                      S/ {Number(order.total).toFixed(2)}
                    </p>
                    <p className="text-[11px] text-neutral-400">{order.paymentMethod}</p>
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

                {order.status === 'PENDING_PAYMENT' && (
                  <div className="mt-3 flex gap-2 border-t border-neutral-100 pt-3">
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleAction(order.id, 'approve')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Aprobar pago
                    </button>
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleAction(order.id, 'cancel')}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancelar y devolver stock
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-neutral-600">
              <span>
                Página {page + 1} de {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 font-medium hover:bg-neutral-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 font-medium hover:bg-neutral-100 disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
