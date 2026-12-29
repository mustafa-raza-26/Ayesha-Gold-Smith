import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const SITE = { name: 'Ayesha Gold Smith', url: 'https://ayeshagoldsmith.vercel.app' }
export const LOGO = '/logo-mark.png' // small round emblem: navbar, footer, admin
export const LOGO_FULL = { src: '/logo.webp', width: 760, height: 870 } // full logo with the name: hero

// Used until the admin saves real values in Admin > Settings
export const defaults = {
  phone: '+92 300 0000000',
  whatsapp: '920000000000',
  email: 'info@ayeshagoldsmith.com',
  address: 'Shop #00, Main Market, Karachi, Pakistan',
  hours: 'Monday to Saturday, 11 am to 9 pm',
  mapLocation: '',
  instagram: '',
}

export const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const fmt = (n) => Math.round(n).toLocaleString('en-US')
export const digits = (s = '') => String(s).replace(/\D/g, '')

// 0300... becomes 92300..., 0092300... becomes 92300...
export const waNumber = (s = '') => {
  const d = digits(s)
  if (d.startsWith('00')) return d.slice(2)
  return d.startsWith('0') ? `92${d.slice(1)}` : d
}

export const waLink = (shop, text = 'Hello, I would like to know more about your gold jewellery.') =>
  `https://wa.me/${waNumber(shop.whatsapp)}?text=${encodeURIComponent(text)}`

export const instagramUrl = (u = '') => {
  const v = String(u).trim()
  if (!v) return ''
  if (/^https?:\/\//i.test(v)) return v
  return `https://www.instagram.com/${v.replace(/^@/, '')}`
}

// Accepts a place name or address, an embed link, or the full <iframe> code from Google Maps
export function mapSrc(shop) {
  const v = String(shop.mapLocation || '').trim()
  const fromIframe = v.match(/src="([^"]+)"/)
  if (fromIframe) return fromIframe[1]
  if (/^https:\/\/www\.google\.[a-z.]+\/maps\/embed/i.test(v)) return v
  const query = v && !/^https?:\/\//i.test(v) ? v : shop.address
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
}

const setMeta = (attr, name, content) => {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

// Per-page title, description, canonical link and Open Graph tags
export function useSeo({ title, description, path = '/' }) {
  useEffect(() => {
    const url = SITE.url + path
    document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = url
  }, [title, description, path])
}

export const prefersReducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// GSAP scroll reveal for every [data-reveal] element on the page
export function useReveal(ready = true, key = '') {
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) =>
        gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true } }))
    })
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [ready, key])
}
