import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types/api';

export function StorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadCatalog() {
      try {
        const data = await apiFetch<Product[]>('/products');
        if (!cancelled) setProducts(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar el catálogo');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-10 rounded-2xl bg-neutral-900 px-6 py-12 text-white sm:px-12 sm:py-20">
        <h1 className="max-w-xl text-4xl font-bold tracking-tight sm:text-6xl">
          Polos de algodón peruano
        </h1>
        <p className="mt-4 text-base text-neutral-200">
          Envíos a todo Lima por S/ 10.00
        </p>
      </section>

      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl border border-neutral-200 bg-neutral-100"
            />
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="text-sm text-neutral-500">Aún no hay polos publicados en el catálogo.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}