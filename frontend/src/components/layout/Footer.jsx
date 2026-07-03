import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram, faTwitter, faYoutube } from '@fortawesome/free-brands-svg-icons';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--navy)', color: 'rgba(255,255,255,0.75)', marginTop: 64 }}>
      <div className="container" style={{ paddingTop: 56, paddingBottom: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 48 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: 'linear-gradient(135deg, var(--orange), var(--gold))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: 18
              }}>M</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: '#fff', lineHeight: 1 }}>MWAJO</div>
                <div style={{ fontSize: 9, color: 'var(--orange-light)', letterSpacing: '0.1em' }}>ELECTRONICS</div>
              </div>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 20, color: 'rgba(255,255,255,0.6)' }}>
              Kenya's trusted source for quality home and kitchen appliances. We bring you premium brands at fair prices, with delivery across the country.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { icon: faFacebook, color: '#1877F2' },
                { icon: faInstagram, color: '#E4405F' },
                { icon: faTwitter, color: '#1DA1F2' },
                { icon: faYoutube, color: '#FF0000' }
              ].map((social, i) => (
                <button key={i} style={{
                  width: 34, height: 34, borderRadius: 6, background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: 15, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.3s ease'
                }}
                  onMouseEnter={e => { e.target.style.background = social.color; e.target.style.borderColor = social.color; e.target.style.transform = 'scale(1.1)'; }}
                  onMouseLeave={e => { e.target.style.background = 'rgba(255,255,255,0.1)'; e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.transform = 'scale(1)'; }}
                >
                  <FontAwesomeIcon icon={social.icon} />
                </button>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 style={{ color: '#fff', fontSize: 14, fontWeight: 700, marginBottom: 16, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Shop</h4>
            {['Fridges & Freezers', 'Cookers', 'Washing & Drying', 'Small Kitchen', 'Cooling & Heating', 'All Deals'].map(label => (
              <a key={label} href="#" style={{ display: 'block', fontSize: 13, padding: '5px 0', color: 'rgba(255,255,255,0.6)', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--orange-light)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.6)'}
              >{label}</a>
            ))}
          </div>

          {/* Support */}
          <div>
            <h4 style={{ color: '#fff', fontSize: 14, fontWeight: 700, marginBottom: 16, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Support</h4>
            {['Track My Order', 'Returns & Exchanges', 'Warranty Policy', 'FAQs', 'Contact Us'].map(label => (
              <a key={label} href="#" style={{ display: 'block', fontSize: 13, padding: '5px 0', color: 'rgba(255,255,255,0.6)', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--orange-light)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.6)'}
              >{label}</a>
            ))}
          </div>

          {/* Contact - Updated with full details */}
          <div>
            <h4 style={{ 
              color: '#fff', 
              fontSize: 14, 
              fontWeight: 700, 
              marginBottom: 16, 
              letterSpacing: '0.06em', 
              textTransform: 'uppercase' 
            }}>Contact Us</h4>
            
            {[
              { icon: '📞', text: '0800 724 724 (Toll Free)' },
              { icon: '📱', text: '+254 712 345 678' },
              { icon: '✉️', text: 'info@mwajoelectronics.co.ke' },
              { 
                icon: '📍', 
                text: 'Mwajo House, Mombasa Road, Nairobi',
                link: 'https://maps.google.com/maps?q=Mwajo+House+Mombasa+Road+Nairobi'
              },
              { 
                icon: '🕐', 
                text: 'Mon–Fri: 08:00–18:00 | Sat: 08:00–14:00' 
              },
              { 
                icon: '🗺️', 
                text: 'View on Google Maps →',
                link: 'https://maps.google.com/maps?q=Mwajo+House+Mombasa+Road+Nairobi',
                isLink: true
              }
            ].map(({ icon, text, link, isLink }) => (
              <div key={text} style={{ 
                display: 'flex', 
                gap: 10, 
                padding: '5px 0', 
                fontSize: 13, 
                color: 'rgba(255,255,255,0.6)',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: 14 }}>{icon}</span>
                {link ? (
                  <a 
                    href={link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ 
                      color: isLink ? '#FF6B2B' : 'rgba(255,255,255,0.6)',
                      textDecoration: 'none',
                      fontWeight: isLink ? 600 : 400,
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={e => e.target.style.color = '#FF8C5A'}
                    onMouseLeave={e => e.target.style.color = isLink ? '#FF6B2B' : 'rgba(255,255,255,0.6)'}
                  >
                    {text}
                  </a>
                ) : (
                  <span>{text}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        <div style={{
          background: 'rgba(255,107,43,0.12)', border: '1px solid rgba(255,107,43,0.25)',
          borderRadius: 12, padding: '24px 28px', marginBottom: 36,
          display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap'
        }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Get exclusive deals by email</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Join 40,000+ subscribers and be the first to know about offers</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 260 }}>
            <input placeholder="Your email address" style={{
              flex: 1, height: 42, padding: '0 14px', borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)',
              color: '#fff', fontSize: 13, outline: 'none'
            }} />
            <button className="btn btn-primary" style={{ flexShrink: 0 }}>Subscribe</button>
          </div>
        </div>

        {/* Bottom */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>© 2025 Mwajo Electronics Ltd. All rights reserved.</p>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
              <a key={l} href="#" style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}