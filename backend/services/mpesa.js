import axios from 'axios';

const {
  MPESA_CONSUMER_KEY,
  MPESA_CONSUMER_SECRET,
  MPESA_SHORTCODE,
  MPESA_PASSKEY,
  MPESA_ENVIRONMENT = 'sandbox',
  MPESA_CALLBACK_URL
} = process.env;

const BASE_URL = MPESA_ENVIRONMENT === 'production'
  ? 'https://api.safaricom.co.ke'
  : 'https://sandbox.safaricom.co.ke';

// In-memory transaction store (replace with DB in production)
export const transactions = new Map();

// ─── Get OAuth access token ──────────────────────────────────────────────────
export async function getAccessToken() {
  const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
  const res = await axios.get(
    `${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${auth}` } }
  );
  return res.data.access_token;
}

// ─── Generate timestamp & password ───────────────────────────────────────────
function getTimestampAndPassword() {
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, '')
    .slice(0, 14);
  const password = Buffer.from(
    `${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`
  ).toString('base64');
  return { timestamp, password };
}

// ─── Normalize phone number to 254XXXXXXXXX format ───────────────────────────
export function normalizePhone(phone) {
  const cleaned = String(phone).replace(/\D/g, '');
  if (cleaned.startsWith('254')) return cleaned;
  if (cleaned.startsWith('0')) return '254' + cleaned.slice(1);
  if (cleaned.startsWith('7') || cleaned.startsWith('1')) return '254' + cleaned;
  return cleaned;
}

// ─── STK Push ─────────────────────────────────────────────────────────────────
export async function initiateSTKPush({ phone, amount, orderId }) {
  const token = await getAccessToken();
  const { timestamp, password } = getTimestampAndPassword();
  const normalizedPhone = normalizePhone(phone);

  const payload = {
    BusinessShortCode: MPESA_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.ceil(amount), // M-Pesa requires integer
    PartyA: normalizedPhone,
    PartyB: MPESA_SHORTCODE,
    PhoneNumber: normalizedPhone,
    CallBackURL: MPESA_CALLBACK_URL,
    AccountReference: `MWJ-${orderId}`,
    TransactionDesc: `Mwajo Electronics Order ${orderId}`
  };

  const res = await axios.post(
    `${BASE_URL}/mpesa/stkpush/v1/processrequest`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  const { CheckoutRequestID, MerchantRequestID, ResponseCode, ResponseDescription, CustomerMessage } = res.data;

  // Store transaction state
  transactions.set(CheckoutRequestID, {
    checkoutRequestId: CheckoutRequestID,
    merchantRequestId: MerchantRequestID,
    orderId,
    phone: normalizedPhone,
    amount,
    status: 'pending',
    initiatedAt: new Date().toISOString()
  });

  return {
    checkoutRequestId: CheckoutRequestID,
    merchantRequestId: MerchantRequestID,
    responseCode: ResponseCode,
    responseDescription: ResponseDescription,
    customerMessage: CustomerMessage
  };
}

// ─── Query STK Push status ────────────────────────────────────────────────────
export async function querySTKPushStatus(checkoutRequestId) {
  const token = await getAccessToken();
  const { timestamp, password } = getTimestampAndPassword();

  const res = await axios.post(
    `${BASE_URL}/mpesa/stkpushquery/v1/query`,
    {
      BusinessShortCode: MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return res.data;
}

// ─── Process callback ─────────────────────────────────────────────────────────
export function processCallback(body) {
  const stkCallback = body?.Body?.stkCallback;
  if (!stkCallback) return null;

  const { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback;

  const txn = transactions.get(CheckoutRequestID);
  if (!txn) return null;

  if (ResultCode === 0) {
    // Payment successful
    const meta = {};
    CallbackMetadata?.Item?.forEach(item => {
      meta[item.Name] = item.Value;
    });
    txn.status = 'completed';
    txn.mpesaReceiptNumber = meta.MpesaReceiptNumber;
    txn.transactionDate = meta.TransactionDate;
    txn.phoneNumber = meta.PhoneNumber;
    txn.completedAt = new Date().toISOString();
  } else {
    txn.status = 'failed';
    txn.failureReason = ResultDesc;
  }

  transactions.set(CheckoutRequestID, txn);
  return txn;
}

// ─── Get transaction by checkout request ID ───────────────────────────────────
export function getTransaction(checkoutRequestId) {
  return transactions.get(checkoutRequestId) || null;
}
