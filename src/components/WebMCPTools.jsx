import { useEffect, useRef } from 'react'
import { useData } from '../store.jsx'
import { fmt, instagramUrl, waLink } from '../lib.js'

// Exposes read-only shop tools to browser AI agents (WebMCP). Does nothing in browsers without WebMCP.
export default function WebMCPTools() {
  const data = useData()
  const ref = useRef(data)
  ref.current = data

  useEffect(() => {
    const mc = typeof document !== 'undefined' ? document.modelContext : undefined
    if (!mc?.registerTool) return
    const ctl = new AbortController()
    const read = { readOnlyHint: true }
    const tools = [
      {
        name: 'search_products',
        description: 'Search the 21K gold jewellery catalogue by text and/or category slug. Returns name, description, weight, category and picture link for each match.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Words to look for in the product name or description' },
            category: { type: 'string', description: 'Category slug, for example bangles or rings' },
          },
        },
        annotations: read,
        execute: async ({ query = '', category = '' } = {}) => {
          const { products, categories } = ref.current
          const q = String(query).toLowerCase().trim()
          const rows = products
            .filter((p) => (!category || p.category === category) && (!q || `${p.name} ${p.desc}`.toLowerCase().includes(q)))
            .slice(0, 20)
            .map((p) => ({ name: p.name, description: p.desc, weight: p.weight || null, category: categories.find((c) => c.slug === p.category)?.name || null, picture: p.image || null, bestSeller: !!p.bestSeller }))
          return JSON.stringify(rows)
        },
      },
      {
        name: 'get_gold_rates',
        description: 'Get the gold rates published by the shop, in rupees per tola. For information only: the shop does not sell gold at these rates.',
        inputSchema: { type: 'object', properties: {} },
        annotations: read,
        execute: async () => {
          const { rates } = ref.current
          const out = {}
          ;['k24', 'k22', 'k21', 'k18'].forEach((k) => { if (Number(rates?.[k]) > 0) out[`${k.slice(1)}K_per_tola_rs`] = fmt(rates[k]) })
          return JSON.stringify({ ...out, note: 'Rates change frequently and are for information only. Gold is not sold at these rates.' })
        },
      },
      {
        name: 'get_shop_info',
        description: 'Get the shop address, phone, email, opening hours, WhatsApp link and Instagram page.',
        inputSchema: { type: 'object', properties: {} },
        annotations: read,
        execute: async () => {
          const { shop } = ref.current
          return JSON.stringify({ phone: shop.phone, email: shop.email, address: shop.address, hours: shop.hours, whatsapp: waLink(shop), instagram: instagramUrl(shop.instagram) || null })
        },
      },
    ]
    const ready = Promise.allSettled(tools.map(async (t) => { try { await mc.registerTool(t, { signal: ctl.signal }) } catch { /* unsupported shape: ignore */ } }))
    mc.waitForToolsUntil?.(ready)
    return () => ctl.abort()
  }, [])

  return null
}
