import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import ProductCard from '../components/ui/ProductCard';
import Map from '../components/layout/Map';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTruck, faShieldAlt, faUndo, faCreditCard, 
  faCheckCircle, faMapMarkerAlt, faTools, faHeadset,
  faBolt, faClock, faGift, faFire, faSnowflake
} from '@fortawesome/free-solid-svg-icons';

const HERO_SLIDES = [
  {
    tag: 'New Arrivals',
    title: 'Chill Smarter.',
    subtitle: 'Next-Gen Refrigeration',
    desc: 'Side-by-side, no frost, and showcase fridges that keep your household running.',
    cta: 'Shop Fridges',
    href: '/products?category=fridges-freezers',
    bg: 'linear-gradient(135deg, #0A1628 0%, #1D3461 60%, #112240 100%)',
    accent: '#FF6B2B',
    emoji: '❄️'
  },
  {
    tag: 'Best Seller',
    title: 'Cook With Confidence.',
    subtitle: 'Kitchen Made Easy',
    desc: 'From standing gas cookers to air fryer ovens — upgrade your kitchen today.',
    cta: 'Shop Cookers',
    href: '/products?category=cookers',
    bg: 'linear-gradient(135deg, #1a0a00 0%, #3d1500 60%, #2a0e00 100%)',
    accent: '#F4A621',
    emoji: '🔥'
  },
  {
    tag: 'Special Offer',
    title: 'Wash, Dry, Done.',
    subtitle: 'Laundry Sorted',
    desc: 'Front load, top load, and dishwashers — up to 27% off this season.',
    cta: 'Shop Washers',
    href: '/products?category=washing-drying',
    bg: 'linear-gradient(135deg, #001a2e 0%, #003459 60%, #001d36 100%)',
    accent: '#4CC9F0',
    emoji: '🫧'
  }
];

const CATEGORY_CARDS = [
  { label: 'Fridges & Freezers', icon: faSnowflake, href: '/products?category=fridges-freezers', color: '#E8F4FD', textColor: '#0A1628' },
  { label: 'Cookers', icon: faFire, href: '/products?category=cookers', color: '#FFF0E8', textColor: '#0A1628' },
  { label: 'Washing & Drying', icon: faBolt, href: '/products?category=washing-drying', color: '#F0F8FF', textColor: '#0A1628' },
  { label: 'Air Fryers', icon: faFire, href: '/products?category=small-kitchen', color: '#FFF8E8', textColor: '#0A1628' },
  { label: 'Microwaves', icon: faClock, href: '/products?category=small-kitchen&subcategory=microwaves', color: '#F0FFF4', textColor: '#0A1628' },
  { label: 'Fans & ACs', icon: faSnowflake, href: '/products?category=cooling-heating', color: '#F0F8FF', textColor: '#0A1628' },
  { label: 'Coffee Machines', icon: faGift, href: '/products?category=small-kitchen&subcategory=coffee-machines', color: '#3D1500', textColor: '#F4A621' },
  { label: 'Home Appliances', icon: faTools, href: '/products?category=small-home', color: '#F5F0FF', textColor: '#0A1628' }
];

function HeroBanner() {
  const [slide, setSlide] = useState(0);
  const s = HERO_SLIDES[slide];

  useEffect(() => {
    const t = setInterval(() => setSlide(i => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background: s.bg, borderRadius: 20, overflow: 'hidden',
      padding: '60px 48px', minHeight: 360,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'relative', marginBottom: 40, transition: 'background 0.6s ease'
    }}>
      <div style={{ maxWidth: 520, zIndex: 2 }}>
        <span style={{
          display: 'inline-block', padding: '4px 14px', borderRadius: 20,
          background: s.accent, color: '#fff', fontSize: 12, fontWeight: 700,
          letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16
        }}>{s.tag}</span>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 52, color: '#fff', lineHeight: 1.05, marginBottom: 8
        }}>{s.title}</h1>
        <p style={{ fontSize: 20, fontWeight: 500, color: s.accent, marginBottom: 12 }}>{s.subtitle}</p>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', marginBottom: 32, maxWidth: 380 }}>{s.desc}</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to={s.href} className="btn btn-primary" style={{ fontSize: 15, padding: '13px 28px' }}>{s.cta}</Link>
          <Link to="/products?sale=true" className="btn" style={{
            background: 'rgba(255,255,255,0.12)', color: '#fff',
            border: '1.5px solid rgba(255,255,255,0.25)', fontSize: 15, padding: '13px 28px'
          }}>View All Deals</Link>
        </div>
      </div>
      <div style={{
        fontSize: 160, opacity: 0.15, position: 'absolute', right: 40, top: '50%',
        transform: 'translateY(-50%)', userSelect: 'none', lineHeight: 1
      }}>{s.emoji}</div>
      <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8 }}>
        {HERO_SLIDES.map((_, i) => (
          <button key={i} onClick={() => setSlide(i)} style={{
            width: i === slide ? 24 : 8, height: 8, borderRadius: 4,
            background: i === slide ? s.accent : 'rgba(255,255,255,0.3)',
            border: 'none', cursor: 'pointer', transition: 'all 0.3s'
          }} />
        ))}
      </div>
    </div>
  );
}

function TrustBar() {
  const items = [
    { icon: faTruck, title: 'Free Delivery', desc: 'On orders over KES 5,000', color: '#FF6B2B' },
    { icon: faShieldAlt, title: '2-Year Warranty', desc: 'On all major appliances', color: '#18A558' },
    { icon: faUndo, title: '30-Day Returns', desc: 'Hassle-free exchanges', color: '#F4A621' },
    { icon: faCreditCard, title: 'Flexible Payment', desc: 'M-Pesa, card & installments', color: '#4CC9F0' }
  ];
  
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: 16, marginBottom: 56
    }}>
      {items.map(item => (
        <div key={item.title} style={{
          background: '#fff', border: '1px solid var(--border)',
          borderRadius: 12, padding: '18px 20px',
          display: 'flex', alignItems: 'center', gap: 14
        }}>
          <FontAwesomeIcon icon={item.icon} style={{ fontSize: 28, color: item.color }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{item.title}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoryGrid() {
  return (
    <section style={{ marginBottom: 56 }}>
      <div className="section-heading">
        <h2>Shop by <span>Category</span></h2>
        <Link to="/products" className="btn btn-secondary" style={{ fontSize: 13 }}>Browse All →</Link>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
        gap: 12
      }}>
        {CATEGORY_CARDS.map(cat => (
          <Link key={cat.label} to={cat.href} style={{
            background: cat.color,
            borderRadius: 14, padding: '20px 12px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            border: '1px solid transparent',
            transition: 'all 0.2s'
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.borderColor = 'var(--orange)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = 'transparent'; }}
          >
            <FontAwesomeIcon icon={cat.icon} style={{ fontSize: 28, color: cat.textColor === '#F4A621' ? '#F4A621' : 'var(--text-primary)' }} />
            <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center', color: cat.textColor || 'var(--text-primary)', lineHeight: 1.3 }}>{cat.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function DealBanner() {
  return (
    <div style={{
      background: 'linear-gradient(135deg, var(--orange) 0%, var(--gold) 100%)',
      borderRadius: 16, padding: '28px 36px', marginBottom: 56,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Limited Time Offer</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: '#fff' }}>Up to 27% off select appliances</div>
        <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>Fridges, cookers, washers and more — while stocks last</div>
      </div>
      <Link to="/products?sale=true" style={{
        background: 'rgba(255,255,255,0.95)', color: 'var(--orange)',
        fontWeight: 700, fontSize: 15, padding: '13px 28px', borderRadius: 8,
        transition: 'all 0.2s', flexShrink: 0
      }}
        onMouseEnter={e => e.target.style.background = '#fff'}
        onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.95)'}
      >Shop the Sale →</Link>
    </div>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [sale, setSale] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getFeatured(), api.getSale()])
      .then(([f, s]) => { setFeatured(f); setSale(s); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 40 }}>
      <HeroBanner />
      <TrustBar />
      <CategoryGrid />

      {/* Featured */}
      <section style={{ marginBottom: 56 }}>
        <div className="section-heading">
          <h2>Featured <span>Products</span></h2>
          <Link to="/products?featured=true" className="btn btn-secondary" style={{ fontSize: 13 }}>See All →</Link>
        </div>
        {loading ? (
          <div className="products-grid">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid var(--border)' }}>
                <div className="skeleton" style={{ height: 220 }} />
                <div style={{ padding: 16 }}>
                  <div className="skeleton" style={{ height: 14, marginBottom: 8, width: '60%' }} />
                  <div className="skeleton" style={{ height: 14, marginBottom: 12 }} />
                  <div className="skeleton" style={{ height: 20, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="products-grid">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <DealBanner />

      {/* Sale products */}
      <section style={{ marginBottom: 56 }}>
        <div className="section-heading">
          <h2>🔥 Hot <span>Deals</span></h2>
          <Link to="/products?sale=true" className="btn btn-secondary" style={{ fontSize: 13 }}>View All Deals →</Link>
        </div>
        {!loading && (
          <div className="products-grid">
            {sale.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Map Section */}
      <section style={{ marginBottom: 56 }}>
        <div className="section-heading">
          <h2>Find Us <span>📍</span></h2>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Mwajo House, Mombasa Road, Nairobi
          </span>
        </div>
        <Map />
      </section>

      {/* Why Mwajo */}
      <section style={{
        background: 'var(--navy)', borderRadius: 20, padding: '48px 40px', marginBottom: 40
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, color: '#fff', textAlign: 'center', marginBottom: 8 }}>
          Why Choose <span style={{ color: 'var(--orange)' }}>Mwajo</span>?
        </h2>
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.6)', marginBottom: 40, fontSize: 15 }}>
          Trusted by thousands of Kenyan households
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
          {[
            { icon: faCheckCircle, title: 'Genuine Products', desc: 'All appliances are 100% authentic with valid manufacturer warranties.', color: '#18A558' },
            { icon: faMapMarkerAlt, title: 'Kenya-First', desc: 'Built for Kenyan voltage, climate and lifestyle — we understand what you need.', color: '#FF6B2B' },
            { icon: faBolt, title: 'Fast Delivery', desc: 'Nairobi same-day delivery. Countrywide within 2–5 business days.', color: '#F4A621' },
            { icon: faHeadset, title: 'After-Sales Support', desc: 'Dedicated support team and service centres across the country.', color: '#4CC9F0' }
          ].map(item => (
            <div key={item.title} style={{ textAlign: 'center' }}>
              <FontAwesomeIcon icon={item.icon} style={{ fontSize: 36, marginBottom: 12, color: item.color }} />
              <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{item.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}