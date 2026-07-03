import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import productsRouter from './routes/products.js';
import authRouter from './routes/auth.js';
import mpesaRouter from './routes/mpesa.js';
import adminRouter from './routes/admin.js';
import passwordRouter from './routes/password.js'; // ← NEW IMPORT
//import passwordRouter from './routes/password.js';


const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Mwajo Electronics API' }));
app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/mpesa', mpesaRouter);
app.use('/api/admin', adminRouter);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Internal server error' }); });

app.listen(PORT, () => console.log(`🚀 Mwajo Electronics API → http://localhost:${PORT}`));
