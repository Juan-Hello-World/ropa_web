import { useState, type FormEvent, useRef } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useCart } from '../context/CartContext';
import type { Order, PaymentMethod } from '../types/api';
import { useAuth } from '../context/AuthContext';

export function CheckoutPage() {
  const {session} = useAuth();
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();

  const [customerName, setCustomerName] = useState(session?.fullName?? '');
  const [phone, setPhone] = useState(session?.phone?? '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [reference, setReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('YAPE');
  const [yapePayerName, setYapePayerName]= useState('');
  const [yapeApprovalCode, setYapeApprovalCode] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());

  if (createdOrder) {
    const isPending = createdOrder.status === 'PENDING_PAYMENT';
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-bold text-neutral-900">
            ¡Pedido registrado!
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            {isPending
              ? `Tu pedido está pendiente de validación (${createdOrder.paymentMethod}). Confirmaremos el código ${createdOrder.yapeApprovalCode} en breve.`
              : 'Tu pago con tarjeta fue confirmado y estamos preparando tu envío.'}
          </p>

          <div className="mt-6 rounded-xl bg-neutral-50 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-neutral-500">N° Pedido:</span>
              <span className="font-mono text-xs font-semibold text-neutral-900">
                {createdOrder.id}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-neutral-500">Estado:</span>
              <span className="font-semibold text-neutral-900">{createdOrder.status}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-neutral-500">Total:</span>
              <span className="font-bold text-neutral-900">
                S/ {Number(createdOrder.total).toFixed(2)}
              </span>
            </div>
          </div>

          <Link
            to="/"
            className="mt-6 inline-block rounded-xl bg-neutral-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-12 text-center">
        <p className="text-neutral-600">No tienes prendas en tu carrito.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Ir al catálogo
        </Link>
      </main>
    );
  }
    async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

      const isWallet = paymentMethod === 'YAPE' || paymentMethod === 'PLIN';
      const fullReference = [
        reference.trim(),
        isWallet && yapePayerName.trim() ? `Titular ${paymentMethod}: ${yapePayerName.trim()}`: '',
      ].filter(Boolean).join(' | ');



    try {
      const order = await apiFetch<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          shippingAddress: shippingAddress.trim(),
          district: district.trim(),
          reference: fullReference.trim() || undefined,
          paymentMethod,

          yapeApprovalCode: isWallet ? yapeApprovalCode.trim() : undefined,
          cardNumber: paymentMethod === 'CARD' ? cardNumber.replace(/\s+/g, '') : undefined,
          cardHolder: paymentMethod === 'CARD' ? cardHolder.trim() : undefined,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
        headers:{
          'Idempotency-Key':idempotencyKeyRef.current,
        },
      });
      clearCart();
      setCreatedOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el pedido');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Seguir comprando
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-2"
        >
          <h1 className="text-xl font-bold text-neutral-900">Datos de envío</h1>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-700">
                Nombre completo *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. Carlos Mendoza"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-700">
                Celular (WhatsApp) *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="987654321"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-neutral-700">
                Dirección de entrega *
              </label>
              <input
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Av. Arequipa 1230"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-700">
                Distrito *
              </label>
              <input
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Lince"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-700">
                Referencia (opcional)
              </label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Frente al parque..."
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <hr className="border-neutral-200" />
                    <div>
            <h2 className="mb-3 text-lg font-bold text-neutral-900">Método de pago</h2>
            <div className="grid grid-cols-3 gap-3">
              {(['YAPE', 'PLIN', 'CARD'] as PaymentMethod[]).map((method) => {
                const active = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    {method === 'CARD' ? (
                      <CreditCard className="h-4 w-4" />
                    ) : (
                      <Smartphone className="h-4 w-4" />
                    )}
                    {method === 'CARD' ? 'Tarjeta' : method}
                  </button>
                );
              })}
            </div>

                        {(paymentMethod === 'YAPE' || paymentMethod === 'PLIN') && (
              <div className="mt-4 space-y-3 rounded-xl border border-purple-200 bg-purple-50 p-4 text-sm">
                <div>
                  <p className="font-semibold text-purple-950">
                    Paga S/ {total.toFixed(2)} al {paymentMethod} 999-999-999
                  </p>
                  <p className="mt-1 text-xs text-purple-800">
                    Ingresa el nombre del titular que realiza el pago y el código de seguridad de 3 dígitos.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-purple-950">
                    Titular que realiza el {paymentMethod} *
                  </label>
                  <input
                    required
                    value={yapePayerName}
                    onChange={(e) => setYapePayerName(e.target.value)}
                    placeholder="Ej. María Gómez"
                    className="w-full rounded-xl border border-purple-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-700"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-purple-950">
                    Código de seguridad (3 dígitos) *
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    pattern="\d{3}"
                    title="Ingresa los 3 dígitos del código de seguridad"
                    value={yapeApprovalCode}
                    onChange={(e) =>
                      setYapeApprovalCode(e.target.value.replace(/\D/g, '').slice(0, 3))
                    }
                    placeholder="Ej. 458"
                    className="w-full rounded-xl border border-purple-300 bg-white px-3 py-2 text-sm tracking-widest outline-none focus:border-purple-700"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div className="mt-4 grid gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-700">
                    Número de tarjeta *
                  </label>
                  <input
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4557 8800 1234 5678"
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-700">
                    Titular de la tarjeta *
                  </label>
                  <input
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="CARLOS MENDOZA"
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
          >
            {submitting ? 'Procesando pedido...' : `Confirmar pedido (S/ ${total.toFixed(2)})`}
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-bold text-neutral-900">Resumen</h2>
          <ul className="mt-4 divide-y divide-neutral-100 text-sm">
            {items.map((item) => (
              <li key={item.variantId} className="flex justify-between py-2.5">
                <div>
                  <p className="font-medium text-neutral-900">{item.title}</p>
                  <p className="text-xs text-neutral-500">
                    Talla {item.size} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-neutral-900">
                  S/ {(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>S/ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Envío</span>
              <span>S/ {deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-neutral-900">
              <span>Total</span>
              <span>S/ {total.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}