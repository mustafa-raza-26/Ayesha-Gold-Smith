import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { db } from './firebase.js'
import { sampleProducts, sampleReviews, sampleCategories } from './data.js'
import { defaults } from './lib.js'

const Ctx = createContext(null)
const KEYS = ['products', 'categories', 'reviews', 'shop', 'rates']

export const withData = (d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })
export const newestFirst = (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)

/**
 * One live connection to Firestore for the whole app.
 * When the admin adds, edits or deletes anything, every open page (visitors and admin tabs) updates by itself.
 */
export function DataProvider({ children }) {
  const [data, setData] = useState({ products: [], categories: [], reviews: [], shop: null, rates: null })
  const [loaded, setLoaded] = useState({})
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!db) { setFailed(true); setLoaded(Object.fromEntries(KEYS.map((k) => [k, true]))); return }
    const done = (k) => setLoaded((l) => ({ ...l, [k]: true }))
    const stops = ['products', 'categories', 'reviews'].map((k) =>
      onSnapshot(collection(db, k),
        (snap) => {
          const rows = snap.docs.map(withData).sort(newestFirst)
          setData((d) => ({ ...d, [k]: k === 'categories' ? rows.reverse() : rows })) // categories keep creation order
          done(k)
        },
        () => { setFailed(true); done(k) }))
    ;['shop', 'rates'].forEach((k) =>
      stops.push(onSnapshot(doc(db, 'settings', k),
        (s) => { setData((d) => ({ ...d, [k]: s.exists() ? s.data({ serverTimestamps: 'estimate' }) : null })); done(k) },
        () => done(k))))
    return () => stops.forEach((stop) => stop())
  }, [])

  const value = useMemo(() => {
    const offline = failed && !data.products.length && !data.categories.length
    return {
      products: offline ? sampleProducts : data.products,
      categories: offline ? sampleCategories : data.categories,
      reviews: offline ? sampleReviews : data.reviews,
      shop: { ...defaults, ...(data.shop || {}) },
      rates: data.rates,
      loaded: KEYS.every((k) => loaded[k]),
      offline,
    }
  }, [data, loaded, failed])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useData = () => useContext(Ctx)
export const useShop = () => useContext(Ctx).shop
