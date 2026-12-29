import { Link } from 'react-router-dom'
import { useShop } from '../store.jsx'
import { SITE, LOGO, instagramUrl } from '../lib.js'
import { InstagramIcon } from './Icons.jsx'

const links = [['/', 'Home'], ['/#about', 'About'], ['/products', 'Products'], ['/rates', 'Gold rates'], ['/contact', 'Contact']]

export default function Footer() {
  const shop = useShop()
  const ig = instagramUrl(shop.instagram)
  return (
    <footer className="border-t border-gold/30 bg-[#050505] py-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <img src={LOGO} alt="" width="46" height="46" className="h-46px w-46px" />
            <span className="gold-text font-display text-2xl">{SITE.name}</span>
          </div>
          <p className="max-w-sm text-muted">We don&rsquo;t sell gold. We give you trust. Pure 21K gold jewellery.</p>
          {ig && (
            <a href={ig} target="_blank" rel="noreferrer" aria-label="Our Instagram page"
              className="mt-4 inline-flex h-10 w-8 items-center justify-center text-gold transition">
              <InstagramIcon />
            </a>
          )}
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <h2 className="gold-text mb-2 text-xl">Explore</h2>
          <ul>
            {links.map(([to, label]) => (
              <li key={label}><Link to={to} className="text-muted transition hover:text-gold">{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <h2 className="gold-text mb-2 text-xl">Contact</h2>
          <ul className="text-muted">
            <li><a href={`tel:${shop.phone.replace(/\s/g, '')}`} className="transition hover:text-gold">{shop.phone}</a></li>
            <li>{shop.email}</li>
            <li>{shop.hours}</li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-gold/25 px-4 pt-6 text-center text-sm text-[#8d8672]">
        &copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </p>
    </footer>
  )
}
