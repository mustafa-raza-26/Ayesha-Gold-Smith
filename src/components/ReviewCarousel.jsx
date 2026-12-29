import { useEffect, useState } from 'react'

export default function ReviewCarousel({ items }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = items.length

  useEffect(() => {
    if (n < 2 || paused) return
    const t = setInterval(() => setI((x) => (x + 1) % n), 5000)
    return () => clearInterval(t)
  }, [n, paused])

  if (!n) return null
  const r = items[i % n]
  return (
    <div role="region" aria-roledescription="carousel" aria-label="Customer reviews" data-reveal
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <figure key={r.id} className="mx-auto flex min-h-[17rem] max-w-3xl animate-fade flex-col items-center justify-center px-4 text-center" aria-live="polite">
        <div className="gold-text text-2xl tracking-[.3rem]" aria-label="5 out of 5 stars">★★★★★</div>
        <blockquote className="mt-3 font-display text-2xl italic md:text-3xl">&ldquo;{r.text}&rdquo;</blockquote>
        <figcaption className="gold-text mt-4 font-display text-xl">{r.name}</figcaption>
      </figure>
      {n > 1 && (
        <div className="mt-2 flex justify-center gap-2">
          {items.map((x, k) => (
            <button key={x.id} type="button" onClick={() => setI(k)} aria-label={`Show review ${k + 1} of ${n}`} aria-current={k === i % n}
              className={`h-3 w-3 cursor-pointer rounded-full border border-gold ${k === i % n ? 'bg-gold' : 'bg-transparent'}`} />
          ))}
        </div>
      )}
    </div>
  )
}
