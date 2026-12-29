import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Marquee from './components/Marquee.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppFab from './components/WhatsAppFab.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import WebMCPTools from './components/WebMCPTools.jsx'
import Home from './pages/Home.jsx'
import Products from './pages/Products.jsx'
import Rates from './pages/Rates.jsx'
import Contact from './pages/Contact.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <div className="pt-16"><Marquee /></div>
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
      <WhatsAppFab />
      <ScrollManager />
      <WebMCPTools />
    </>
  )
}
