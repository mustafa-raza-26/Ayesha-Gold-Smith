import ProductCard from './ProductCard.jsx'

// Shows grey placeholders (same height as a card) while the live data is still loading, so the page does not jump
export default function ProductGrid({ items, loading = false, tag, cols = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  if (loading) {
    return (
      <div className={`grid gap-6 ${cols}`} aria-busy="true">
        {[0, 1, 2].map((i) => <div key={i} className="h-[26rem] animate-pulse border border-gold/10 bg-panel" />)}
      </div>
    )
  }
  return (
    <div className={`grid gap-6 ${cols}`}>
      {items.map((p) => <ProductCard key={p.id} item={p} tag={tag} />)}
    </div>
  )
}
