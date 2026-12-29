import { useState } from 'react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
import { useShop } from '../store.jsx'
import { waLink, mapSrc, instagramUrl, useSeo, useReveal } from '../lib.js'
import { Section, SectionHead, btnGold, field } from '../components/ui.jsx'
import { InstagramIcon } from '../components/Icons.jsx'

function ContactForm() {
  const [status, setStatus] = useState('idle')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    if (f.get('website')) return // spam trap
    setStatus('sending')
    try {
      await addDoc(collection(db, 'messages'), {
        name: f.get('name').trim(), phone: f.get('phone').trim(), message: f.get('message').trim(),
        read: false, createdAt: serverTimestamp(),
      })
      form.reset()
      setStatus('sent')
    } catch { setStatus('error') }
  }
  return (
    <form onSubmit={submit} className="mt-10" toolname="send_message_to_shop"
      tooldescription="Sends a message with the customer's name and phone number to Ayesha Gold Smith so the shop can call them back">
      <h2 className="mb-4 text-3xl">Send us a message</h2>
      <div className="hidden"><input name="website" tabIndex="-1" autoComplete="off" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input className={field} name="name" placeholder="Your name" aria-label="Your name" required maxLength="99" toolparamdescription="Customer name" />
        <input className={field} name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" required maxLength="29" toolparamdescription="Customer phone number for the call back" />
        <textarea className={`${field} sm:col-span-2`} name="message" rows="3" placeholder="What are you looking for?" aria-label="Message" required maxLength="999" toolparamdescription="What the customer is looking for" />
      </div>
      <button className={`${btnGold} mt-4`} disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send message'}</button>
      <p role="status" className={`mt-2 min-h-6 ${status === 'error' ? 'text-[#e07a7a]' : 'text-gold'}`}>
        {status === 'sent' && 'Thank you. We will call you back soon.'}
        {status === 'error' && 'Message could not be sent. Please call us or use WhatsApp.'}
      </p>
    </form>
  )
}

export default function Contact() {
  const shop = useShop()
  useSeo({
    title: 'Contact and Shop Location | Ayesha Gold Smith',
    description: 'Visit Ayesha Gold Smith or contact us by phone, WhatsApp or message. Find our address, opening hours and map.',
    path: '/contact',
  })
  useReveal()
  const ig = instagramUrl(shop.instagram)
  const rows = [['📍', 'Shop address', shop.address], ['📞', 'Phone', shop.phone], ['✉️', 'Email', shop.email], ['🕒', 'Opening hours', shop.hours]]
  return (
    <Section>
      <SectionHead as="h1" title="Contact us" text="Come see the gold in person, or message us to ask about a design." />
      <div className="grid gap-10 lg:grid-cols-12">
        <div data-reveal className="lg:col-span-5">
          {rows.map(([icon, title, text]) => (
            <div key={title} className="mb-5 flex gap-4">
              <span className="w-7 text-xl" aria-hidden="true">{icon}</span>
              <div><h2 className="gold-text text-xl">{title}</h2><span>{text}</span></div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <a className={btnGold} href={waLink(shop)} target="_blank" rel="noreferrer">Message on WhatsApp</a>
            {ig && (
              <a href={ig} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-gold/50 px-4 py-3 text-gold transition hover:bg-gold hover:text-black">
                <InstagramIcon /> Instagram
              </a>
            )}
          </div>
          <ContactForm />
        </div>
        <div data-reveal className="lg:col-span-7">
          <div className="h-full min-h-[380px] border border-gold/35">
            <iframe title={`Map showing the location of Ayesha Gold Smith`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={mapSrc(shop)} className="h-full min-h-[380px] w-full border-0 grayscale-[.4]" />
          </div>
        </div>
      </div>
    </Section>
  )
}
