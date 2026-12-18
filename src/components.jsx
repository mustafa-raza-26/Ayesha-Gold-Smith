import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { config, waLink, useRates, fmt } from './lib.js'

const links = [['/', 'Home'], ['/#about', 'About'], ['/products', 'Products'], ['/rates', 'Rates'], ['/contact', 'Contact']]

export function InstagramIcon({ className = 'size-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function InstagramLink({ className = '', children }) {
  return (
    <a href={config.instagram} target="_blank" rel="noreferrer" aria-label="Follow us on Instagram" className={`transition-colors hover:text-gold ${className}`}>
      <InstagramIcon />{children}
    </a>
  )
}

function NavItem({ to, label, onClick, cls }) {
  if (label === 'About') return <Link to={to} onClick={onClick} className={cls(false)}>{label}</Link>
  return <NavLink end={to === '/'} to={to} onClick={onClick} className={({ isActive }) => cls(isActive)}>{label}</NavLink>
}
const desktopCls = (on) => `tracking-wide transition-colors hover:text-gold ${on ? 'text-gold' : 'text-[#d8d2bf]'}`
const mobileCls = (on) => `block border-b border-white/10 py-3 text-lg transition-colors hover:text-gold ${on ? 'text-gold' : 'text-[#d8d2bf]'}`

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const close = () => setOpen(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(close, [pathname, hash])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const solid = scrolled || open
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${solid ? 'h-[60px] bg-black/95 shadow-[0_1px_0_rgba(212,175,55,.35)] backdrop-blur' : 'h-[76px] bg-transparent'}`}>
      <nav className="wrap flex h-full items-center justify-between" aria-label="Main">
        <Link to="/" onClick={close} className="flex items-center gap-2">
          <img src="/navbar-icon.png" alt="Ayesha Gold Smith" class="h-12 w-12 object-contain" />
          <span className="gold-text font-display text-xl font-semibold sm:text-2xl">{config.name}</span>
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {links.map(([to, label]) => <li key={label}><NavItem to={to} label={label} cls={desktopCls} /></li>)}
          <li><InstagramLink className="text-[#d8d2bf]" /></li>
        </ul>

        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid size-11 place-items-center border border-gold/60 text-gold lg:hidden">
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      <div id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100vh-60px)] overflow-y-auto border-t border-gold/25 bg-black/95 pb-4 backdrop-blur lg:hidden">
          <ul className="wrap flex flex-col">
            {links.map(([to, label]) => <li key={label}><NavItem to={to} label={label} onClick={close} cls={mobileCls} /></li>)}
            <li className="pt-4">
              <InstagramLink className="inline-flex items-center gap-3 text-[#d8d2bf]"><span>Follow us on Instagram</span></InstagramLink>
            </li>
          </ul>
      </div>
    </header>
  )
}

export function Marquee() {
  const { rates } = useRates()
  const items = [
    'We don\u2019t sell gold. We give you trust.',
    'Pure 21K gold jewellery',
    rates?.k21 ? `21K gold today: Rs ${fmt(rates.k21)} per tola` : null,
    'Honest weight. Fair price.',
  ].filter(Boolean)
  const group = (hidden) => (
    <div className="flex" aria-hidden={hidden || undefined}>
      {items.map((t) => <span key={t} className="tracking-wide text-gold">{t}<b className="mx-6 font-normal opacity-60">✦</b></span>)}
    </div>
  )
  return (
    <div className="group overflow-hidden whitespace-nowrap border-y border-gold/35 bg-[#0a0a0a] py-2" role="marquee">
      <div className="inline-flex w-max animate-marquee motion-reduce:animate-none group-hover:[animation-play-state:paused]">
        {group(false)}{group(true)}
      </div>
    </div>
  )
}

export function WhatsAppFab() {
  return (
    <a href={waLink()} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_6px_20px_rgba(0,0,0,.5)] transition-transform hover:scale-110">
      <span className="absolute inset-0 animate-ring rounded-full border-2 border-[#25d366] motion-reduce:hidden" aria-hidden="true"></span>
      <svg className="size-7" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
      </svg>
    </a>
  )
}

export function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80)
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export function PageHead({ title, text }) {
  return (
    <div className="reveal mb-8 text-center">
      <h1 className="section-title">{title}</h1>
      <div className="divider mx-auto"></div>
      {text && <p className="mx-auto max-w-xl">{text}</p>}
    </div>
  )
}

export function ProductCard({ item, tag, level: Heading = 'h3' }) {
  return (
    <div className="card reveal relative h-full">
      {tag && <span className="absolute top-3 left-3 z-10 bg-gold px-3 py-0.5 text-xs font-medium text-[#111]">{tag}</span>}
      <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#2a2210,#0d0d0d_70%)] text-5xl text-gold">
        {item.image ? <img src={item.image} alt={`${item.name}, 21K gold jewellery`} loading="lazy" className="size-full object-cover" /> : <span>✦</span>}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <Heading className="mb-2 text-2xl">{item.name}</Heading>
          <span className="karat">21K</span>
        </div>
        <p className="mb-3 text-[#b9b29c]">{item.desc}</p>
        <a href={waLink(`Hello, I am interested in the ${item.name}.`)} target="_blank" rel="noreferrer" className="text-gold hover:underline">
          Ask about this piece on WhatsApp
        </a>
      </div>
    </div>
  )
}

// While data loads, grey placeholder cards of the same size keep the page from jumping (layout stability)
export function ProductGrid({ items, tag, level, loading = false, cols = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={`grid gap-6 ${cols}`}>
      {loading
        ? Array.from({ length: 6 }, (_, n) => (
            <div key={n} className="card" aria-hidden="true">
              <div className="aspect-[4/3] animate-pulse bg-[#1a1a1a] motion-reduce:animate-none"></div>
              <div className="h-[160px]"></div>
            </div>
          ))
        : items.map((p) => <ProductCard key={p.id} item={p} tag={tag} level={level} />)}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-gold/30 bg-[#050505] py-12">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[5fr_3fr_4fr]">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <img src="/logo.svg" alt="" width="46" height="46" className="size-11" />
              <span className="gold-text font-display text-2xl font-semibold">{config.name}</span>
            </div>
            <p className="mb-4 max-w-sm text-[#b9b29c]">We don&rsquo;t sell gold. We give you trust. Pure 21K gold jewellery.</p>
            <InstagramLink className="inline-flex items-center gap-2 text-[#b9b29c]"><span>Follow us on Instagram</span></InstagramLink>
          </div>
          <div>
            <h2 className="gold-text mb-2 text-xl">Explore</h2>
            <ul>{links.map(([to, label]) => <li key={label}><Link to={to} className="text-[#b9b29c] transition-colors hover:text-gold">{label}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className="gold-text mb-2 text-xl">Contact</h2>
            <ul className="text-[#b9b29c]">
              <li><a href={`tel:${config.phone.replace(/\s/g, '')}`} className="hover:text-gold">{config.phone}</a></li>
              <li>{config.email}</li>
              <li>{config.hours}</li>
            </ul>
          </div>
        </div>
        <hr className="my-8 border-gold/25" />
        <div className="flex flex-col items-center justify-between gap-2 text-center text-sm text-[#8d8672] sm:flex-row sm:text-left">
          <p>&copy; {new Date().getFullYear()} {config.name}. All rights reserved.</p>
          <p>
            Developed by{' '}
            <a
              href="https://mr-developer26.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b9b29c] transition-colors hover:text-gold"
            >
              Mustafa Raza
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}