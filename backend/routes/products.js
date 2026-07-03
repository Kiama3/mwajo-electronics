import express from 'express';
import { products, categories } from '../data/products.js';

const router = express.Router();

// GET /api/products — with filtering, search, sorting
router.get('/', (req, res) => {
  let results = [...products];
  const { category, subcategory, search, sort, sale, featured, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

  if (category) results = results.filter(p => p.category === category);
  if (subcategory) results = results.filter(p => p.subcategory === subcategory);
  if (sale === 'true') results = results.filter(p => p.isSale);
  if (featured === 'true') results = results.filter(p => p.isFeatured);
  if (minPrice) results = results.filter(p => p.price >= Number(minPrice));
  if (maxPrice) results = results.filter(p => p.price <= Number(maxPrice));
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  if (sort === 'price-asc') results.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') results.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') results.sort((a, b) => b.rating - a.rating);
  else if (sort === 'newest') results.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  else results.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));

  const total = results.length;
  const start = (Number(page) - 1) * Number(limit);
  const paginated = results.slice(start, start + Number(limit));

  res.json({ products: paginated, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

// GET /api/products/featured
router.get('/featured', (req, res) => {
  const featured = products.filter(p => p.isFeatured).slice(0, 8);
  res.json(featured);
});

// GET /api/products/sale
router.get('/sale', (req, res) => {
  const sale = products.filter(p => p.isSale).slice(0, 8);
  res.json(sale);
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  res.json({ ...product, related });
});

// GET /api/products/categories/all
router.get('/categories/all', (req, res) => {
  res.json(categories);
});

export default router;
