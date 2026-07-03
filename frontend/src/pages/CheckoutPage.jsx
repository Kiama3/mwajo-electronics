import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatKES } from '../components/ui/ProductCard';
import { api } from '../utils/api';

export default function CheckoutPage() {
  const { cart, cartTotal, user, clearCart, toast } = useApp();
  const navigate = useNavigate();
  const delivery = cartTotal >= 5000 ? 0 : 350;
  const total = cartTotal + delivery;

  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
    address: '', city: 'Nairobi', county: 'Nairobi', notes: '',
    payment: 'mpesa', mpesaPhone: user?.phone || ''
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  if (cart.length === 0) return (
    <main className="container" style={{ paddingTop: 40, textAlign: 'center' }}>
      <h2>Nothing to checkout</h2>
      <Link to="/products" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Shop Now</Link>
    </main>
  );

  function set(key, val) { setForm(f => ({ ...f, [key]: val })); }

  async function placeOrder() {
    if (!user) { toast('Please sign in to complete your order', 'error'); navigate('/login'); return; }
    setLoading(true);
    try {
      // 1. Create the order
      const order = await api.placeOrder({
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, image: i.image })),
        total,
        address: { name: form.name, phone: form.phone, address: form.address, city: form.city, county: form.county },
        paymentMethod: form.payment
      });

      // 2. If M-Pesa, trigger STK push
      if (form.payment === 'mpesa') {
        try {
          const mpesaRes = await fetch('/api/mpesa/stk-push', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('mwajo_token')}` },
            body: JSON.stringify({ phone: form.mpesaPhone, amount: total, orderId: order.id })
          });
          const mpesaData = await mpesaRes.json();
          if (mpesaRes.ok) {
            toast(`📱 ${mpesaData.customerMessage}`, 'success');
          } else {
            // STK push failed but order is saved — notify user to pay manually
            toast(`Order saved! M-Pesa push failed: ${mpesaData.error}. Use Paybill to pay.`, 'error');
          }
        } catch {
          toast('Order saved! M-Pesa push failed — you can pay via Paybill.', 'error');
        }
      }

      clearCart();
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = { className: 'form-input', style: { width: '100%' } };

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--navy)', marginBottom: 28 }}>Checkout</h1>

      {/* Progress */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 36, background: '#fff', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
        {['Delivery Details', 'Payment', 'Review'].map((s, i) => {
          const n = i + 1;
          const active = step === n, done = step > n;
          return (
            <div key={s} style={{
              flex: 1, padding: '14px 20px', textAlign: 'center', fontSize: 13, fontWeight: 600,
              background: active ? 'var(--orange)' : done ? 'var(--orange-pale)' : '#fff',
              color: active ? '#fff' : done ? 'var(--orange)' : 'var(--text-muted)',
              borderRight: i < 2 ? '1px solid var(--border)' : 'none',
              cursor: done ? 'pointer' : 'default',
              transition: 'all 0.2s'
            }} onClick={() => done && setStep(n)}>
              <span style={{ marginRight: 8 }}>{done ? '✓' : n}</span>{s}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
        {/* Form */}
        <div style={{ flex: 1, minWidth: 300 }}>
          {step === 1 && (
            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 24, color: 'var(--navy)' }}>Delivery Details</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Jane Kamau" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="07XX XXX XXX" />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Email Address</label>
                  <input className="form-input" style={{ width: '100%' }} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@example.com" />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Delivery Address *</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.address} onChange={e => set('address', e.target.value)} placeholder="Street address, apartment, building..." />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.city} onChange={e => set('city', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">County</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.county} onChange={e => set('county', e.target.value)} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Delivery Notes (optional)</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="e.g. Leave at gate, call on arrival..." />
                </div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: 24, fontSize: 15, padding: 14 }}
                onClick={() => { if (!form.name || !form.phone || !form.address) { toast('Please fill in all required fields', 'error'); return; } setStep(2); }}>
                Continue to Payment →
              </button>
            </div>
          )}

          {step === 2 && (
            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 24, color: 'var(--navy)' }}>Payment Method</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {[
                  { value: 'mpesa', label: 'M-Pesa', icon: '📱', desc: 'Pay via M-Pesa STK push to your phone' },
                  { value: 'card', label: 'Debit / Credit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
                  { value: 'cash', label: 'Pay on Delivery', icon: '💵', desc: 'Cash on delivery (extra KES 100 fee)' }
                ].map(opt => (
                  <label key={opt.value} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '16px 18px', borderRadius: 10, cursor: 'pointer',
                    border: `2px solid ${form.payment === opt.value ? 'var(--orange)' : 'var(--border)'}`,
                    background: form.payment === opt.value ? 'var(--orange-pale)' : '#fff',
                    transition: 'all 0.2s'
                  }}>
                    <input type="radio" name="payment" value={opt.value} checked={form.payment === opt.value} onChange={e => set('payment', e.target.value)} style={{ display: 'none' }} />
                    <span style={{ fontSize: 28 }}>{opt.icon}</span>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{opt.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{opt.desc}</div>
                    </div>
                    {form.payment === opt.value && <span style={{ marginLeft: 'auto', color: 'var(--orange)', fontSize: 20 }}>✓</span>}
                  </label>
                ))}
              </div>

              {form.payment === 'mpesa' && (
                <div className="form-group" style={{ marginBottom: 24 }}>
                  <label className="form-label">M-Pesa Phone Number</label>
                  <input className="form-input" style={{ width: '100%' }} value={form.mpesaPhone} onChange={e => set('mpesaPhone', e.target.value)} placeholder="07XX XXX XXX" />
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>You will receive an STK push request on this number</p>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-secondary" style={{ flex: 1, fontSize: 14, padding: 13 }} onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 2, fontSize: 15, padding: 14 }} onClick={() => setStep(3)}>Review Order →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20, color: 'var(--navy)' }}>Review Your Order</h2>
              <div style={{ marginBottom: 20 }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                    <img src={item.image} alt={item.name} style={{ width: 54, height: 54, objectFit: 'cover', borderRadius: 8, background: 'var(--gray-50)' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Qty: {item.qty}</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{formatKES(item.price * item.qty)}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: 'var(--gray-50)', borderRadius: 8, padding: 14, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
                <strong>Delivering to:</strong> {form.name}, {form.address}, {form.city}, {form.county}<br />
                <strong>Phone:</strong> {form.phone} &nbsp; <strong>Payment:</strong> {form.payment === 'mpesa' ? 'M-Pesa' : form.payment === 'card' ? 'Card' : 'Cash on Delivery'}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-secondary" style={{ flex: 1, padding: 13, fontSize: 14 }} onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 2, padding: 14, fontSize: 15 }} onClick={placeOrder} disabled={loading}>
                  {loading ? 'Placing order...' : `✓ Place Order — ${formatKES(total)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <div style={{ width: 300, flexShrink: 0 }}>
          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--navy)' }}>Order Summary</h3>
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{item.name.slice(0, 26)}{item.name.length > 26 ? '...' : ''} ×{item.qty}</span>
                <span style={{ fontWeight: 600 }}>{formatKES(item.price * item.qty)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--border)', marginTop: 12, paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span><span>{formatKES(cartTotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>Delivery</span>
                <span style={{ color: delivery === 0 ? 'var(--success)' : 'inherit' }}>{delivery === 0 ? 'FREE' : formatKES(delivery)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800, color: 'var(--navy)' }}>
                <span>Total</span><span style={{ fontFamily: 'var(--font-display)' }}>{formatKES(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
