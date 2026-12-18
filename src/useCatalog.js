import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from './firebase.js'
import { sampleProducts, sampleReviews, sampleCategories } from './data.js'

const read = async (name) => {
  const snap = await getDocs(collection(db, name))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
}

// One shared fetch for all pages
let promise
const fetchAll = () =>
  (promise ||= Promise.all([read('products'), read('reviews'), read('categories')])
    .then(([products, reviews, categories]) => ({ products, reviews, categories: categories.reverse(), loaded: true }))
    .catch(() => ({ products: sampleProducts, reviews: sampleReviews, categories: sampleCategories, loaded: true })))

export function useCatalog() {
  const [state, setState] = useState({ products: [], reviews: [], categories: [], loaded: false })
  useEffect(() => {
    let live = true
    fetchAll().then((d) => live && setState(d))
    return () => { live = false }
  }, [])
  return state
}
