import { Link } from 'react-router-dom'
import { useData } from '../store.jsx'
import { useSeo, useReveal } from '../lib.js'
import { Section, SectionHead, Divider, btnGold, btnOutline } from '../components/ui.jsx'
import Hero from '../components/Hero.jsx'
import About from '../components/About.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import ReviewCarousel from '../components/ReviewCarousel.jsx'

export default function Home() {
  const { products, reviews, loaded } = useData()
  useSeo({
    title: 'Ayesha Gold Smith | 21K Gold Jewellery, Bridal Sets and Bangles',
    description: 'Ayesha Gold Smith sells pure 21K gold jewellery: bridal sets, bangles, rings, chains and earrings. Honest weight, fair price, made by hand.',
    path: '/',
  })
  useReveal(loaded)

  const best = products.filter((p) => p.bestSeller)
  return (
    <>
      <Hero />
      <About />
      {(!loaded || products.length > 0) && (
        <Section>
          <SectionHead title="Our products" text="Everything is made in 21K gold. Browse by category or visit us to see the full range." />
          <ProductGrid items={products.slice(0, 6)} loading={!loaded} />
          {loaded && (
            <div data-reveal className="mt-10 text-center"><Link to="/products" className={btnOutline}>View all products</Link></div>
          )}
        </Section>
      )}
      {best.length > 0 && (
        <Section dark>
          <SectionHead title="Best selling" text="The pieces our customers come back for most." />
          <ProductGrid items={best} tag="Best seller" cols="sm:grid-cols-2 lg:grid-cols-4" />
        </Section>
      )}
      {reviews.length > 0 && (
        <Section>
          <SectionHead title="What our customers say" />
          <ReviewCarousel items={reviews} />
        </Section>
      )}
      <Section dark>
        <div data-reveal className="text-center">
          <h2 className="text-4xl md:text-5xl">Visit our shop</h2>
          <Divider center />
          <p className="mb-6">See the gold in person, or check today&rsquo;s rate before you come.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/contact" className={btnGold}>Contact and directions</Link>
            <Link to="/rates" className={btnOutline}>Gold rate today</Link>
          </div>
        </div>
      </Section>
    </>
  )
}
