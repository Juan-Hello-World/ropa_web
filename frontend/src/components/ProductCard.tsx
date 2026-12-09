import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Product } from '../types/api';

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  const sortedVariants = [...product.variants].sort((a, b) => {
    const idxA = SIZE_ORDER.indexOf(a.size.toUpperCase());
    const idxB = SIZE_ORDER.indexOf(b.size.toUpperCase());
    if (idxA === -1 && idxB === -1) return a.size.localeCompare(b.size);
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });

  const firstAvailable = sortedVariants.find((v) => v.stock > 0) ?? sortedVariants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(firstAvailable?.id ?? '');

  const selectedVariant = sortedVariants.find((v) => v.id === selectedVariantId);
  const outOfStock = !selectedVariant || selectedVariant.stock <= 0;

  function handleAdd() {
    if (!selectedVariant || outOfStock) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      title: product.title,
      size: selectedVariant.size,
      price: product.price,
      imageUrl: product.imageUrl,
      maxStock: selectedVariant.stock,
    });
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition hover:shadow-md">
      <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
        <img
          src={product.imageUrl}
          alt={product.title}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-neutral-900">{product.title}</h3>
          <span className="shrink-0 text-base font-bold text-neutral-900">
            S/ {Number(product.price).toFixed(2)}
          </span>
        </div>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-neutral-500">{product.description}</p>
        )}

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-neutral-500">
            <span>Talla</span>
            <span>
              {selectedVariant
                ? selectedVariant.stock > 0
                  ? `${selectedVariant.stock} disponibles`
                  : 'Agotado'
                : ''}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {sortedVariants.map((variant) => {
              const isSelected = variant.id === selectedVariantId;
              const disabled = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`min-w-10 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                  } disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-300 disabled:line-through`}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
        >
          <Plus className="h-4 w-4" />
          {outOfStock ? 'Sin stock' : 'Agregar al carrito'}
        </button>
      </div>
    </article>
  );
}