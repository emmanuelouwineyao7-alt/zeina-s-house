import { useEffect } from 'react'
import { CloseIcon, WhatsAppIcon } from './Icons.jsx'
import { getWhatsAppProductLink } from '../utils/whatsapp.js'
import { formatPrice } from '../utils/format.js'

export default function ProductModal({ product, onClose }) {
  const open = Boolean(product)

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden' // Bloque le scroll de la page

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  const formattedPrice = product ? formatPrice(product.price) : ''
  const whatsappLink = product
    ? getWhatsAppProductLink(product.name, product.brand, formattedPrice)
    : '#'

  return (
    <div
      className={`modal-overlay${open ? ' active' : ''}`}
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-content">
        <button className="modal-close-btn" type="button" aria-label="Fermer la modale" onClick={onClose}>
          <CloseIcon />
        </button>
        <div className="modal-body" id="modal-body-content">
          {product && (
            <div className="modal-grid">
              <div className="modal-image-col">
                <img src={product.image} alt={`Flacon ${product.name}`} />
              </div>
              <div className="modal-info-col">
                <span className="modal-brand">{product.brand}</span>
                <h2 className="modal-name">{product.name}</h2>
                <div className="modal-family-size">
                  <span className="modal-family-tag">{product.family}</span>
                  <span className="modal-size-tag">{product.size}</span>
                </div>
                <div className="modal-price">{formattedPrice} FCFA</div>
                <p className="modal-description">{product.description}</p>

                <div className="modal-actions-row">
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                    <WhatsAppIcon />
                    Commander sur WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
