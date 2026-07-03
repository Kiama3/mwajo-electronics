import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

// In-memory store — replace with a real DB in production
export const users = [];
export const orders = [];
export const wishlists = {};

export async function createUser({ name, email, phone, password }) {
  const existing = users.find(u => u.email === email);
  if (existing) throw new Error('Email already registered');
  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: uuidv4(),
    name,
    email,
    phone: phone || '',
    password: hashed,
    role: 'customer',
    createdAt: new Date().toISOString(),
    address: null
  };
  users.push(user);
  return safeUser(user);
}

export async function verifyUser(email, password) {
  const user = users.find(u => u.email === email);
  if (!user) throw new Error('Invalid credentials');
  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error('Invalid credentials');
  return safeUser(user);
}

export function safeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

export function getUserById(id) {
  const user = users.find(u => u.id === id);
  return user ? safeUser(user) : null;
}

export function createOrder({ userId, items, total, address, paymentMethod }) {
  const order = {
    id: `MWJ-${Date.now().toString(36).toUpperCase()}`,
    userId,
    items,
    total,
    address,
    paymentMethod,
    status: 'confirmed',
    placedAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
  };
  orders.push(order);
  return order;
}

export function getUserOrders(userId) {
  return orders.filter(o => o.userId === userId);
}

export function toggleWishlist(userId, productId) {
  if (!wishlists[userId]) wishlists[userId] = [];
  const idx = wishlists[userId].indexOf(productId);
  if (idx > -1) {
    wishlists[userId].splice(idx, 1);
    return { action: 'removed' };
  } else {
    wishlists[userId].push(productId);
    return { action: 'added' };
  }
}

export function getUserWishlist(userId) {
  return wishlists[userId] || [];
}

export function updateUserProfile(userId, updates) {
  const user = users.find(u => u.id === userId);
  if (!user) throw new Error('User not found');
  if (updates.name) user.name = updates.name;
  if (updates.phone) user.phone = updates.phone;
  if (updates.address) user.address = updates.address;
  return safeUser(user);
}
