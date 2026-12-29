// Shared Tailwind class sets and small layout components
export const btnGold = 'inline-block cursor-pointer bg-[linear-gradient(110deg,#f3dc8a,#d4af37_55%,#a8841f)] px-8 py-3 font-medium tracking-wide text-black transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,.3)] disabled:cursor-not-allowed disabled:opacity-60'
export const btnOutline = 'inline-block cursor-pointer border border-gold px-8 py-3 text-gold transition hover:bg-gold hover:text-black'
export const btnSm = 'cursor-pointer border border-gold px-3 py-1 text-sm text-gold transition hover:bg-gold hover:text-black'
export const btnDanger = 'cursor-pointer border border-[#a14a4a] px-3 py-1 text-sm text-[#e07a7a] transition hover:bg-[#a14a4a] hover:text-white'
export const field = 'w-full border border-gold/30 bg-[#0d0d0d] px-3.5 py-3 text-[#e9e4d4] placeholder:text-[#8d8672] focus:border-gold focus:outline-2 focus:outline-gold'
export const panel = 'border border-gold/25 bg-panel p-5'

export const Divider = ({ center = false }) => (
  <div className={`my-4 h-0.5 w-[70px] bg-[linear-gradient(90deg,#d4af37,transparent)] ${center ? 'mx-auto' : ''}`} />
)

export function Section({ id, dark = false, children }) {
  return (
    <section id={id} className={`scroll-mt-16 py-20 md:py-24 ${dark ? 'bg-ink' : ''}`}>
      <div className="mx-auto w-full max-w-6xl px-4">{children}</div>
    </section>
  )
}

export function SectionHead({ title, text, as: Tag = 'h2' }) {
  return (
    <div data-reveal className="mb-10 text-center">
      <Tag className="text-4xl md:text-5xl">{title}</Tag>
      <Divider center />
      {text && <p className="mx-auto max-w-xl">{text}</p>}
    </div>
  )
}
