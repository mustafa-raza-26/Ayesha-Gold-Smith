import { NavLink } from 'react-router-dom'
import { useData } from '../store.jsx'

const pill = ({ isActive }) =>
  `shrink-0 border px-5 py-1.5 transition ${isActive ? 'border-gold bg-gold text-black' : 'border-gold/35 text-[#d8d2bf] hover:border-gold hover:text-gold'}`

export default function CategoryBar() {
  const { categories } = useData()
  return (
    <nav aria-label="Product categories" className="no-scrollbar sticky top-16 z-20 flex gap-2.5 overflow-x-auto border-b border-gold/25 bg-black py-3">
      <NavLink to="/products" end className={pill}>All</NavLink>
      {categories.map((c) => <NavLink key={c.id} to={`/products/${c.slug}`} className={pill}>{c.name}</NavLink>)}
    </nav>
  )
}
