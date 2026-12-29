import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act, cleanup, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// A fake Firestore: tests can push live updates, exactly like the admin panel saving something.
const hub = vi.hoisted(() => {
  const h = { listeners: {}, data: {} }
  h.snap = (name) => {
    const v = h.data[name]
    return Array.isArray(v) ? { docs: v.map((x) => ({ id: x.id, data: () => x })) } : { exists: () => !!v, data: () => v }
  }
  return h
})
vi.mock('firebase/firestore', () => ({
  collection: (_db, name) => ({ name }),
  doc: (_db, a, b) => ({ name: b || a }),
  onSnapshot: (ref, cb) => { (hub.listeners[ref.name] ||= []).push(cb); cb(hub.snap(ref.name)); return () => {} },
  addDoc: vi.fn(), updateDoc: vi.fn(), deleteDoc: vi.fn(), setDoc: vi.fn(),
  writeBatch: () => ({ set() {}, commit: async () => {} }),
  serverTimestamp: () => null,
}))
vi.mock('../src/firebase.js', () => ({ db: {}, app: {} }))
vi.mock('gsap', () => {
  const g = {
    registerPlugin() {}, context: (fn) => { fn(); return { revert() {} } }, utils: { toArray: () => [] }, from() {}, to() {},
    timeline: () => { const t = { from: () => t }; return t },
  }
  return { default: g }
})
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: { refresh() {} } }))

import { DataProvider } from '../src/store.jsx'
import App from '../src/App.jsx'
import { ProductsTab } from '../src/admin/tabs.jsx'
import WebMCPTools from '../src/components/WebMCPTools.jsx'

const push = (name, value) => {
  hub.data[name] = value
  act(() => hub.listeners[name].forEach((cb) => cb(hub.snap(name))))
}
const mount = (path) => render(<MemoryRouter initialEntries={[path]}><DataProvider><App /></DataProvider></MemoryRouter>)

window.scrollTo = () => {}
beforeEach(() => {
  hub.listeners = {}
  hub.data = {
    categories: [{ id: 'bangles', name: 'Bangles', slug: 'bangles' }, { id: 'rings', name: 'Rings', slug: 'rings' }],
    products: [
      { id: 'p1', name: 'Kundan Bangles', desc: 'Festive pair.', weight: '42 g', category: 'bangles', image: 'https://img.test/a.jpg', bestSeller: true },
      { id: 'p2', name: 'Solitaire Ring', desc: 'Daily wear.', weight: '5 g', category: 'rings', image: '' },
    ],
    reviews: [{ id: 'r1', name: 'Sana', text: 'Great gold.' }],
    shop: { phone: '+92 311 1234567', whatsapp: '0311 1234567', instagram: '@ayesha_gold' },
    rates: { k21: 250000, k24: 285000 },
  }
})
afterEach(() => { cleanup(); delete document.modelContext })

describe('public site', () => {
  it('mobile menu opens, shows the links, and closes after a tap (no Bootstrap)', () => {
    mount('/')
    expect(document.getElementById('mobile-menu')).toBeNull()
    fireEvent.click(screen.getByLabelText('Open menu'))
    const menu = document.getElementById('mobile-menu')
    expect(menu).not.toBeNull()
    expect(screen.getByLabelText('Close menu').getAttribute('aria-expanded')).toBe('true')
    for (const l of ['Home', 'About', 'Products', 'Rates', 'Contact']) expect(within(menu).getByText(l)).toBeTruthy()
    fireEvent.click(within(menu).getByText('Rates'))
    expect(document.getElementById('mobile-menu')).toBeNull()
    expect(screen.getByText('Gold rate today')).toBeTruthy()
  })

  it('Instagram icon links to the username saved in settings', () => {
    mount('/')
    expect(screen.getAllByLabelText('Our Instagram page')[0].getAttribute('href')).toBe('https://www.instagram.com/ayeshagoldsmith17/')
  })

  it('product card shows name, description, weight, category, and a WhatsApp link that carries the picture', () => {
    mount('/products')
    const card = screen.getByText('Kundan Bangles').closest('article')
    expect(within(card).getByText('Festive pair.')).toBeTruthy()
    expect(within(card).getByText('42 g')).toBeTruthy()
    expect(within(card).getByText('Bangles')).toBeTruthy()
    const href = within(card).getByText(/Ask about this piece on WhatsApp/).closest('a').getAttribute('href')
    expect(href.startsWith('https://wa.me/923111234567?text=')).toBe(true)
    const text = decodeURIComponent(href.split('text=')[1])
    expect(text).toContain('Name: Kundan Bangles')
    expect(text).toContain('Weight: 42 g')
    expect(text).toContain('Category: Bangles')
    expect(text).toContain('Picture: https://img.test/a.jpg')
  })

  it('category bar filters the products', () => {
    mount('/products/rings')
    expect(screen.queryByText('Kundan Bangles')).toBeNull()
    expect(screen.getByText('Solitaire Ring')).toBeTruthy()
    expect(within(screen.getByLabelText('Product categories')).getByText('All')).toBeTruthy()
  })

  it('rates page shows the table, the 21K row and the information-only note under it', () => {
    mount('/rates')
    expect(screen.getByText('Rs 21,433')).toBeTruthy() // 250,000 per tola / 11.664 g
    expect(screen.getByText('Our standard')).toBeTruthy()
    const note = screen.getByRole('note')
    expect(note.textContent).toMatch(/change frequently/)
    expect(note.textContent).toMatch(/for information only/)
    expect(note.textContent).toMatch(/do not sell gold at these rates/)
    expect(document.querySelector('table').compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('WhatsApp button and the marquee are on every page', () => {
    for (const path of ['/', '/products', '/rates', '/contact']) {
      const { unmount } = mount(path)
      expect(screen.getByLabelText('Chat with us on WhatsApp')).toBeTruthy()
      expect(screen.getAllByText(/21K gold today: Rs 250,000 per tola/).length).toBeGreaterThan(0)
      unmount()
    }
  })

  it('contact page: form is exposed to agents, spam trap hidden, map uses the address', () => {
    mount('/contact')
    const form = document.querySelector('form')
    expect(form.getAttribute('toolname')).toBe('send_message_to_shop')
    expect(form.getAttribute('tooldescription')).toBeTruthy()
    expect(form.querySelector('input[name="website"]').parentElement.className).toContain('hidden')
    expect(document.querySelector('iframe').getAttribute('src')).toContain('google.com/maps?q=')
  })

  it('reviews carousel shows a review on the home page', () => {
    mount('/')
    expect(screen.getByText(/Great gold\./)).toBeTruthy()
  })
})

describe('real time: admin changes show without a refresh', () => {
  it('visitor sees a new category, a new product and a changed Instagram name instantly', () => {
    mount('/products')
    expect(screen.queryByText('Chains')).toBeNull()
    push('categories', [...hub.data.categories, { id: 'chains', name: 'Chains', slug: 'chains' }])
    expect(within(screen.getByLabelText('Product categories')).getByText('Chains')).toBeTruthy()
    push('products', [...hub.data.products, { id: 'p3', name: 'Rope Chain', desc: 'Strong.', weight: '20 g', category: 'chains' }])
    expect(screen.getByText('Rope Chain')).toBeTruthy()
    push('shop', { instagram: 'new_name' })
    expect(screen.getAllByLabelText('Our Instagram page')[0].getAttribute('href')).toBe('https://www.instagram.com/new_name')
    push('shop', {})
    expect(screen.queryAllByLabelText('Our Instagram page')).toHaveLength(0)
  })

  it('a rate change updates the rates page and the marquee', () => {
    mount('/rates')
    push('rates', { k21: 260000 })
    expect(screen.getByText('Rs 260,000')).toBeTruthy()
    expect(screen.getAllByText(/Rs 260,000 per tola/).length).toBeGreaterThan(0)
  })

  it('a category added in one admin tab is in the product form of the next tab', () => {
    render(<DataProvider><ProductsTab /></DataProvider>)
    const select = screen.getByLabelText('Category')
    expect(within(select).getByText('Bangles')).toBeTruthy()
    expect(within(select).queryByText('Chains')).toBeNull()
    push('categories', [...hub.data.categories, { id: 'chains', name: 'Chains', slug: 'chains' }])
    expect(within(screen.getByLabelText('Category')).getByText('Chains')).toBeTruthy()
  })
})

describe('agent tools (WebMCP)', () => {
  it('registers three read-only tools with valid schemas that answer from live data', async () => {
    const registered = []
    document.modelContext = { registerTool: vi.fn(async (t) => { registered.push(t) }), waitForToolsUntil: vi.fn() }
    render(<DataProvider><WebMCPTools /></DataProvider>)
    expect(registered.map((t) => t.name).sort()).toEqual(['get_gold_rates', 'get_shop_info', 'search_products'])
    for (const t of registered) {
      expect(t.description.length).toBeGreaterThan(20)
      expect(t.inputSchema.type).toBe('object')
      expect(t.annotations.readOnlyHint).toBe(true)
    }
    const search = registered.find((t) => t.name === 'search_products')
    const found = JSON.parse(await search.execute({ query: 'ring' }))
    expect(found.map((p) => p.name)).toEqual(['Solitaire Ring'])
    push('products', [...hub.data.products, { id: 'p9', name: 'Gold Ring Set', desc: 'x', category: 'rings' }])
    expect(JSON.parse(await search.execute({ query: 'ring' })).map((p) => p.name)).toContain('Gold Ring Set')
    const rates = JSON.parse(await registered.find((t) => t.name === 'get_gold_rates').execute())
    expect(rates['21K_per_tola_rs']).toBe('250,000')
    expect(rates.note).toMatch(/not sold at these rates/)
  })
})
