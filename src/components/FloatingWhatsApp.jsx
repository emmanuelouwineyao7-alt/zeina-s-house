import { getWhatsAppGeneralLink } from '../utils/whatsapp.js'
import { WhatsAppIcon } from './Icons.jsx'

export default function FloatingWhatsApp() {
  return (
    <a
      href={getWhatsAppGeneralLink()}
      className="floating-whatsapp whatsapp-general"
      aria-label="Discuter sur WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
    >
      <WhatsAppIcon />
    </a>
  )
}
