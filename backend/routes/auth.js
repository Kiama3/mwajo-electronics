import express from 'express';
import { createUser, verifyUser, getUserById, createOrder, getUserOrders, toggleWishlist, getUserWishlist, updateUserProfile } from '../models/users.js';
import { signToken, authMiddleware } from '../middleware/auth.js';
import { products } from '../data/products.js';
import { sendOrderConfirmationEmail } from '../services/email.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    const user = await createUser({ name, email, phone, password });
    const token = signToken({ id: user.id, email: user.email });
    res.status(201).json({ user, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await verifyUser(email, password);
    const token = signToken({ id: user.id, email: user.email });
    res.json({ user, token });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  const user = getUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// PUT /api/auth/profile
router.put('/profile', authMiddleware, (req, res) => {
  try {
    const updated = updateUserProfile(req.user.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/auth/orders
router.post('/orders', authMiddleware, async (req, res) => {
  try {
    const { items, total, address, paymentMethod } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'No items in order' });
    
    const order = createOrder({ 
      userId: req.user.id, 
      items, 
      total, 
      address, 
      paymentMethod 
    });
    
    // ── SEND CONFIRMATION EMAIL ──
    const user = getUserById(req.user.id);
    if (user && user.email) {
      try {
        const emailResult = await sendOrderConfirmationEmail(order, user);
        if (emailResult.success) {
          console.log(`✅ Order confirmation email sent for ${order.id}`);
        } else {
          console.error(`❌ Failed to send email: ${emailResult.error}`);
        }
      } catch (emailErr) {
        console.error('❌ Email error:', emailErr);
        // Don't fail the order if email fails
      }
    }
    
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/auth/orders
router.get('/orders', authMiddleware, (req, res) => {
  const orders = getUserOrders(req.user.id);
  res.json(orders);
});

// POST /api/auth/wishlist/:productId
router.post('/wishlist/:productId', authMiddleware, (req, res) => {
  const result = toggleWishlist(req.user.id, req.params.productId);
  res.json(result);
});

// GET /api/auth/wishlist
router.get('/wishlist', authMiddleware, (req, res) => {
  const ids = getUserWishlist(req.user.id);
  const items = products.filter(p => ids.includes(p.id));
  res.json(items);
});

export default router;