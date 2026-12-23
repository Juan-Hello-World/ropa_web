import { useState, type FormEvent } from 'react';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { CreateProductRequest, Product } from '../../types/api';

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL'] as const;

export function AdminNewProductTab() {
  const { session } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [stocks, setStocks] = useState<Record<string, number>>({ S: 10, M: 15, L: 10, XL: 5 });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    setSaving(true);
    setMessage(null);
    setError(null);

    const payload: CreateProductRequest = {
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      imageUrl: imageUrl.trim(),
      variants: DEFAULT_SIZES.map((size) => ({
        size,
        stock: Math.max(0, Number(stocks[size] ?? 0)),
      })),
    };

    try {
      const created = await apiFetch<Product>('/products', {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify(payload),
      });
      setMessage(`Polo "${created.title}" publicado en el catálogo.`);
      setTitle('');
      setDescription('');
      setPrice('');
      setImageUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el polo');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
    >
      <h2 className="text-lg font-bold text-neutral-900">Publicar nuevo polo</h2>

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-700">Nombre del polo *</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Polo Básico Reactivo Negro"
          className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-700">Descripción</label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="100% algodón pima, cuello redondo..."
          className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-700">Precio (S/) *</label>
          <input
            type="number"
            step="0.10"
            min="1"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="49.90"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-700">URL de imagen *</label>
          <input
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://... o /images/polo.jpg"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-neutral-700">Stock inicial por talla</p>
        <div className="grid grid-cols-4 gap-3">
          {DEFAULT_SIZES.map((size) => (
            <div key={size}>
              <label className="mb-1 block text-center text-xs font-bold text-neutral-600">
                {size}
              </label>
              <input
                type="number"
                min="0"
                value={stocks[size]}
                onChange={(e) =>
                  setStocks((prev) => ({ ...prev, [size]: Number(e.target.value) }))
                }
                className="w-full rounded-xl border border-neutral-300 px-2 py-1.5 text-center text-sm outline-none focus:border-neutral-900"
              />
            </div>
          ))}
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-neutral-900 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {saving ? 'Guardando...' : 'Publicar polo'}
      </button>
    </form>
  );
}