import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { ArrowRightIcon } from '../components/Icons.jsx'
import { useFavorites } from '../data/favorites.js'

const heroStyle = {
  backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.7), rgba(0,0,0,0.3)), url('${import.meta.env.BASE_URL}images/hero/hero_banner.png')`,
}

const TRUST_ITEMS = [
  { number: '100%', label: 'Authenticité Garantie' },
  { number: '20+', label: 'Fragrances Iconiques' },
  { number: '24h', label: 'Service WhatsApp Réactif' },
  { number: '0', label: 'Frais de Conseil Client' },
]

export default function HomePage() {
  const favorites = useFavorites()

  return (
    <>
      <section className="hero" style={heroStyle}>
        <div className="container hero-container">
          <div className="hero-content slide-up">
            <span className="hero-subtitle">Haute Parfumerie</span>
            <h1 className="hero-title">L'Élégance Signature de Votre Sillage</h1>
            <p className="hero-tagline">Une collection d'exception de fragrances iconiques et de trésors olfactifs d'Orient et d'Occident, sélectionnée avec passion pour vous.</p>
            <div className="hero-cta">
              <Link to="/collection" className="btn btn-primary">
                Découvrir la Collection
                <ArrowRightIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-brief" data-reveal>
        <div className="container brief-container">
          <div className="brief-wrapper">
            <div className="brief-text-block">
              <h2 className="brief-title">L'Art de se Raconter sans Parler</h2>
              <p className="brief-description">
                Chez <strong>ZEINA'S HOUSE</strong>, nous croyons qu'un parfum est bien plus qu'une simple fragrance. C'est une signature invisible, le reflet intime de votre personnalité et de vos ambitions. C'est pourquoi nous parcourons le monde pour rassembler des créations rares, mariant le raffinement de la parfumerie occidentale traditionnelle aux mystères captivants des essences précieuses d'Orient.
              </p>
              <p className="brief-description">
                Notre engagement est de vous offrir uniquement des parfums 100% authentiques, accompagnés d'un service de conseil sur mesure et d'une livraison rapide pour sceller votre expérience d'achat.
              </p>
              <Link to="/a-propos" className="btn btn-outline">Notre Histoire</Link>
            </div>
            <div className="brief-image-block">
              <div className="trust-grid">
                {TRUST_ITEMS.map(({ number, label }) => (
                  <div className="trust-card" key={label}>
                    <span className="trust-number">{number}</span>
                    <span className="trust-label">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="favorites">
        <div className="container">
          <div className="section-header" data-reveal>
            <span className="section-subtitle">Sélection Exclusive</span>
            <h2 className="section-title">Nos Coups de Cœur</h2>
            <p className="section-desc">Une sélection choisie de nos plus belles références olfactives les plus demandées en boutique.</p>
          </div>

          <div className="favorites-grid">
            {favorites.map((product) => (
              <ProductCard product={product} key={product.id} reveal />
            ))}
          </div>

          <div className="favorites-cta" data-reveal>
            <Link to="/collection" className="btn btn-outline">Voir tout le catalogue</Link>
          </div>
        </div>
      </section>
    </>
  )
}
