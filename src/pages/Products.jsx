import { Link, useParams } from 'react-router-dom'
import { useData } from '../store.jsx'
import { useSeo, useReveal } from '../lib.js'
import { Section, SectionHead } from '../components/ui.jsx'
import CategoryBar from '../components/CategoryBar.jsx'
import ProductGrid from '../components/ProductGrid.jsx'

export default function Products() {
  const { slug } = useParams()
  const { products, categories, loaded } = useData()
  const cat = categories.find((c) => c.slug === slug)
  const list = slug ? products.filter((p) => p.category === slug) : products
  const missing = loaded && slug && !cat

  useSeo({
    title: cat ? `${cat.name} in 21K Gold | Ayesha Gold Smith` : 'Gold Jewellery Collection | Ayesha Gold Smith',
    description: cat
      ? `Browse ${cat.name.toLowerCase()} in pure 21K gold from Ayesha Gold Smith. Honest weight and fair price.`
      : 'Browse our 21K gold jewellery: bridal sets, bangles, rings, earrings and chains. Filter by category.',
    path: slug ? `/products/${slug}` : '/products',
  })
  useReveal(loaded, slug)

  return (
    <Section>
      <SectionHead as="h1" title={cat ? cat.name : 'Our products'} text="Every piece is 21K gold. Message us on WhatsApp about any design you like." />
      <CategoryBar />
      <div className="mt-6">
        {missing && <p className="text-center">This category was not found. <Link to="/products" className="text-gold underline">See all products</Link></p>}
        {loaded && !missing && list.length === 0 && <p className="text-center">No products in this category yet. Message us and we can show you what is available.</p>}
        <ProductGrid items={list} loading={!loaded} />
      </div>
    </Section>
  )
}
