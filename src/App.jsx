import { Routes, Route, Navigate } from 'react-router-dom'
import { Navbar, Marquee, Footer, WhatsAppFab, ScrollManager } from './components.jsx'
import { Home, Products, Rates, Contact } from './pages.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <aside className="pt-[76px]" aria-label="Shop announcements"><Marquee /></aside>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:slug?" element={<Products />} />
          <Route path="/rates" element={<Rates />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <aside aria-label="Chat on WhatsApp"><WhatsAppFab /></aside>
      <ScrollManager />
    </>
  )
}
