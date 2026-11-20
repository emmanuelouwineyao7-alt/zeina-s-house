import {
  WhatsAppIcon,
  MapPinIcon,
  AuthenticityIcon,
  CurationIcon,
  ServiceIcon,
} from '../components/Icons.jsx'
import { getWhatsAppGeneralLink } from '../utils/whatsapp.js'

const VALUES = [
  {
    icon: AuthenticityIcon,
    title: 'Authenticité Absolue',
    text: "Aucune copie, aucun compromis. Tous nos parfums proviennent de circuits officiels vérifiés. L'authenticité est notre premier engagement envers vous.",
  },
  {
    icon: CurationIcon,
    title: "Sélection d'Exception",
    text: 'De Dior aux trésors cachés de Lattafa, nous choisissons les fragrances les plus captivantes et les mieux notées du marché international.',
  },
  {
    icon: ServiceIcon,
    title: 'Proximité & Conseil',
    text: 'Notre équipe est à votre disposition en permanence sur WhatsApp pour vous conseiller la fragrance qui correspondra à votre style.',
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="about-hero slide-up">
        <div className="container">
          <span className="about-subtitle">Notre Histoire</span>
          <h1 className="about-title">Qui Sommes-Nous ?</h1>
          <p className="about-tagline">L'excellence olfactive, de la tradition occidentale aux secrets d'Orient.</p>
        </div>
      </section>

      <section className="story-section container" data-reveal>
        <div className="story-content">
          <h2 className="story-title">L'Esprit ZEINA'S HOUSE</h2>
          <p>Fondée avec la volonté de démocratiser l'accès aux fragrances de prestige tout en conservant une exigence absolue de qualité, <strong>ZEINA'S HOUSE</strong> est devenue une adresse incontournable pour les amoureux des senteurs rares à Dakar.</p>
          <p>Notre philosophie repose sur le mariage parfait de deux mondes : la haute parfumerie créative occidentale issue des plus grandes maisons parisiennes et milanaises, et la parfumerie traditionnelle orientale, caractérisée par la richesse de ses huiles, la profondeur de ses bois et l'intensité de ses épices.</p>
          <p>Chaque flacon présent dans notre catalogue fait l'objet d'une sélection rigoureuse. Nous collaborons directement avec des distributeurs agréés pour vous assurer une <strong>authenticité à 100%</strong> sur toutes nos références. Pour nous, vous parfumerez n'est pas seulement un geste quotidien, c'est l'affirmation de votre identité.</p>
        </div>
      </section>

      <section className="values-section">
        <div className="container">
          <div className="section-header" data-reveal>
            <span className="section-subtitle">Nos Piliers</span>
            <h2 className="section-title">Nos Valeurs</h2>
            <p className="section-desc">Ce qui fait de ZEINA'S HOUSE une expérience d'achat unique et de confiance.</p>
          </div>

          <div className="values-grid">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div className="value-card" data-reveal key={title}>
                <div className="value-icon-wrapper">
                  <Icon />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section container">
        <div className="contact-grid">
          <div className="contact-info-col" data-reveal>
            <h2 className="contact-title">Nous Rendre Visite</h2>
            <p className="contact-intro">Venez tester nos fragrances directement sur peau ou retirer vos commandes passées via WhatsApp.</p>

            <div className="contact-details-list">
              <div className="contact-detail-item">
                <span className="detail-label">Adresse physique :</span>
                <span className="detail-value">Kara, Togo</span>
              </div>
              <div className="contact-detail-item">
                <span className="detail-label">Téléphone boutique :</span>
                <span className="detail-value">+228 92 30 12 34</span>
              </div>
              <div className="contact-detail-item">
                <span className="detail-label">Horaires d'accueil :</span>
                <span className="detail-value">Lundi au Dimanche : 06h00 - 23h00</span>
              </div>
            </div>

            <a href={getWhatsAppGeneralLink()} className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Nous contacter sur WhatsApp
            </a>
          </div>

          <div className="contact-map-col" data-reveal>
            <div className="map-mockup">
              <div className="map-bg" />
              <div className="map-roads">
                <div className="road road-h" />
                <div className="road road-v" />
                <div className="road road-diag" />
              </div>
              <div className="map-pinpoint animate-bounce">
                <MapPinIcon />
                <div className="pinpoint-pulse" />
              </div>
              <div className="map-card-popup">
                <h5>ZEINA'S HOUSE</h5>
                <p>Kara, Togo</p>
                <span>Ouvert de 06h à 23h</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
