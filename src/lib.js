import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { db } from './firebase.js'

gsap.registerPlugin(ScrollTrigger)

// Edit the shop details here. They are used on every page.
export const config = {
  name: 'Ayesha Gold Smith',
  siteUrl: 'https://ayeshagoldsmith.vercel.app',
  phone: '+92 301 3500120',
  whatsapp: '923013500120', // country code + number, no plus or spaces
  email: 'ayeshagoldsmith17@gmail.com',
  address: 'Sarafa Bazar, Shahibazar, Hyderabad, Pakistan',
  hours: 'Saturday to Thursday, 2 pm to 9 pm',
  instagram: '', // replace with the client's real Instagram page
  mapSrc: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3604.482934700992!2d68.3692772753881!3d25.38864027758814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjXCsDIzJzE5LjEiTiA2OMKwMjInMTguNyJF!5e0!3m2!1sen!2s!4v1797615309060!5m2!1sen!2s" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin',
}

export const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const fmt = (n) => Math.round(n).toLocaleString('en-US')
export const waLink = (text = 'Hello, I would like to know more about your gold jewellery.') =>
  `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(text)}`

const meta = (attr, name, content) => {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

// Per-page title, description, canonical and Open Graph tags
export function useSeo({ title, description, path = '/' }) {
  useEffect(() => {
    const url = config.siteUrl + path
    document.title = title
    meta('name', 'description', description)
    meta('property', 'og:title', title)
    meta('property', 'og:description', description)
    meta('property', 'og:url', url)
    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = url
  }, [title, description, path])
}

let ratesPromise
export function useRates() {
  const [s, setS] = useState({ rates: null, loaded: false })
  useEffect(() => {
    let live = true
    ratesPromise ||= getDoc(doc(db, 'settings', 'rates')).then((d) => (d.exists() ? d.data() : null)).catch(() => null)
    ratesPromise.then((rates) => live && setS({ rates, loaded: true }))
    return () => { live = false }
  }, [])
  return s
}

// GSAP scroll reveal for every .reveal element on the page
export function useReveal(ready = true, key = '') {
  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal').forEach((el) =>
        gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true } }))
    })
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [ready, key])
}
