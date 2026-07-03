import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ADMIN_BASE = '/api/admin';

async function adminFetch(path, opts = {}) {
  const token = localStorage.getItem('mwajo_token');
  const res = await fetch(`${ADMIN_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...opts
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function formatKES(n) { return `KES ${Number(n || 0).toLocaleString()}`; }

// ══════════════════════════════════════════════════════════════════════════════
// MAIN ADMIN LAYOUT
// ══════════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const { user, logout } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role !== 'admin') navigate('/');
    if (!user) navigate('/login');
  }, [user]);

  const tabs = [
    { id: 'overview', label: '📊 Overview', },
    { id: 'products', label: '📦 Products', },
    { id: 'orders', label: '🛒 Orders', },
    { id: 'users', label: '👥 Users', },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--off-white)' }}>
      {/* Sidebar */}
      <aside style={{
        width: 230, background: 'var(--navy)', flexShrink: 0,
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, height: '100vh', overflow: 'auto'
      }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: '#fff' }}>MWAJO</div>
          <div style={{ fontSize: 11, color: 'var(--orange)', letterSpacing: '0.1em', marginTop: 2 }}>ADMIN PANEL</div>
        </div>
        <nav style={{ padding: '16px 12px', flex: 1 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '11px 14px', marginBottom: 4,
              borderRadius: 8, border: 'none', cursor: 'pointer',
              background: tab === t.id ? 'var(--orange)' : 'rgba(255,255,255,0.06)',
              color: tab === t.id ? '#fff' : 'rgba(255,255,255,0.75)',
              fontWeight: tab === t.id ? 600 : 400, fontSize: 14,
              textAlign: 'left', transition: 'all 0.2s'
            }}>{t.label}</button>
          ))}
        </nav>
        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 10, padding: '0 4px' }}>
            Signed in as<br /><strong style={{ color: '#fff' }}>{user?.name}</strong>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} style={{
            width: '100%', padding: '9px', borderRadius: 7, border: '1px solid rgba(255,255,255,0.2)',
            background: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: 13
          }}>Sign Out</button>
          <Link to="/" style={{ display: 'block', textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 10 }}>← Back to Store</Link>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '28px 32px', overflow: 'auto' }}>
        {tab === 'overview' && <AdminOverview />}
        {tab === 'products' && <AdminProducts />}
        {tab === 'orders' && <AdminOrders />}
        {tab === 'users' && <AdminUsers />}
      </main>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// OVERVIEW / STATS
// ══════════════════════════════════════════════════════════════════════════════
function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch('/stats')
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox msg={error} />;

  const statCards = [
    { label: 'Total Revenue', value: formatKES(stats.totalRevenue), icon: '💰', color: '#18A558', bg: '#E8F7EF' },
    { label: 'Paid Revenue', value: formatKES(stats.paidRevenue), icon: '✅', color: '#1D3461', bg: '#E8EEFF' },
    { label: 'Total Orders', value: stats.totalOrders, icon: '🛒', color: '#FF6B2B', bg: '#FFF0E8' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: '#F4A621', bg: '#FFF8E8' },
    { label: 'Total Products', value: stats.totalProducts, icon: '📦', color: '#0A1628', bg: '#F1F3F7' },
    { label: 'Out of Stock', value: stats.outOfStock, icon: '⚠️', color: '#E53E3E', bg: '#FFF5F5' },
    { label: 'Registered Users', value: stats.totalUsers, icon: '👥', color: '#6B46C1', bg: '#F5F0FF' },
    { label: 'Sale Products', value: stats.saleProducts, icon: '🔥', color: '#E05621', bg: '#FFF0E8' },
  ];

  return (
    <div>
      <PageHeader title="Dashboard Overview" subtitle={`${new Date().toLocaleDateString('en-KE', { dateStyle: 'full' })}`} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {statCards.map(card => (
          <div key={card.label} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>{card.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: card.color, fontFamily: 'var(--font-display)' }}>{card.value}</div>
              </div>
              <span style={{ fontSize: 28, background: card.bg, padding: 8, borderRadius: 10, display: 'block' }}>{card.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* Recent orders */}
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Recent Orders</h3>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stats.totalOrders} total</span>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p style={{ padding: 20, color: 'var(--text-muted)', fontSize: 14 }}>No orders yet</p>
          ) : (
            stats.recentOrders.map(o => (
              <div key={o.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{o.id}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(o.placedAt).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{formatKES(o.total)}</div>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Category counts */}
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Products by Category</h3>
          </div>
          {stats.categoryCounts.map(c => (
            <div key={c.id} style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 80, height: 6, background: 'var(--gray-100)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, (c.count / stats.totalProducts) * 100 * 3)}%`, height: '100%', background: 'var(--orange)', borderRadius: 3 }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, minWidth: 24, textAlign: 'right' }}>{c.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top products */}
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Top Reviewed Products</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--gray-50)' }}>
              {['Product', 'Category', 'Price', 'Rating', 'Reviews'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.topProducts.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{p.name}</td>
                <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{p.category}</td>
                <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700 }}>{formatKES(p.price)}</td>
                <td style={{ padding: '12px 16px', fontSize: 13 }}>⭐ {p.rating}</td>
                <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{p.reviews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PRODUCTS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { toast } = useApp();

  const CATEGORIES = ['fridges-freezers','cookers','washing-drying','small-kitchen','cooling-heating','small-home','water-appliances','non-electrical'];

  function load() {
    setLoading(true);
    const qs = new URLSearchParams({ limit: 50 });
    if (search) qs.set('search', search);
    if (category) qs.set('category', category);
    adminFetch(`/products?${qs}`)
      .then(d => { setProducts(d.products); setTotal(d.total); })
      .finally(() => setLoading(false));
  }

  useEffect(load, [search, category]);

  async function toggleStock(id) {
    await adminFetch(`/products/${id}/stock`, { method: 'PATCH' });
    load();
    toast('Stock status updated');
  }

  async function deleteProduct(id, name) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await adminFetch(`/products/${id}`, { method: 'DELETE' });
    load();
    toast('Product deleted');
  }

  async function saveProduct(data) {
    if (editing) {
      await adminFetch(`/products/${editing.id}`, { method: 'PUT', body: JSON.stringify(data) });
      toast('Product updated!', 'success');
    } else {
      await adminFetch('/products', { method: 'POST', body: JSON.stringify(data) });
      toast('Product added!', 'success');
    }
    setShowForm(false); setEditing(null); load();
  }

  return (
    <div>
      <PageHeader title="Products" subtitle={`${total} products in catalogue`}
        action={<button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>+ Add Product</button>}
      />

      {showForm && <ProductForm initial={editing} onSave={saveProduct} onCancel={() => { setShowForm(false); setEditing(null); }} />}

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <input placeholder="Search by name or SKU..." value={search} onChange={e => setSearch(e.target.value)}
          className="form-input" style={{ flex: 1 }} />
        <select value={category} onChange={e => setCategory(e.target.value)}
          className="form-input" style={{ width: 200 }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/-/g,' ')}</option>)}
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--navy)' }}>
                {['Product', 'SKU', 'Category', 'Price', 'Status', 'Stock', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? '#fff' : 'var(--gray-50)' }}>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={p.image} alt={p.name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', background: 'var(--gray-50)' }} onError={e => e.target.style.display='none'} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, maxWidth: 220 }} title={p.name}>{p.name.length > 35 ? p.name.slice(0,35)+'…' : p.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>⭐ {p.rating} ({p.reviews} reviews)</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{p.sku}</td>
                  <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>{p.category.replace(/-/g,' ')}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{formatKES(p.price)}</div>
                    {p.originalPrice && <div style={{ fontSize: 11, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatKES(p.originalPrice)}</div>}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {p.isSale && <span className="badge badge-sale" style={{ fontSize: 10 }}>Sale</span>}
                      {p.isNew && <span className="badge badge-new" style={{ fontSize: 10 }}>New</span>}
                      {p.isFeatured && <span className="badge badge-hot" style={{ fontSize: 10 }}>Featured</span>}
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <button onClick={() => toggleStock(p.id)} style={{
                      padding: '4px 10px', borderRadius: 20, border: 'none', cursor: 'pointer',
                      background: p.inStock ? '#E8F7EF' : '#FFF5F5',
                      color: p.inStock ? 'var(--success)' : 'var(--danger)',
                      fontSize: 12, fontWeight: 700
                    }}>{p.inStock ? '✓ In Stock' : '✕ Out'}</button>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => { setEditing(p); setShowForm(true); }}
                        style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)', background: '#fff', fontSize: 12, cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => deleteProduct(p.id, p.name)}
                        style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #FEB2B2', background: '#FFF5F5', color: 'var(--danger)', fontSize: 12, cursor: 'pointer' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProductForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || '', category: initial?.category || '', subcategory: initial?.subcategory || '',
    price: initial?.price || '', originalPrice: initial?.originalPrice || '',
    sku: initial?.sku || '', description: initial?.description || '',
    image: initial?.image || '',
    inStock: initial?.inStock !== false, isSale: initial?.isSale || false,
    isFeatured: initial?.isFeatured || false, isNew: initial?.isNew || false
  });
  const [saving, setSaving] = useState(false);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  }

  return (
    <div style={{ background: '#fff', border: '2px solid var(--orange)', borderRadius: 14, padding: 28, marginBottom: 24 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>{initial ? 'Edit Product' : 'Add New Product'}</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          {[
            { key:'name', label:'Product Name *', type:'text', span:2 },
            { key:'sku', label:'SKU *', type:'text' },
            { key:'category', label:'Category *', type:'text', placeholder:'e.g. small-kitchen' },
            { key:'subcategory', label:'Subcategory', type:'text' },
            { key:'price', label:'Price (KES) *', type:'number' },
            { key:'originalPrice', label:'Original Price (KES)', type:'number' },
            { key:'image', label:'Image URL', type:'url', span:2 },
            { key:'description', label:'Description', type:'text', span:2 }
          ].map(f => (
            <div key={f.key} className="form-group" style={{ gridColumn: f.span ? `1/-1` : 'auto' }}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" style={{ width:'100%' }} type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 20, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { key:'inStock', label:'In Stock' },
            { key:'isSale', label:'On Sale' },
            { key:'isFeatured', label:'Featured' },
            { key:'isNew', label:'New Arrival' }
          ].map(f => (
            <label key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
              <input type="checkbox" checked={form[f.key]} onChange={e => set(f.key, e.target.checked)} />
              {f.label}
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : initial ? 'Save Changes' : 'Add Product'}</button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ORDERS MANAGEMENT
// ══════════════════════════════════════════════════════════════════════════════
function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const { toast } = useApp();

  function load() {
    setLoading(true);
    const qs = filterStatus ? `?status=${filterStatus}` : '';
    adminFetch(`/orders${qs}`).then(d => setOrders(d.orders)).finally(() => setLoading(false));
  }
  useEffect(load, [filterStatus]);

  async function updateStatus(id, status) {
    await adminFetch(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    toast(`Order updated to ${status}`, 'success');
    load();
  }

  const statuses = ['', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled'];

  return (
    <div>
      <PageHeader title="Orders" subtitle={`${orders.length} orders`} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} style={{
            padding: '7px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 13,
            background: filterStatus === s ? 'var(--navy)' : 'var(--white)',
            color: filterStatus === s ? '#fff' : 'var(--text-secondary)',
            border: `1.5px solid ${filterStatus === s ? 'var(--navy)' : 'var(--border)'}`
          }}>{s || 'All'}</button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : orders.length === 0 ? (
        <EmptyState icon="🛒" msg="No orders found" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map(order => (
            <div key={order.id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, fontFamily: 'var(--font-display)' }}>{order.id}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {new Date(order.placedAt).toLocaleString('en-KE')} · {order.paymentMethod?.toUpperCase()} {order.mpesaReceipt ? `· Receipt: ${order.mpesaReceipt}` : ''}
                  </div>
                  {order.address && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>📍 {order.address.name} · {order.address.phone} · {order.address.city}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--navy)' }}>{formatKES(order.total)}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
                    <StatusBadge status={order.status} />
                    {order.paymentStatus === 'paid' && <span style={{ fontSize: 11, fontWeight: 700, background: '#E8F7EF', color: 'var(--success)', padding: '2px 8px', borderRadius: 20 }}>✓ PAID</span>}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                {order.items?.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'var(--gray-50)', borderRadius: 8, padding: '6px 10px', fontSize: 12 }}>
                    <img src={item.image} alt="" style={{ width: 30, height: 30, borderRadius: 6, objectFit: 'cover' }} />
                    <span>{item.name?.slice(0,28)}</span><span style={{ fontWeight: 700 }}>×{item.qty}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>Update status:</span>
                {['processing','dispatched','delivered','cancelled'].map(s => (
                  <button key={s} onClick={() => updateStatus(order.id, s)}
                    disabled={order.status === s}
                    style={{
                      padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)',
                      background: order.status === s ? 'var(--navy)' : '#fff',
                      color: order.status === s ? '#fff' : 'var(--text-primary)',
                      fontSize: 12, cursor: 'pointer', opacity: order.status === s ? 0.7 : 1
                    }}>{s}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════════════════════════
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/users').then(d => setUsers(d.users)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Users" subtitle={`${users.length} registered users`} />
      {loading ? <LoadingSpinner /> : users.length === 0 ? <EmptyState icon="👥" msg="No users yet" /> : (
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--navy)' }}>
                {['Name', 'Email', 'Phone', 'Role', 'Joined'].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', background: i%2===0?'#fff':'var(--gray-50)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: 13 }}>{u.name[0]}</div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{u.phone || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: u.role === 'admin' ? 'var(--navy)' : 'var(--gray-100)', color: u.role === 'admin' ? '#fff' : 'var(--text-secondary)' }}>{u.role}</span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString('en-KE')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Shared Components ─────────────────────────────────────────────────────────
function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--navy)' }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = { confirmed: ['#FFF8E8','#F4A621'], processing: ['#E8F0FF','#1D3461'], dispatched: ['#FFF0E8','#FF6B2B'], delivered: ['#E8F7EF','#18A558'], cancelled: ['#FFF5F5','#E53E3E'] };
  const [bg, color] = colors[status] || ['#F1F3F7','#6B7A99'];
  return <span style={{ background: bg, color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{status}</span>;
}

function LoadingSpinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid var(--gray-100)', borderTopColor: 'var(--orange)', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function EmptyState({ icon, msg }) {
  return <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}><div style={{ fontSize: 48 }}>{icon}</div><p style={{ marginTop: 12 }}>{msg}</p></div>;
}

function ErrorBox({ msg }) {
  return <div style={{ background: '#FFF5F5', border: '1px solid #FEB2B2', borderRadius: 10, padding: '16px 20px', color: 'var(--danger)' }}>⚠️ {msg} — Make sure you&apos;re logged in as an admin.</div>;
}
