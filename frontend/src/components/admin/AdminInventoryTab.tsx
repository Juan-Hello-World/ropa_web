import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { Product, UpdateProductRequest } from '../../types/api';

interface ProductDraft {
  price: string;
  active: boolean;
  stocks: Record<string, string>;
}

export function AdminInventoryTab() {
  const { session } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [drafts, setDrafts] = useState<Record<string, ProductDraft>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Product[]>('/products');
      setProducts(data);

      const initialDrafts: Record<string, ProductDraft> = {};
      for (const p of data) {
        const stocks: Record<string, string> = {};
        for (const v of p.variants) {
          stocks[v.id] = String(v.stock);
        }
        initialDrafts[p.id] = {
          price: String(p.price),
          active: true,
          stocks,
        };
      }
      setDrafts(initialDrafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el inventario');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  function updatePrice(productId: string, price: string) {
    setDrafts((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], price },
    }));
  }

  function updateActive(productId: string, active: boolean) {
    setDrafts((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], active },
    }));
  }

  function updateStock(productId: string, variantId: string, stock: string) {
    setDrafts((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        stocks: { ...prev[productId].stocks, [variantId]: stock },
      },
    }));
  }

  async function handleSave(product: Product) {
    if (!session) return;
    const draft = drafts[product.id];
    if (!draft) return;

    const parsedPrice = Number(draft.price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0.1) {
      setError(`El precio de "${product.title}" debe ser mayor o igual a S/ 0.10.`);
      return;
    }

    const variants = product.variants.map((v) => ({
      variantId: v.id,
      stock: Math.max(0, Math.floor(Number(draft.stocks[v.id] ?? v.stock))),
    }));

    const payload: UpdateProductRequest = {
      price: parsedPrice,
      active: draft.active,
      variants,
    };

    setSavingId(product.id);
    setSavedId(null);
    setError(null);

    try {
      await apiFetch<Product>(`/products/${product.id}`, {
        method: 'PATCH',
        token: session.accessToken,
        body: JSON.stringify(payload),
      });
      setSavedId(product.id);
      await loadCatalog();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el producto');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-neutral-500">
          Ajusta el precio, estado o stock por talla de las prendas activas.
        </p>
        <button
          type="button"
          onClick={loadCatalog}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Actualizar
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Cargando inventario...</p>
      ) : products.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-white p-6 text-center text-sm text-neutral-500">
          No hay productos activos en el catálogo.
        </p>
      ) : (
        <div className="space-y-4">
          {products.map((product) => {
            const draft = drafts[product.id];
            if (!draft) return null;

            return (
              <div
                key={product.id}
                className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="h-12 w-12 rounded-lg object-cover bg-neutral-100"
                    />
                    <div>
                      <h3 className="font-semibold text-neutral-900">{product.title}</h3>
                      <label className="mt-1 inline-flex items-center gap-1.5 text-xs text-neutral-600">
                        <input
                          type="checkbox"
                          checked={draft.active}
                          onChange={(e) => updateActive(product.id, e.target.checked)}
                        />
                        Visible en tienda
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-neutral-600">Precio (S/)</label>
                    <input
                      type="number"
                      step="0.10"
                      min="0.10"
                      value={draft.price}
                      onChange={(e) => updatePrice(product.id, e.target.value)}
                      className="w-24 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm font-semibold outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-3 sm:grid-cols-4">
                  {product.variants.map((variant) => (
                    <div key={variant.id} className="rounded-xl bg-neutral-50 p-2.5">
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        Talla {variant.size}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draft.stocks[variant.id] ?? ''}
                        onChange={(e) => updateStock(product.id, variant.id, e.target.value)}
                        className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-sm outline-none focus:border-neutral-900"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-end gap-3">
                  {savedId === product.id && (
                    <span className="text-xs font-medium text-emerald-700">
                      Cambios guardados
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={savingId === product.id}
                    onClick={() => handleSave(product)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingId === product.id ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}