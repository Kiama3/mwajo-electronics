import express from 'express';
import { initiateSTKPush, processCallback, getTransaction, querySTKPushStatus } from '../services/mpesa.js';
import { authMiddleware } from '../middleware/auth.js';
import { orders } from '../models/users.js';

const router = express.Router();

// POST /api/mpesa/stk-push
router.post('/stk-push', authMiddleware, async (req, res) => {
  try {
    const { phone, amount, orderId } = req.body;
    if (!phone || !amount || !orderId)
      return res.status(400).json({ error: 'phone, amount and orderId are required' });
    const result = await initiateSTKPush({ phone, amount, orderId });
    res.json({ success: true, checkoutRequestId: result.checkoutRequestId, customerMessage: result.customerMessage || 'Check your phone and enter your M-Pesa PIN' });
  } catch (err) {
    const msg = err.response?.data?.errorMessage || err.message || 'M-Pesa request failed';
    res.status(500).json({ error: msg });
  }
});

// POST /api/mpesa/callback — Safaricom posts here
router.post('/callback', (req, res) => {
  try {
    const txn = processCallback(req.body);
    if (txn?.status === 'completed') {
      const order = orders.find(o => o.id === txn.orderId || o.id === txn.orderId?.replace('MWJ-',''));
      if (order) { order.paymentStatus = 'paid'; order.mpesaReceipt = txn.mpesaReceiptNumber; order.status = 'processing'; }
    }
  } catch (e) { console.error(e); }
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
});

// GET /api/mpesa/status/:checkoutRequestId
router.get('/status/:checkoutRequestId', authMiddleware, async (req, res) => {
  const local = getTransaction(req.params.checkoutRequestId);
  if (local) return res.json(local);
  try {
    const status = await querySTKPushStatus(req.params.checkoutRequestId);
    res.json({ status: status.ResultCode === '0' ? 'completed' : 'pending', raw: status });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
