import { useData } from '../store.jsx'
import { fmt } from '../lib.js'

export default function Marquee() {
  const { rates } = useData()
  const items = [
    'We don\u2019t sell gold. We give you trust.',
    'Pure 21K gold jewellery',
    rates?.k21 ? `21K gold today: Rs ${fmt(rates.k21)} per tola` : null,
    'Honest weight. Fair price.',
  ].filter(Boolean)
  // each group is repeated so the strip is wider than any screen; the second group makes the loop seamless
  const group = (hidden) => (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((t, i) => (
        <span key={i} className="whitespace-nowrap tracking-wide text-gold">
          {t}<b className="mx-6 font-normal opacity-60">✦</b>
        </span>
      ))}
    </div>
  )
  return (
    <div role="marquee" aria-label="Shop announcements" className="group h-10 overflow-hidden border-y border-gold/35 bg-[#0a0a0a] leading-10">
      <div className="flex w-max animate-marquee motion-reduce:animate-none group-hover:[animation-play-state:paused]">
        {group(false)}{group(true)}
      </div>
    </div>
  )
}
