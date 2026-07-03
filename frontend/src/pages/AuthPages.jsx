import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatKES } from '../components/ui/ProductCard';
import ProductCard from '../components/ui/ProductCard';
import { api } from '../utils/api';

// ========================
// LOGIN PAGE
// ========================
export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useApp();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container fade-up" style={{ paddingTop: 48, paddingBottom: 80, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: 'var(--navy)' }}>Sign In</div>
          <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>Welcome back to Mwajo Electronics</p>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" style={{ width: '100%' }} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" style={{ width: '100%' }} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            
            {/* ── FORGOT PASSWORD LINK ── */}
            <div style={{ textAlign: 'right', marginTop: '-8px' }}>
              <Link 
                to="/forgot-password" 
                style={{ 
                  fontSize: 13, 
                  color: 'var(--orange)', 
                  textDecoration: 'none',
                  fontWeight: 500
                }}
              >
                Forgot Password?
              </Link>
            </div>
            
            {error && <p className="form-error" style={{ background: '#FFF5F5', padding: '10px 14px', borderRadius: 6, border: '1px solid #FEB2B2' }}>{error}</p>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', fontSize: 15, padding: 14 }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-muted)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--orange)', fontWeight: 600 }}>Create one</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
 

// ========================
// REGISTER PAGE
// ========================
export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useApp();
  const navigate = useNavigate();

  function set(key, val) { setForm(f => ({ ...f, [key]: val })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container fade-up" style={{ paddingTop: 48, paddingBottom: 80, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: 'var(--navy)' }}>Create Account</div>
          <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>Join thousands of happy Mwajo customers</p>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {[
              { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Jane Kamau' },
              { key: 'email', label: 'Email Address', type: 'email', placeholder: 'jane@example.com' },
              { key: 'phone', label: 'Phone Number', type: 'tel', placeholder: '07XX XXX XXX' },
              { key: 'password', label: 'Password', type: 'password', placeholder: 'At least 6 characters' },
              { key: 'confirm', label: 'Confirm Password', type: 'password', placeholder: 'Repeat your password' }
            ].map(f => (
              <div key={f.key} className="form-group">
                <label className="form-label">{f.label}</label>
                <input className="form-input" style={{ width: '100%' }} type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} required={f.key !== 'phone'} />
              </div>
            ))}
            {error && <p className="form-error" style={{ background: '#FFF5F5', padding: '10px 14px', borderRadius: 6, border: '1px solid #FEB2B2' }}>{error}</p>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', fontSize: 15, padding: 14, marginTop: 4 }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--orange)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

// ========================
// ORDER SUCCESS PAGE
// ========================
export function OrderSuccessPage() {
  const navigate = useNavigate();
  const orderId = window.location.pathname.split('/').pop();

  return (
    <main className="container fade-up" style={{ paddingTop: 80, paddingBottom: 80, textAlign: 'center', maxWidth: 560 }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>🎉</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 800, color: 'var(--navy)', marginBottom: 12 }}>Order Confirmed!</div>
      <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 8 }}>Thank you for your purchase. Your order has been received.</p>
      <div style={{
        background: 'var(--orange-pale)', border: '1px solid rgba(255,107,43,0.2)',
        borderRadius: 10, padding: '14px 24px', display: 'inline-block', marginBottom: 32
      }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Order ID: </span>
        <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>{orderId}</span>
      </div>
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 24, marginBottom: 32, textAlign: 'left' }}>
        {[
          { icon: '📦', text: 'You will receive an SMS confirmation shortly' },
          { icon: '🚚', text: 'Expected delivery: 1–5 business days' },
          { icon: '📞', text: 'Track your order via 0800 724 724' }
        ].map(({ icon, text }) => (
          <div key={text} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 24 }}>{icon}</span>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{text}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button onClick={() => navigate('/orders')} className="btn btn-secondary">View My Orders</button>
        <button onClick={() => navigate('/')} className="btn btn-primary">Continue Shopping</button>
      </div>
    </main>
  );
}

// ========================
// ORDERS PAGE
// ========================
export function OrdersPage() {
  const [orders, setOrders] = useState(null);
  const { user } = useApp();
  const navigate = useNavigate();

  useState(() => {
    if (!user) { navigate('/login'); return; }
    api.getOrders().then(setOrders).catch(() => setOrders([]));
  }, []);

  if (!orders) return <div className="container" style={{ paddingTop: 40, textAlign: 'center' }}>Loading orders...</div>;

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--navy)', marginBottom: 28 }}>My Orders</h1>
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ fontSize: 60 }}>📦</div>
          <h3 style={{ marginTop: 16, marginBottom: 8 }}>No orders yet</h3>
          <Link to="/products" className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 16 }}>Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div key={order.id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>{order.id}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>Placed: {new Date(order.placedAt).toLocaleDateString('en-KE', { dateStyle: 'medium' })}</div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{
                    padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                    background: order.status === 'confirmed' ? '#E8F7EF' : '#FFF0E8',
                    color: order.status === 'confirmed' ? 'var(--success)' : 'var(--orange)'
                  }}>{order.status === 'confirmed' ? '✓ Confirmed' : order.status}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: 'var(--navy)' }}>{formatKES(order.total)}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {order.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'var(--gray-50)', borderRadius: 8, padding: '8px 12px', fontSize: 13 }}>
                    <img src={item.image} alt={item.name} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 6 }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{item.name.slice(0, 28)}{item.name.length > 28 ? '…' : ''}</span>
                    <span style={{ fontWeight: 700 }}>×{item.qty}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

// ========================
// WISHLIST PAGE
// ========================
export function WishlistPage() {
  const [items, setItems] = useState(null);
  const { user } = useApp();
  const navigate = useNavigate();

  useState(() => {
    if (!user) { navigate('/login'); return; }
    api.getWishlist().then(setItems).catch(() => setItems([]));
  }, []);

  if (!items) return <div className="container" style={{ paddingTop: 40, textAlign: 'center' }}>Loading wishlist...</div>;

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--navy)', marginBottom: 28 }}>
        My Wishlist <span style={{ fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--text-muted)', fontWeight: 400 }}>({items.length} items)</span>
      </h1>
      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ fontSize: 60 }}>♡</div>
          <h3 style={{ marginTop: 16, marginBottom: 8 }}>Your wishlist is empty</h3>
          <Link to="/products" className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 16 }}>Browse Products</Link>
        </div>
      ) : (
        <div className="products-grid">
          {items.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  );
}

// ========================
// PROFILE PAGE
// ========================
export function ProfilePage() {
  const { user, logout, toast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' });
  const [loading, setLoading] = useState(false);

  if (!user) { navigate('/login'); return null; }

  async function save(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateProfile(form);
      toast('Profile updated!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56, maxWidth: 700 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--navy)', marginBottom: 28 }}>My Profile</h1>

      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--orange), var(--gold))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: '#fff'
          }}>{user.name[0].toUpperCase()}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--navy)' }}>{user.name}</div>
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{user.email}</div>
          </div>
        </div>

        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[
            { key: 'name', label: 'Full Name', type: 'text' },
            { key: 'phone', label: 'Phone Number', type: 'tel' },
            { key: 'address', label: 'Default Delivery Address', type: 'text' }
          ].map(f => (
            <div key={f.key} className="form-group">
              <label className="form-label">{f.label}</label>
              <input className="form-input" style={{ width: '100%' }} type={f.type} value={form[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} />
            </div>
          ))}
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
            <button type="button" onClick={() => { logout(); navigate('/'); }} className="btn btn-secondary" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>Sign Out</button>
          </div>
        </form>
      </div>
    </main>
  );
}
