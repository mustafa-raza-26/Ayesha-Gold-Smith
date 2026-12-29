import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { LOGO_FULL, prefersReducedMotion } from '../lib.js'
import { btnGold, btnOutline } from './ui.jsx'

export default function Hero() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('[data-hero-logo]', { scale: 0.75, opacity: 0, rotate: -10, duration: 1.4, ease: 'back.out(1.5)' })
        .from('[data-hero]', { y: 36, opacity: 0, duration: 0.9, stagger: 0.14 }, '-=0.9')
      gsap.to('[data-hero-logo]', { y: -12, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.6 })
    })
    return () => ctx.revert()
  }, [])
  return (
    <section className="flex min-h-[calc(100vh-6.5rem)] items-center bg-[radial-gradient(circle_at_78%_45%,rgba(212,175,55,.16),transparent_55%)] py-12">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <p data-hero className="mb-3 text-gold">Pure 21K gold jewellery</p>
          <h1 data-hero className="text-5xl sm:text-6xl lg:text-7xl">
            We don&rsquo;t sell gold.<br />
            <span className="gold-text">We give you trust.</span>
          </h1>
          <p data-hero className="mt-6 mb-8 max-w-lg text-lg">
            Every piece is weighed in front of you, priced fairly, and made with the honesty our customers have relied on for generations.
          </p>
          <div data-hero className="flex flex-wrap gap-3">
            <Link to="/products" className={btnGold}>View our products</Link>
            <Link to="/rates" className={btnOutline}>Today&rsquo;s gold rate</Link>
          </div>
        </div>
        <div className="order-1 text-center lg:order-2 lg:col-span-5">
          <img data-hero-logo src={LOGO_FULL.src} alt="Ayesha Gold Smith logo" width={LOGO_FULL.width} height={LOGO_FULL.height}
            className="mx-auto h-auto w-full max-w-[240px] drop-shadow-[0_0_40px_rgba(212,175,55,.3)] sm:max-w-[300px] lg:max-w-[380px]" />
        </div>
      </div>
    </section>
  )
}
