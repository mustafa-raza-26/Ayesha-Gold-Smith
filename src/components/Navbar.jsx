import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useShop } from '../store.jsx'
import { SITE, LOGO, instagramUrl } from '../lib.js'
import { InstagramIcon, MenuIcon, CloseIcon } from './Icons.jsx'

const links = [['/', 'Home'], ['/#about', 'About'], ['/products', 'Products'], ['/rates', 'Rates'], ['/contact', 'Contact']]

function NavItem({ to, label, mobile, onClick }) {
  const base = mobile ? 'block border-b border-gold/10 py-3 text-lg' : 'tracking-wide'
  if (label === 'About') {
    return <Link to={to} onClick={onClick} className={`${base} text-[#d8d2bf] transition hover:text-gold`}>{label}</Link>
  }
  return (
    <NavLink end={to === '/'} to={to} onClick={onClick}
      className={({ isActive }) => `${base} transition hover:text-gold ${isActive ? 'text-gold' : 'text-[#d8d2bf]'}`}>
      {label}
    </NavLink>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const shop = useShop()
  const ig = instagramUrl(shop.instagram)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${scrolled || open ? 'border-gold/30 bg-black/95 backdrop-blur-md' : 'border-transparent bg-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" onClick={close} className="flex items-center gap-2" aria-label={`${SITE.name} home`}>
          <img src={LOGO} alt="" width="44" height="44" className="h-11 w-11" />
          <span className="gold-text font-display text-xl sm:text-2xl">{SITE.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map(([to, label]) => <NavItem key={label} to={to} label={label} />)}
          {ig && (
            <a href={ig} target="_blank" rel="noreferrer" aria-label="Our Instagram page" className="text-[#d8d2bf] transition hover:text-gold">
              <InstagramIcon />
            </a>
          )}
        </nav>

        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
          aria-controls={open ? 'mobile-menu' : undefined} aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-10 w-10 cursor-pointer place-items-center border border-gold/60 text-gold lg:hidden">
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-gold/20 bg-black px-4 pb-4 lg:hidden">
          {links.map(([to, label]) => <NavItem key={label} to={to} label={label} mobile onClick={close} />)}
          {ig && (
            <a href={ig} target="_blank" rel="noreferrer" onClick={close} className="flex items-center gap-2 py-3 text-lg text-[#d8d2bf]">
              <InstagramIcon /> Instagram
            </a>
          )}
        </nav>
      )}
    </header>
  )
}
