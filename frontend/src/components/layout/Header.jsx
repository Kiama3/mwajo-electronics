import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faUser, faHeart, faShoppingCart, faBars, faTimes } from '@fortawesome/free-solid-svg-icons';

const NAV_CATEGORIES = [
  {
    label: 'Fridges & Freezers', href: '/products?category=fridges-freezers',
    sub: [
      { label: 'Double Door Fridges', href: '/products?category=fridges-freezers&subcategory=fridges' },
      { label: 'Side-by-Side Fridges', href: '/products?category=fridges-freezers&subcategory=fridges' },
      { label: 'Chest Freezers', href: '/products?category=fridges-freezers&subcategory=freezers' },
      { label: 'Upright Freezers', href: '/products?category=fridges-freezers&subcategory=freezers' }
    ]
  },
  {
    label: 'Cookers', href: '/products?category=cookers',
    sub: [
      { label: 'Standing Cookers', href: '/products?category=cookers&subcategory=standing-cookers' },
      { label: 'Table Top Cookers', href: '/products?category=cookers&subcategory=table-top-cookers' },
      { label: 'Air Fryer Ovens', href: '/products?category=cookers' },
      { label: 'Induction Cookers', href: '/products?category=cookers' }
    ]
  },
  {
    label: 'Washing & Drying', href: '/products?category=washing-drying',
    sub: [
      { label: 'Front Load Washers', href: '/products?category=washing-drying&subcategory=front-load' },
      { label: 'Top Load Washers', href: '/products?category=washing-drying&subcategory=top-load' },
      { label: 'Dishwashers', href: '/products?category=washing-drying&subcategory=dishwashers' }
    ]
  },
  {
    label: 'Small Kitchen', href: '/products?category=small-kitchen',
    sub: [
      { label: 'Air Fryers', href: '/products?category=small-kitchen' },
      { label: 'Microwaves', href: '/products?category=small-kitchen&subcategory=microwaves' },
      { label: 'Blenders & Mixers', href: '/products?category=small-kitchen&subcategory=blenders-mixers' },
      { label: 'Kettles', href: '/products?category=small-kitchen&subcategory=kettles' },
      { label: 'Coffee Machines', href: '/products?category=small-kitchen&subcategory=coffee-machines' }
    ]
  },
  {
    label: 'Cooling & Heating', href: '/products?category=cooling-heating',
    sub: [
      { label: 'Air Conditioners', href: '/products?category=cooling-heating&subcategory=air-conditioners' },
      { label: 'Stand & Wall Fans', href: '/products?category=cooling-heating&subcategory=fans' },
      { label: 'Heaters', href: '/products?category=cooling-heating&subcategory=heaters' }
    ]
  },
  {
    label: 'Home Appliances', href: '/products?category=small-home',
    sub: [
      { label: 'Vacuum Cleaners', href: '/products?category=small-home&subcategory=vacuum-cleaners' },
      { label: 'Steam & Dry Irons', href: '/products?category=small-home&subcategory=garment-care' },
      { label: 'Garment Steamers', href: '/products?category=small-home' },
      { label: 'Weighing Scales', href: '/products?category=small-home&subcategory=weighing-scales' }
    ]
  }
];

export default function Header() {
  const { cartCount, user, logout } = useApp();
  const [searchQ, setSearchQ] = useState('');
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const headerRef = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null); setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQ.trim()) { navigate(`/products?search=${encodeURIComponent(searchQ.trim())}`); setSearchQ(''); }
  }

  return (
    <header ref={headerRef} style={{ position: 'sticky', top: 0, zIndex: 1000 }}>
      {/* Top bar - Updated with location */}
      <div style={{ background: 'var(--navy)', color: '#fff', fontSize: 12, padding: '6px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span>
            📞 Toll Free: <strong>0800 724 724</strong> &nbsp;|&nbsp; 
            📍 <strong>Mwajo House, Mombasa Road, Nairobi</strong>
          </span>
          <span>🚚 Free delivery on orders over <strong>KES 5,000</strong></span>
        </div>
      </div>

      {/* Main header */}
      <div style={{ background: 'var(--navy-mid)', padding: '14px 0', boxShadow: '0 2px 12px rgba(0,0,0,0.25)' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {/* Logo - Modern Design */}
          <Link to="/" style={{ flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Icon - Lightning bolt in gradient circle */}
              <div style={{
                width: 45,
                height: 45,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #FF6B2B, #F4A621)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                boxShadow: '0 4px 12px rgba(255,107,43,0.3)'
              }}>
                ⚡
              </div>
              <div>
                <div style={{ 
                  fontFamily: 'var(--font-display)', 
                  fontWeight: 800, 
                  fontSize: 20, 
                  color: '#fff',
                  lineHeight: 1,
                  letterSpacing: '-0.5px'
                }}>
                  MWAJO
                </div>
                <div style={{ 
                  fontSize: 9, 
                  color: '#FF8C5A', 
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  fontWeight: 600
                }}>
                  Electronics
                </div>
              </div>
            </div>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 540 }}>
            <div style={{ display: 'flex', background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
              <input
                value={searchQ} onChange={e => setSearchQ(e.target.value)}
                placeholder="Search appliances, brands, models..."
                style={{ flex: 1, height: 42, padding: '0 16px', border: 'none', outline: 'none', fontSize: 14 }}
              />
              <button type="submit" style={{
                background: 'var(--orange)', color: '#fff', width: 48,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: 'none', cursor: 'pointer', fontSize: 18, transition: 'background 0.2s'
              }}
                onMouseEnter={e => e.target.style.background = 'var(--orange-light)'}
                onMouseLeave={e => e.target.style.background = 'var(--orange)'}
              >
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 'auto', flexShrink: 0 }}>
            {/* Wishlist */}
            {user && (
              <Link to="/wishlist" style={{ color: '#fff', textAlign: 'center', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <FontAwesomeIcon icon={faHeart} style={{ fontSize: 22 }} />
                <span style={{ fontSize: 11, color: 'var(--gray-300)' }}>Wishlist</span>
              </Link>
            )}

            {/* Auth */}
            <div style={{ position: 'relative' }}>
              {user ? (
                <>
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} style={{
                    color: '#fff', background: 'none', border: 'none', cursor: 'pointer',
                    textAlign: 'center', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2
                  }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%', background: 'var(--orange)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 14
                    }}>{user.name[0].toUpperCase()}</div>
                    <span style={{ fontSize: 11, color: 'var(--gray-300)' }}>{user.name.split(' ')[0]}</span>
                  </button>
                  {userMenuOpen && (
                    <div style={{
                      position: 'absolute', top: '100%', right: 0, marginTop: 8,
                      background: '#fff', borderRadius: 10, boxShadow: 'var(--shadow-lg)',
                      minWidth: 180, overflow: 'hidden', zIndex: 100
                    }}>
                      {[
                        { label: 'My Profile', href: '/profile' },
                        { label: 'My Orders', href: '/orders' },
                        { label: 'Wishlist', href: '/wishlist' }
                      ].map(item => (
                        <Link key={item.href} to={item.href}
                          onClick={() => setUserMenuOpen(false)}
                          style={{ display: 'block', padding: '11px 18px', fontSize: 14, color: 'var(--text-primary)', borderBottom: '1px solid var(--border)' }}
                          onMouseEnter={e => e.target.style.background = 'var(--orange-pale)'}
                          onMouseLeave={e => e.target.style.background = '#fff'}
                        >{item.label}</Link>
                      ))}
                      <button onClick={() => { logout(); setUserMenuOpen(false); }}
                        style={{ display: 'block', width: '100%', padding: '11px 18px', fontSize: 14, color: 'var(--danger)', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
                        onMouseEnter={e => e.target.style.background = '#FFF5F5'}
                        onMouseLeave={e => e.target.style.background = 'none'}
                      >Sign Out</button>
                    </div>
                  )}
                </>
              ) : (
                <Link to="/login" style={{ color: '#fff', textAlign: 'center', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  <FontAwesomeIcon icon={faUser} style={{ fontSize: 22 }} />
                  <span style={{ fontSize: 11, color: 'var(--gray-300)' }}>Sign In</span>
                </Link>
              )}
            </div>

            {/* Cart */}
            <Link to="/cart" style={{ position: 'relative', color: '#fff', textAlign: 'center', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <FontAwesomeIcon icon={faShoppingCart} style={{ fontSize: 22 }} />
              <span style={{ fontSize: 11, color: 'var(--gray-300)' }}>Cart</span>
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -8,
                  background: 'var(--orange)', color: '#fff',
                  width: 18, height: 18, borderRadius: '50%',
                  fontSize: 11, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>{cartCount}</span>
              )}
            </Link>

            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              style={{ display: 'none', color: '#fff', fontSize: 24, background: 'none', border: 'none', cursor: 'pointer' }}
              className="mobile-menu-toggle">
              <FontAwesomeIcon icon={mobileOpen ? faTimes : faBars} />
            </button>
          </div>
        </div>
      </div>

      {/* Nav bar */}
      <nav style={{ background: 'var(--navy)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="container">
          <ul style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <li>
              <Link to="/products?sale=true" style={{
                display: 'block', padding: '12px 16px',
                fontSize: 13, fontWeight: 700, color: 'var(--gold)',
                letterSpacing: '0.02em', whiteSpace: 'nowrap'
              }}>🔥 DEALS</Link>
            </li>
            {NAV_CATEGORIES.map((cat) => (
              <li key={cat.label} style={{ position: 'relative' }}
                onMouseEnter={() => setOpenMenu(cat.label)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <Link to={cat.href} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '12px 14px', fontSize: 13, fontWeight: 500,
                  color: openMenu === cat.label ? 'var(--orange-light)' : 'rgba(255,255,255,0.87)',
                  whiteSpace: 'nowrap', transition: 'color 0.2s'
                }}>
                  {cat.label} <span style={{ fontSize: 10, opacity: 0.7 }}>▾</span>
                </Link>
                {openMenu === cat.label && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0,
                    background: '#fff', borderRadius: '0 0 12px 12px',
                    boxShadow: 'var(--shadow-lg)', minWidth: 210,
                    padding: '8px 0', zIndex: 200,
                    borderTop: '3px solid var(--orange)'
                  }}>
                    {cat.sub.map(s => (
                      <Link key={s.label} to={s.href}
                        onClick={() => setOpenMenu(null)}
                        style={{ display: 'block', padding: '9px 20px', fontSize: 13, color: 'var(--text-primary)', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.target.style.background = 'var(--orange-pale)'; e.target.style.color = 'var(--orange)'; e.target.style.paddingLeft = '26px'; }}
                        onMouseLeave={e => { e.target.style.background = '#fff'; e.target.style.color = 'var(--text-primary)'; e.target.style.paddingLeft = '20px'; }}
                      >{s.label}</Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
            <li style={{ marginLeft: 'auto' }}>
              <Link to="/products" style={{ display: 'block', padding: '12px 16px', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                All Products →
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}