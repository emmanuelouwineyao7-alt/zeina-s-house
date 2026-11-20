import { Link } from 'react-router-dom'
import { FacebookIcon, InstagramIcon, TikTokIcon, MapPinIcon, PhoneIcon } from './Icons.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <h3 className="logo">ZEINA'S<span>HOUSE</span></h3>
          <p>Votre adresse d'exception pour les parfums les plus recherchés d'Occident et d'Orient. Qualité authentique garantie.</p>
          <div className="social-links">
            <a href="#" className="social-link" aria-label="Facebook ZEINA'S HOUSE"><FacebookIcon /></a>
            <a href="#" className="social-link" aria-label="Instagram ZEINA'S HOUSE"><InstagramIcon /></a>
            <a href="#" className="social-link" aria-label="TikTok ZEINA'S HOUSE"><TikTokIcon /></a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Navigation</h4>
          <ul className="footer-links">
            <li><Link to="/">Accueil</Link></li>
            <li><Link to="/collection">Collection</Link></li>
            <li><Link to="/a-propos">À propos</Link></li>
            <li><Link to="/admin">Administration</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Horaires d'ouverture</h4>
          <ul className="footer-links">
            <li>Lundi - Dimanche : 06h00 - 23h00</li>
            <li>Conseil en ligne : 24h/24 via WhatsApp</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact & Adresse</h4>
          <div className="footer-contact-info">
            <div className="footer-contact-item">
              <MapPinIcon />
              <span>Kara, Togo</span>
            </div>
            <div className="footer-contact-item">
              <PhoneIcon />
              <span>+228 92 30 12 34</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p className="copyright">&copy; 2026 ZEINA'S HOUSE. Tous droits réservés. Réalisé pour les passionnés de haute parfumerie.</p>
        <div className="footer-legal">
          <a href="#">Mentions légales</a>
          <a href="#">Politique de confidentialité</a>
        </div>
      </div>
    </footer>
  )
}
