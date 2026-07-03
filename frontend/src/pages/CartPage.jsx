import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatKES } from '../components/ui/ProductCard';

export default function CartPage() {
  const { cart, updateQty, removeFromCart, cartTotal } = useApp();
  const delivery = cartTotal >= 5000 ? 0 : 350;
  const total = cartTotal + delivery;

  if (cart.length === 0) return (
    <main className="container fade-up" style={{ paddingTop: 40, paddingBottom: 80, textAlign: 'center' }}>
      <div style={{ fontSize: 80 }}>🛒</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginTop: 20, marginBottom: 8 }}>Your cart is empty</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>Find something you love and add it here</p>
      <Link to="/products" className="btn btn-primary" style={{ fontSize: 15, padding: '13px 32px' }}>Browse Products</Link>
    </main>
  );

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--navy)', marginBottom: 28 }}>
        Your Cart <span style={{ fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--text-muted)', fontWeight: 400 }}>({cart.length} item{cart.length !== 1 ? 's' : ''})</span>
      </h1>

      <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
        {/* Items */}
        <div style={{ flex: 1, minWidth: 300 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {cart.map(item => (
              <div key={item.id} style={{
                background: '#fff', border: '1px solid var(--border)',
                borderRadius: 14, padding: '16px 20px',
                display: 'flex', gap: 16, alignItems: 'center'
              }}>
                <Link to={`/products/${item.id}`} style={{ flexShrink: 0 }}>
                  <div style={{ width: 90, height: 90, borderRadius: 10, overflow: 'hidden', background: 'var(--gray-50)' }}>
                    <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=80'; }} />
                  </div>
                </Link>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link to={`/products/${item.id}`}>
                    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, lineHeight: 1.4 }}>{item.name}</h3>
                  </Link>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>{item.sku}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center',
                      border: '1.5px solid var(--border)', borderRadius: 7, overflow: 'hidden'
                    }}>
                      <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ width: 30, height: 30, fontSize: 16, background: 'var(--gray-50)', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>−</button>
                      <span style={{ width: 36, textAlign: 'center', fontSize: 14, fontWeight: 600 }}>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ width: 30, height: 30, fontSize: 16, background: 'var(--gray-50)', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} style={{ fontSize: 12, color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer' }}>Remove</button>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: 'var(--navy)' }}>{formatKES(item.price * item.qty)}</div>
                  {item.qty > 1 && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatKES(item.price)} each</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div style={{ width: 320, flexShrink: 0 }}>
          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', position: 'sticky', top: 120 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--navy)' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>Order Summary</h3>
            </div>
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                <Row label="Subtotal" value={formatKES(cartTotal)} />
                <Row label="Delivery" value={delivery === 0 ? 'FREE' : formatKES(delivery)} highlight={delivery === 0} />
                {delivery > 0 && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: -8 }}>Add {formatKES(5000 - cartTotal)} more for free delivery</p>}
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, marginBottom: 20 }}>
                <Row label="Total" value={formatKES(total)} big />
              </div>
              <Link to="/checkout" className="btn btn-primary" style={{ display: 'flex', justifyContent: 'center', width: '100%', fontSize: 15, padding: '14px' }}>
                Proceed to Checkout →
              </Link>
              <Link to="/products" className="btn btn-secondary" style={{ display: 'flex', justifyContent: 'center', width: '100%', fontSize: 13, marginTop: 10, padding: '10px' }}>
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Row({ label, value, big, highlight }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: big ? 16 : 14, fontWeight: big ? 700 : 400, color: big ? 'var(--navy)' : 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: big ? 18 : 14, fontWeight: big ? 800 : 600, color: highlight ? 'var(--success)' : big ? 'var(--navy)' : 'var(--text-primary)', fontFamily: big ? 'var(--font-display)' : 'inherit' }}>{value}</span>
    </div>
  );
}
