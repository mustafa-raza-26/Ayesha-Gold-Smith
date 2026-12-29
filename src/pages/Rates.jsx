import { useData, useShop } from '../store.jsx'
import { fmt, waLink, useSeo, useReveal } from '../lib.js'
import { Section, SectionHead, btnGold } from '../components/ui.jsx'

const TOLA = 11.664 // grams in one tola
const karats = [['24K', 'k24'], ['22K', 'k22'], ['21K', 'k21'], ['18K', 'k18']]

export default function Rates() {
  const { rates, loaded } = useData()
  const shop = useShop()
  useSeo({
    title: 'Today\u2019s 21K Gold Rate | Ayesha Gold Smith',
    description: 'See today\u2019s 21K, 22K, 24K and 18K gold rate per gram, per 10 grams and per tola from Ayesha Gold Smith.',
    path: '/rates',
  })
  useReveal(loaded)
  const rows = karats.filter(([, k]) => Number(rates?.[k]) > 0)

  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <SectionHead as="h1" title="Gold rate today" text="Our published rates for each karat." />
        {loaded && rows.length > 0 && (
          <div data-reveal>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-center">
                <caption className="sr-only">Gold rates by karat in rupees</caption>
                <thead>
                  <tr className="border-b border-gold/40 text-gold">
                    {['Karat', 'Per gram', 'Per 10 grams', 'Per tola'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, k]) => {
                    const tola = Number(rates[k])
                    const main = k === 'k21'
                    return (
                      <tr key={k} className={`border-b border-gold/20 ${main ? 'bg-[#2a2210] text-gold-light' : 'bg-panel'}`}>
                        <th scope="row" className="px-4 py-4 font-normal">
                          {label}{main && <span className="ml-2 border border-gold px-2 text-sm text-gold">Our standard</span>}
                        </th>
                        <td className="px-4 py-4">Rs {fmt(tola / TOLA)}</td>
                        <td className="px-4 py-4">Rs {fmt((tola * 10) / TOLA)}</td>
                        <td className="px-4 py-4">Rs {fmt(tola)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p role="note" className="mt-4 border border-gold/40 bg-gold/5 p-4">
              <strong className="font-medium text-gold">Please note:</strong> gold rates change frequently, from time to time during the day. The rates shown above are for information only. We do not sell gold at these rates. Please contact the shop for the exact price on the day of purchase.
            </p>
            {rates.updatedAt && <p className="mt-3 text-sm text-[#8d8672]">Last updated: {rates.updatedAt.toDate().toLocaleString()}</p>}
            {rates.note && <p className="mt-2">{rates.note}</p>}
          </div>
        )}
        {loaded && rows.length === 0 && <p data-reveal className="text-center">Today&rsquo;s rates are being updated. Please message us for the current rate.</p>}
        <div data-reveal className="mt-8">
          <p className="text-muted">One tola is {TOLA} grams, and 21K gold is 87.5% pure gold (21 parts out of 24).</p>
          <a href={waLink(shop, 'Hello, what is the gold rate right now?')} target="_blank" rel="noreferrer" className={`${btnGold} mt-4`}>
            Ask for the exact rate on WhatsApp
          </a>
        </div>
      </div>
    </Section>
  )
}
