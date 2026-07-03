import express from 'express';
import { products as productList, categories } from '../data/products.js';
import { orders, users } from '../models/users.js';
import { authMiddleware } from '../middleware/auth.js';
import { sendOrderStatusEmail } from '../services/email.js';

const router = express.Router();

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

export const adminProducts = [...productList];

// Stats
router.get('/stats', authMiddleware, adminOnly, (req, res) => {
  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  res.json({
    totalProducts: adminProducts.length,
    totalOrders: orders.length,
    totalUsers: users.length,
    totalRevenue,
    paidRevenue: orders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0),
    pendingOrders: orders.filter(o => o.status === 'confirmed').length,
    outOfStock: adminProducts.filter(p => !p.inStock).length,
    saleProducts: adminProducts.filter(p => p.isSale).length,
    recentOrders: [...orders].sort((a,b)=>new Date(b.placedAt)-new Date(a.placedAt)).slice(0,5),
    topProducts: [...adminProducts].sort((a,b)=>b.reviews-a.reviews).slice(0,5).map(p=>({id:p.id,name:p.name,price:p.price,reviews:p.reviews,rating:p.rating,category:p.category})),
    categoryCounts: categories.map(c=>({name:c.name,id:c.id,count:adminProducts.filter(p=>p.category===c.id).length}))
  });
});

// Products CRUD
router.get('/products', authMiddleware, adminOnly, (req, res) => {
  let list = [...adminProducts];
  const { category, search, page=1, limit=20 } = req.query;
  if (category) list = list.filter(p=>p.category===category);
  if (search) list = list.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||p.sku.toLowerCase().includes(search.toLowerCase()));
  const total = list.length;
  res.json({ products: list.slice((page-1)*limit, page*limit), total, page:+page, pages:Math.ceil(total/limit) });
});

router.post('/products', authMiddleware, adminOnly, (req, res) => {
  const { name, category, subcategory='', price, originalPrice=null, sku, description='', specs={}, image='' } = req.body;
  if (!name||!category||!price||!sku) return res.status(400).json({error:'name, category, price and sku required'});
  const p = { 
    id:`PROD${Date.now()}`, 
    name, 
    category, 
    subcategory, 
    price:+price, 
    originalPrice:originalPrice?+originalPrice:null, 
    sku, 
    description, 
    specs, 
    image:image||'https://images.pexels.com/photos/14585955/pexels-photo-14585955.jpeg?w=500&q=80', 
    rating:0, 
    reviews:0, 
    inStock:true, 
    isSale:!!originalPrice, 
    isFeatured:false, 
    isNew:true 
  };
  adminProducts.push(p);
  res.status(201).json(p);
});

router.put('/products/:id', authMiddleware, adminOnly, (req, res) => {
  const idx = adminProducts.findIndex(p=>p.id===req.params.id);
  if (idx===-1) return res.status(404).json({error:'Not found'});
  const u = req.body;
  if (u.price) u.price=+u.price;
  if (u.originalPrice) u.originalPrice=+u.originalPrice;
  adminProducts[idx] = { ...adminProducts[idx], ...u };
  res.json(adminProducts[idx]);
});

router.delete('/products/:id', authMiddleware, adminOnly, (req, res) => {
  const idx = adminProducts.findIndex(p=>p.id===req.params.id);
  if (idx===-1) return res.status(404).json({error:'Not found'});
  adminProducts.splice(idx,1);
  res.json({success:true});
});

router.patch('/products/:id/stock', authMiddleware, adminOnly, (req, res) => {
  const p = adminProducts.find(p=>p.id===req.params.id);
  if (!p) return res.status(404).json({error:'Not found'});
  p.inStock = !p.inStock;
  res.json({id:p.id, inStock:p.inStock});
});

// Orders - Updated with email
router.get('/orders', authMiddleware, adminOnly, (req, res) => {
  const { status, page=1, limit=20 } = req.query;
  let list = [...orders].sort((a,b)=>new Date(b.placedAt)-new Date(a.placedAt));
  if (status) list = list.filter(o=>o.status===status);
  res.json({ orders: list.slice((page-1)*limit, page*limit), total:list.length });
});

router.patch('/orders/:id/status', authMiddleware, adminOnly, async (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  const valid = ['confirmed','processing','dispatched','delivered','cancelled'];
  if (!valid.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' });
  
  const oldStatus = order.status;
  order.status = req.body.status;
  
  // ── SEND STATUS UPDATE EMAIL ──
  const user = users.find(u => u.id === order.userId);
  if (user && user.email && oldStatus !== req.body.status) {
    try {
      const emailResult = await sendOrderStatusEmail(order, user, req.body.status);
      if (emailResult.success) {
        console.log(`✅ Order status email sent for ${order.id} (${oldStatus} → ${req.body.status})`);
      } else {
        console.error(`❌ Failed to send status email: ${emailResult.error}`);
      }
    } catch (emailErr) {
      console.error('❌ Status email error:', emailErr);
      // Don't fail the status update if email fails
    }
  }
  
  res.json(order);
});

// Users
router.get('/users', authMiddleware, adminOnly, (req, res) => {
  const safe = users.map(({password,...u})=>u);
  res.json({ users: safe, total: safe.length });
});

// Dev helper — make admin
router.post('/make-admin/:email', (req, res) => {
  const user = users.find(u=>u.email===req.params.email);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.role = 'admin';
  res.json({ success:true, message:`${user.email} is now admin` });
});

export default router;