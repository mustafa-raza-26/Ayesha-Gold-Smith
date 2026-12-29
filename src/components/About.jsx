import { Section, Divider } from './ui.jsx'

const points = ['21K gold, openly weighed', 'Clear pricing, no hidden charges', 'Custom and bridal designs', 'Repairs and remaking of old jewellery']

export default function About() {
  return (
    <Section id="about" dark>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div data-reveal>
          <h2 className="text-4xl md:text-5xl">A goldsmith you can <span className="gold-text">rely on</span></h2>
          <Divider />
          <p className="mb-4">Ayesha Gold Smith works with 21K gold, the standard most families here choose for weddings, gifts and savings. We keep the process simple: you see the gold, you see the weight, and you know what you are paying for.</p>
          <p>Whether you need a bridal set, a daily-wear ring, or a family piece remade into something new, our craftsmen finish each item by hand and stand behind it.</p>
        </div>
        <ul data-reveal className="grid grid-cols-2 gap-4">
          {points.map((p) => (
            <li key={p} className="border border-gold/20 bg-panel p-5 text-center">
              <div className="gold-text font-display text-3xl" aria-hidden="true">✦</div>
              <p className="mt-2">{p}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
