import { useShop } from '../store.jsx'
import { waLink } from '../lib.js'
import { WhatsAppIcon } from './Icons.jsx'

export default function WhatsAppFab() {
  const shop = useShop()
  return (
    <a href={waLink(shop)} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_6px_20px_rgba(0,0,0,.5)] transition hover:scale-110 after:absolute after:inset-0 after:animate-ring after:rounded-full after:border-2 after:border-[#25d366] after:content-[''] motion-reduce:after:animate-none">
      <WhatsAppIcon />
    </a>
  )
}
