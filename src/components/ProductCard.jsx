import { Link } from 'react-router-dom'
import { WhatsAppIcon } from './Icons.jsx'
import { getWhatsAppProductLink } from '../utils/whatsapp.js'
import { formatPrice } from '../utils/format.js'

const TAG_CLASSES = {
  luxury: 'tag-luxury',
  niche: 'tag-niche',
  oriental: 'tag-oriental',
}

export default function ProductCard({ product, onDetail, reveal = false }) {
  const formattedPrice = formatPrice(product.price)

  // Sur l'accueil, le lien mène à la modale via l'URL ; sur la page Collection,
  // un bouton ouvre la modale directement.
  const detailControl = onDetail ? (
    <button
      type="button"
      className="btn-card-detail"
      data-id={product.id}
      aria-label={`Voir les détails de ${product.name}`}
      onClick={() => onDetail(product.id)}
    >
      Détail
    </button>
  ) : (
    <Link
      to={`/collection?id=${product.id}`}
      className="btn-card-detail"
      aria-label={`Voir les détails de ${product.name}`}
    >
      Détail
    </Link>
  )

  return (
    <article className="product-card" data-reveal={reveal ? '' : undefined}>
      <div className="product-image-wrapper">
        <img src={product.image} alt={`Flacon ${product.name} de ${product.brand}`} className="product-img" loading="lazy" />
        {product.tag && (
          <span className={`product-tag ${TAG_CLASSES[product.tag] || 'tag-luxury'}`}>
            {product.tagLabel}
          </span>
        )}
      </div>
      <div className="product-details">
        <div className="product-meta">
          <span className="product-brand">{product.brand}</span>
          <span className="product-size">{product.size}</span>
        </div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-family">{product.family}</p>
        <div className="product-bottom">
          <div className="product-price">{formattedPrice} FCFA</div>
          <div className="product-actions">
            {detailControl}
            <a
              href={getWhatsAppProductLink(product.name, product.brand, formattedPrice)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-card-whatsapp"
              aria-label={`Acheter ${product.name} via WhatsApp`}
            >
              <WhatsAppIcon />
              Acheter
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
