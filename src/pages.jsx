import { useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase.js'
import { useCatalog } from './useCatalog.js'
import { config, waLink, fmt, useRates, useSeo, useReveal } from './lib.js'
import { PageHead, ProductGrid, InstagramIcon } from './components.jsx'

/* ---------- Home ---------- */
function Hero() {
  return (
    <section className="flex min-h-[calc(100vh-120px)] items-center bg-[radial-gradient(circle_at_78%_45%,rgba(212,175,55,.16),transparent_55%)] py-12">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="order-2 lg:order-1">
          <p className="hero-anim mb-3 text-gold">Pure 21K gold jewellery</p>
          <h1 className="hero-anim text-[clamp(2.6rem,6vw,4.8rem)]">
            We don&rsquo;t sell gold.<br />
            <span className="gold-text">We give you trust.</span>
          </h1>
          <p className="hero-anim mt-6 mb-8 max-w-lg text-lg">
            Every piece is weighed in front of you, priced fairly, and made with the honesty our customers have relied on for generations.
          </p>
          <div className="hero-anim flex flex-wrap gap-3">
            <Link to="/products" className="btn-gold">View our products</Link>
            <Link to="/rates" className="btn-outline">Today&rsquo;s gold rate</Link>
          </div>
        </div>
        <div className="order-1 text-center lg:order-2">
          <img src="/logo.png" alt="Ayesha Gold Smith logo" className="hero-logo mx-auto w-full max-w-[260px] drop-shadow-[0_0_40px_rgba(212,175,55,.35)] sm:max-w-[360px]" />
        </div>
      </div>
    </section>
  )
}

function About() {
  const points = ['21K gold, openly weighed', 'Clear pricing, no hidden charges', 'Custom and bridal designs', 'Repairs and remaking of old jewellery']
  return (
    <section id="about" className="sec bg-ink">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2">
        <div className="reveal">
          <h2 className="section-title">A goldsmith you can <span className="gold-text">rely on</span></h2>
          <div className="divider"></div>
          <p className="mb-4">Ayesha Gold Smith works with 21K gold, the standard most families here choose for weddings, gifts and savings. We keep the process simple: you see the gold, you see the weight, and you know what you are paying for.</p>
          <p>Whether you need a bridal set, a daily-wear ring, or a family piece remade into something new, our craftsmen finish each item by hand and stand behind it.</p>
        </div>
        <div className="reveal grid grid-cols-2 gap-4">
          {points.map((p) => (
            <div key={p} className="card p-5 text-center">
              <div className="gold-text font-display text-3xl">✦</div>
              <p className="mt-2">{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Reviews({ items }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (items.length < 2 || paused) return
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 5000)
    return () => clearInterval(t)
  }, [items.length, paused])
  if (!items.length) return null
  const r = items[i % items.length]
  const go = (n) => setI((n + items.length) % items.length)
  return (
    <section className="sec">
      <div className="wrap">
        <div className="reveal mb-6 text-center">
          <h2 className="section-title">What our customers say</h2>
          <div className="divider mx-auto"></div>
        </div>
        <div className="reveal mx-auto max-w-3xl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div key={r.id} className="animate-fade px-2 text-center motion-reduce:animate-none" aria-live="polite">
            <div className="gold-text text-2xl tracking-[.3rem]">★★★★★</div>
            <p className="my-5 font-display text-[clamp(1.3rem,2.6vw,1.8rem)] leading-snug italic">&ldquo;{r.text}&rdquo;</p>
            <h3 className="gold-text text-xl">{r.name}</h3>
          </div>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous review" className="btn-sm px-3">‹</button>
            <div className="flex gap-2">
              {items.map((x, n) => (
                <button key={x.id} type="button" onClick={() => setI(n)} aria-label={`Show review ${n + 1}`} aria-current={n === i % items.length}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${n === i % items.length ? 'bg-gold' : 'bg-gold/30'}`}></button>
              ))}
            </div>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next review" className="btn-sm px-3">›</button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Home() {
  const { products, reviews, loaded } = useCatalog()
  useSeo({
    title: 'Ayesha Gold Smith | 21K Gold Jewellery, Bridal Sets and Bangles',
    description: 'Ayesha Gold Smith sells pure 21K gold jewellery: bridal sets, bangles, rings, chains and earrings. Honest weight, fair price, made by hand.',
    path: '/',
  })
  useReveal(loaded)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-logo', { scale: 0.75, opacity: 0, rotate: -10, duration: 1.4, ease: 'back.out(1.5)' })
        .from('.hero-anim', { y: 36, opacity: 0, duration: 0.9, stagger: 0.14 }, '-=0.9')
      gsap.to('.hero-logo', { y: -12, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.6 })
    })
    return () => ctx.revert()
  }, [])
  const best = products.filter((p) => p.bestSeller)
  return (
    <>
      <Hero />
      <About />
      {products.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <div className="reveal mb-10 text-center">
              <h2 className="section-title">Our products</h2>
              <div className="divider mx-auto"></div>
              <p className="mx-auto max-w-xl">Everything is made in 21K gold. Browse by category or visit us to see the full range.</p>
            </div>
            <ProductGrid items={products.slice(0, 6)} />
            <div className="reveal mt-10 text-center"><Link to="/products" className="btn-outline">View all products</Link></div>
          </div>
        </section>
      )}
      {best.length > 0 && (
        <section className="sec bg-ink">
          <div className="wrap">
            <div className="reveal mb-10 text-center">
              <h2 className="section-title">Best selling</h2>
              <div className="divider mx-auto"></div>
              <p className="mx-auto max-w-xl">The pieces our customers come back for most.</p>
            </div>
            <ProductGrid items={best} tag="Best seller" cols="sm:grid-cols-2 lg:grid-cols-4" />
          </div>
        </section>
      )}
      <Reviews items={reviews} />
      <section className="sec bg-ink text-center">
        <div className="reveal wrap">
          <h2 className="section-title">Visit our shop</h2>
          <div className="divider mx-auto"></div>
          <p className="mb-6">See the gold in person, or check today&rsquo;s rate before you come.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="btn-gold">Contact and directions</Link>
            <Link to="/rates" className="btn-outline">Gold rate today</Link>
          </div>
        </div>
      </section>
    </>
  )
}

/* ---------- Products (with category navbar) ---------- */
const pill = (on) => `shrink-0 border px-5 py-1.5 transition-colors ${on ? 'border-gold bg-gold text-[#111]' : 'border-gold/35 text-[#d8d2bf] hover:border-gold hover:text-gold'}`

export function Products() {
  const { slug } = useParams()
  const { products, categories, loaded } = useCatalog()
  const cat = categories.find((c) => c.slug === slug)
  const list = slug ? products.filter((p) => p.category === slug) : products
  useSeo({
    title: cat ? `${cat.name} in 21K Gold | Ayesha Gold Smith` : 'Gold Jewellery Collection | Ayesha Gold Smith',
    description: cat
      ? `Browse ${cat.name.toLowerCase()} in pure 21K gold from Ayesha Gold Smith. Honest weight and fair price.`
      : 'Browse our 21K gold jewellery: bridal sets, bangles, rings, earrings and chains. Filter by category.',
    path: slug ? `/products/${slug}` : '/products',
  })
  useReveal(loaded, slug)
  const missing = loaded && slug && !cat
  return (
    <section className="sec">
      <div className="wrap">
        <PageHead title={cat ? cat.name : 'Our products'} text="Every piece is 21K gold. Message us on WhatsApp about any design you like." />
        <nav aria-label="Product categories"
          className="sticky top-[60px] z-20 -mx-5 flex gap-2 overflow-x-auto border-b border-gold/25 bg-black px-5 py-3 [scrollbar-width:none] sm:-mx-6 sm:px-6">
          <NavLink to="/products" end className={({ isActive }) => pill(isActive)}>All</NavLink>
          {categories.map((c) => <NavLink key={c.id} to={`/products/${c.slug}`} className={({ isActive }) => pill(isActive)}>{c.name}</NavLink>)}
        </nav>
        <div className="mt-8">
          {missing && <p className="text-center">This category was not found. <Link to="/products" className="text-gold underline">See all products</Link></p>}
          {loaded && !missing && list.length === 0 && <p className="text-center">No products in this category yet. Message us and we can show you what is available.</p>}
          <ProductGrid items={list} level="h2" loading={!loaded} />
        </div>
      </div>
    </section>
  )
}

/* ---------- Rates ---------- */
const TOLA = 11.664 // grams
const karats = [['24K', 'k24'], ['22K', 'k22'], ['21K', 'k21'], ['18K', 'k18']]

export function Rates() {
  const { rates, loaded } = useRates()
  useSeo({
    title: 'Today\u2019s 21K Gold Rate | Ayesha Gold Smith',
    description: 'See today\u2019s 21K, 22K, 24K and 18K gold rate per gram, per 10 grams and per tola from Ayesha Gold Smith.',
    path: '/rates',
  })
  useReveal(loaded)
  const rows = karats.filter(([, k]) => Number(rates?.[k]) > 0)
  const th = 'border-b border-gold/25 bg-panel p-4 font-medium text-gold'
  return (
    <section className="sec">
      <div className="wrap max-w-3xl">
        <PageHead title="Gold rate today" text="Our rates for each karat, updated by the shop." />
        {!loaded && <div className="h-[280px]" aria-hidden="true"></div>}
        {loaded && rows.length > 0 && (
          <div className="reveal">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-center">
                <thead><tr><th className={th}>Karat</th><th className={th}>Per gram</th><th className={th}>Per 10 grams</th><th className={th}>Per tola</th></tr></thead>
                <tbody>
                  {rows.map(([label, k]) => {
                    const tola = Number(rates[k])
                    const td = `border-b border-gold/25 p-4 ${k === 'k21' ? 'bg-[#2a2210] text-gold-light' : 'bg-panel'}`
                    return (
                      <tr key={k}>
                        <td className={td}>{label}{k === 'k21' && <span className="karat ml-2">Our standard</span>}</td>
                        <td className={td}>Rs {fmt(tola / TOLA)}</td>
                        <td className={td}>Rs {fmt((tola * 10) / TOLA)}</td>
                        <td className={td}>Rs {fmt(tola)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {rates.updatedAt && <p className="mt-3 text-sm text-[#8d8672]">Last updated: {rates.updatedAt.toDate().toLocaleString()}</p>}
            {rates.note && <p className="mt-1">{rates.note}</p>}
          </div>
        )}
        {loaded && rows.length === 0 && <p className="reveal text-center">Today&rsquo;s rates are being updated. Please message us for the current rate.</p>}
        <div className="reveal mt-8">
          <p className="mb-4 text-[#b9b29c]">Rates are a guide and can change during the day. The final price depends on the weight and making charges of the piece. One tola is {TOLA} grams, and 21K gold is 87.5% pure gold (21 parts out of 24).</p>
          <a href={waLink('Hello, what is the gold rate right now?')} target="_blank" rel="noreferrer" className="btn-gold">Ask for the exact rate on WhatsApp</a>
        </div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */
function ContactForm() {
  const [status, setStatus] = useState('idle')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    if (f.get('website')) return // honeypot
    setStatus('sending')
    try {
      await addDoc(collection(db, 'messages'), {
        name: f.get('name').trim(), phone: f.get('phone').trim(), message: f.get('message').trim(),
        read: false, createdAt: serverTimestamp(),
      })
      form.reset()
      setStatus('sent')
    } catch { setStatus('error') }
  }
  return (
    <form onSubmit={submit} className="mt-10" toolname="send_message_to_shop"
      tooldescription="Send a message to Ayesha Gold Smith to ask about 21K gold jewellery, a design or a shop visit. The shop calls the customer back on the phone number given.">
      <h2 className="mb-4 text-3xl">Send us a message</h2>
      <input name="website" tabIndex="-1" autoComplete="off" className="hidden" aria-hidden="true" toolparamdescription="Anti-spam field. Always leave this empty." />
      <div className="grid gap-4 sm:grid-cols-2">
        <input className="field" name="name" placeholder="Your name" required maxLength="99" aria-label="Your name" toolparamdescription="The customer's name" />
        <input className="field" name="phone" placeholder="Phone number" required maxLength="29" aria-label="Phone number" toolparamdescription="The customer's phone number, so the shop can call back" />
        <textarea className="field sm:col-span-2" name="message" rows="3" placeholder="What are you looking for?" required maxLength="999" aria-label="Message" toolparamdescription="What the customer is looking for, or the question they want to ask"></textarea>
      </div>
      <button className="btn-gold mt-4 disabled:opacity-60" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send message'}</button>
      <p className={`mt-2 ${status === 'error' ? 'text-[#e07a7a]' : 'text-gold'}`} role="status">
        {status === 'sent' && 'Thank you. We will call you back soon.'}
        {status === 'error' && 'Message could not be sent. Please call us or use WhatsApp.'}
      </p>
    </form>
  )
}

export function Contact() {
  useSeo({
    title: 'Contact and Shop Location | Ayesha Gold Smith',
    description: 'Visit Ayesha Gold Smith or contact us by phone, WhatsApp or message. Find our address, opening hours and map.',
    path: '/contact',
  })
  useReveal()
  const rows = [['📍', 'Shop address', config.address], ['📞', 'Phone', config.phone], ['✉', 'Email', config.email], ['🕒', 'Opening hours', config.hours]]
  return (
    <section className="sec">
      <div className="wrap">
        <PageHead title="Contact us" text="Come see the gold in person, or message us to ask about a design." />
        <div className="mt-2 grid gap-10 lg:grid-cols-[5fr_7fr]">
          <div className="reveal">
            {rows.map(([ico, title, text]) => (
              <div className="mb-5 flex gap-4" key={title}>
                <span className="w-6 text-xl text-gold" aria-hidden="true">{ico}</span>
                <div><h2 className="gold-text text-lg">{title}</h2><span>{text}</span></div>
              </div>
            ))}
            <div className="mt-2 flex flex-wrap gap-3">
              <a className="btn-gold" href={waLink()} target="_blank" rel="noreferrer">Message on WhatsApp</a>
              <a className="btn-outline inline-flex items-center justify-center gap-2" href={config.instagram} target="_blank" rel="noreferrer">
                <InstagramIcon className="size-5" />Instagram
              </a>
            </div>
            <ContactForm />
          </div>
          <div className="reveal min-h-[340px] border border-gold/35 lg:min-h-[480px]">
            <iframe title="Ayesha Gold Smith location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={config.mapSrc}
              className="size-full min-h-[340px] border-0 grayscale-[0.4] lg:min-h-[480px]"></iframe>
          </div>
        </div>
      </div>
    </section>
  )
}
