import { useData, useShop } from '../store.jsx'
import { waLink } from '../lib.js'

export default function ProductCard({ item, tag }) {
  const shop = useShop()
  const { categories } = useData()
  const cat = categories.find((c) => c.slug === item.category)
  // WhatsApp cannot attach a file from a link, so the picture link goes in the message text
  const message = [
    'Hello, I am interested in this piece:',
    `Name: ${item.name}`,
    item.weight && `Weight: ${item.weight}`,
    cat && `Category: ${cat.name}`,
    item.image && `Picture: ${item.image}`,
  ].filter(Boolean).join('\n')

  return (
    <article data-reveal className="relative flex h-full flex-col border border-gold/20 bg-panel transition duration-300 hover:-translate-y-1.5 hover:border-gold">
      {tag && <span className="absolute top-3 left-3 z-10 bg-gold px-3 py-0.5 text-sm font-medium text-black">{tag}</span>}
      <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#2a2210,#0d0d0d_70%)] text-5xl text-gold">
        {item.image
          ? <img src={item.image} alt={`${item.name}, 21K gold jewellery`} width="800" height="600" loading="lazy" className="h-full w-full object-cover" />
          : <span aria-hidden="true">✦</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-2xl">{item.name}</h3>
          <span className="border border-gold px-2 text-sm text-gold">21K</span>
        </div>
        <p className="mt-1 text-muted">{item.desc}</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {item.weight && <><dt className="text-[#8d8672]">Weight</dt><dd>{item.weight}</dd></>}
          {cat && <><dt className="text-[#8d8672]">Category</dt><dd>{cat.name}</dd></>}
        </dl>
        <a href={waLink(shop, message)} target="_blank" rel="noreferrer" className="mt-auto pt-4 text-gold underline-offset-4 hover:underline">
          Ask about this piece on WhatsApp<span className="sr-only">: {item.name}</span>
        </a>
      </div>
    </article>
  )
}
