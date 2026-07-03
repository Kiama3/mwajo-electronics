import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ui/ProductCard';
import { formatKES, Stars } from '../components/ui/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('desc');
  const { addToCart, toggleWishlist, wishlist, toast } = useApp();

  useEffect(() => {
    setLoading(true);
    window.scrollTo(0, 0);
    api.getProduct(id)
      .then(data => {
        const { related: rel, ...prod } = data;
        setProduct(prod);
        setRelated(rel || []);
      })
      .catch(() => toast('Product not found', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="container" style={{ paddingTop: 40 }}>
      <div style={{ display: 'flex', gap: 40 }}>
        <div className="skeleton" style={{ width: 480, height: 480, borderRadius: 16, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ height: 16, width: '40%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 32, marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 32, width: '70%', marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 56, width: '35%' }} />
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="container" style={{ textAlign: 'center', paddingTop: 80 }}>
      <div style={{ fontSize: 64 }}>😔</div>
      <h2 style={{ marginTop: 16 }}>Product not found</h2>
      <Link to="/products" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Back to Products</Link>
    </div>
  );

  const isWished = wishlist.includes(product.id);
  const savePct = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56 }}>
      {/* Breadcrumb */}
      <nav style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 }}>
        <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
        <span>/</span>
        <Link to="/products" style={{ color: 'var(--text-muted)' }}>Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} style={{ color: 'var(--text-muted)' }}>{product.category.replace(/-/g, ' ')}</Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{product.name}</span>
      </nav>

      <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
        {/* Image */}
        <div style={{ flex: '0 0 480px', maxWidth: '100%' }}>
          <div style={{
            background: 'var(--gray-50)', borderRadius: 20, overflow: 'hidden',
            border: '1px solid var(--border)', aspectRatio: '1/1', position: 'relative'
          }}>
            <img src={product.image} alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80'; }} />
            <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {product.isSale && savePct && <span className="badge badge-sale">-{savePct}%</span>}
              {product.isNew && <span className="badge badge-new">New</span>}
            </div>
          </div>
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 280 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            {product.category.replace(/-/g, ' ')} · SKU: {product.sku}
          </p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--navy)', lineHeight: 1.2, marginBottom: 14 }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Stars rating={product.rating} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>{product.rating}</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>({product.reviews} reviews)</span>
          </div>

          {/* Price */}
          <div style={{
            background: 'var(--gray-50)', borderRadius: 12, padding: '16px 20px',
            marginBottom: 24, border: '1px solid var(--border)'
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 800, color: 'var(--navy)' }}>{formatKES(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span style={{ fontSize: 18, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatKES(product.originalPrice)}</span>
                  {savePct && <span className="badge badge-sale" style={{ fontSize: 13 }}>Save {savePct}%</span>}
                </>
              )}
            </div>
            {product.originalPrice && (
              <p style={{ fontSize: 13, color: 'var(--success)', marginTop: 4, fontWeight: 600 }}>
                You save: {formatKES(product.originalPrice - product.price)}
              </p>
            )}
          </div>

          {/* Stock status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%',
              background: product.inStock ? 'var(--success)' : 'var(--danger)'
            }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: product.inStock ? 'var(--success)' : 'var(--danger)' }}>
              {product.inStock ? 'In Stock — Ready to ship' : 'Out of Stock'}
            </span>
          </div>

          {/* Qty + actions */}
          {product.inStock && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 0,
                border: '1.5px solid var(--border)', borderRadius: 8, overflow: 'hidden'
              }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: 38, height: 46, fontSize: 20, color: 'var(--text-primary)', background: 'var(--gray-50)', border: 'none', cursor: 'pointer' }}>−</button>
                <span style={{ width: 48, textAlign: 'center', fontSize: 15, fontWeight: 700 }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} style={{ width: 38, height: 46, fontSize: 20, color: 'var(--text-primary)', background: 'var(--gray-50)', border: 'none', cursor: 'pointer' }}>+</button>
              </div>
              <button className="btn btn-primary" style={{ flex: 1, minWidth: 180, fontSize: 15, padding: '13px 24px' }}
                onClick={() => addToCart(product, qty)}>
                🛒 Add to Cart
              </button>
              <button className={`btn-icon ${isWished ? 'active' : ''}`} style={{ width: 46, height: 46, fontSize: 20 }}
                onClick={() => toggleWishlist(product.id)} aria-label="Add to wishlist">
                {isWished ? '♥' : '♡'}
              </button>
            </div>
          )}

          <Link to="/cart" className="btn btn-secondary" style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            🛒 View Cart & Checkout
          </Link>

          {/* Delivery info */}
          <div style={{ background: 'var(--orange-pale)', borderRadius: 10, padding: '14px 18px', border: '1px solid rgba(255,107,43,0.2)' }}>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', gap: 8 }}><span>🚚</span><span><strong>Free delivery</strong> on this item — Nairobi (1–2 days), Countrywide (2–5 days)</span></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ marginTop: 48 }}>
        <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: 28 }}>
          {['desc', 'specs'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '12px 24px', fontSize: 14, fontWeight: 600, border: 'none', background: 'none', cursor: 'pointer',
              borderBottom: `2px solid ${tab === t ? 'var(--orange)' : 'transparent'}`,
              color: tab === t ? 'var(--orange)' : 'var(--text-muted)',
              marginBottom: -2, transition: 'all 0.2s'
            }}>{t === 'desc' ? 'Description' : 'Specifications'}</button>
          ))}
        </div>

        {tab === 'desc' && (
          <div style={{ maxWidth: 700 }}>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text-secondary)' }}>{product.description}</p>
          </div>
        )}

        {tab === 'specs' && product.specs && (
          <div style={{ maxWidth: 600 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {Object.entries(product.specs).map(([key, val], i) => (
                  <tr key={key} style={{ background: i % 2 === 0 ? 'var(--gray-50)' : '#fff' }}>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', width: '40%', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: 'var(--text-primary)' }}>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section style={{ marginTop: 64 }}>
          <div className="section-heading">
            <h2>Related <span>Products</span></h2>
          </div>
          <div className="products-grid">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
