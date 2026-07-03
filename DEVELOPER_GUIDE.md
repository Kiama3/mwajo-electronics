# Mwajo Electronics — Complete Developer Guide
## From VS Code to Live Website with Domain & SEO

---

## PART 1: OPENING THE PROJECT IN VS CODE

### Step 1 — Download VS Code
1. Go to **https://code.visualstudio.com** and download the installer for your OS (Windows/Mac/Linux)
2. Install it and open it

### Step 2 — Install Node.js
1. Go to **https://nodejs.org** and download the **LTS version** (e.g. v20)
2. Install it. To confirm it worked, open a terminal and run:
   ```bash
   node --version   # should print v20.x.x
   npm --version    # should print 10.x.x
   ```

### Step 3 — Open the project in VS Code
1. Download or clone this project folder (`mwajo-electronics/`)
2. In VS Code: **File → Open Folder** → select the `mwajo-electronics` folder
3. VS Code will show you the folder tree on the left side

### Step 4 — Install Recommended VS Code Extensions
Press `Ctrl+Shift+X` and install these:
- **ES7+ React/Redux/React-Native snippets** — shortcuts for React
- **Prettier – Code formatter** — auto-formats your code
- **ESLint** — catches code errors
- **Thunder Client** — test your API endpoints inside VS Code
- **GitLens** — visualize Git history
- **Tailwind CSS IntelliSense** (optional)

### Step 5 — Set up the .env file
In the `backend/` folder, you already have a `.env` file. Fill it with your real Safaricom Daraja credentials:
```
MPESA_CONSUMER_KEY=your_key_from_developer.safaricom.co.ke
MPESA_CONSUMER_SECRET=your_secret
MPESA_SHORTCODE=your_paybill_number
MPESA_PASSKEY=your_passkey
MPESA_ENVIRONMENT=sandbox        ← change to "production" when going live
MPESA_CALLBACK_URL=https://yourdomain.co.ke/api/mpesa/callback
JWT_SECRET=change-this-to-a-long-random-string
PORT=3001
```

### Step 6 — Open two terminal windows in VS Code
Press `` Ctrl+` `` to open the terminal.

**Terminal 1 — Backend:**
```bash
cd backend
npm install
node server.js
# You'll see: 🚀 Mwajo Electronics API → http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
# You'll see: ➜ Local: http://localhost:5173
```

Open your browser to **http://localhost:5173** — your site is running!

### Step 7 — Create your Admin Account
1. Register a normal account at http://localhost:5173/register
2. In VS Code terminal (backend), call the make-admin endpoint:
   ```bash
   curl -X POST http://localhost:3001/api/admin/make-admin/your@email.com
   ```
3. Log out and log back in — you now have admin access
4. Visit **http://localhost:5173/admin** for the dashboard

---

## PART 2: GETTING SAFARICOM DARAJA API CREDENTIALS (M-Pesa)

### Step 1 — Create a Safaricom Developer Account
1. Go to **https://developer.safaricom.co.ke**
2. Click **Sign Up** and create a free account
3. Verify your email

### Step 2 — Create a Sandbox App
1. Log in and click **My Apps → Add a new app**
2. Name it "Mwajo Electronics" and select **Lipa Na M-Pesa Sandbox**
3. Click Create. You'll get:
   - **Consumer Key**
   - **Consumer Secret**

### Step 3 — Get the Passkey and Shortcode
- For sandbox testing, use these credentials (already in your .env):
  - Shortcode: `174379`
  - Passkey: `bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919`
- Test phone number to receive STK push: `254708374149` (Safaricom's test number)

### Step 4 — Test with ngrok (for local callback URL)
Safaricom needs a public HTTPS URL to send payment results to. During development:
1. Download ngrok: **https://ngrok.com**
2. Run: `ngrok http 3001`
3. Copy the HTTPS URL (e.g. `https://abc123.ngrok.io`)
4. Update your `.env`: `MPESA_CALLBACK_URL=https://abc123.ngrok.io/api/mpesa/callback`

### Step 5 — Going Live (Production)
When you're ready to accept real payments:
1. Apply for a **Go-Live** on the Safaricom Developer Portal
2. Get your **production shortcode, passkey, consumer key and secret**
3. Update your `.env`:
   ```
   MPESA_ENVIRONMENT=production
   MPESA_SHORTCODE=your_real_paybill
   MPESA_PASSKEY=your_real_passkey
   MPESA_CONSUMER_KEY=your_production_key
   MPESA_CONSUMER_SECRET=your_production_secret
   ```

---

## PART 3: ADDING A DATABASE (Upgrade from In-Memory)

The current app uses **in-memory storage** — data is lost when the server restarts. For production, use a real database.

### Option A — MongoDB (Recommended for beginners)
```bash
# Install MongoDB Atlas (free cloud DB) at https://www.mongodb.com/atlas
# Or install locally:
brew install mongodb-community    # Mac
# or download from mongodb.com for Windows

# Install Mongoose in backend
cd backend && npm install mongoose
```

Replace `backend/models/users.js` with Mongoose models. MongoDB stores users, orders and transactions permanently.

### Option B — PostgreSQL + Prisma
```bash
cd backend && npm install prisma @prisma/client
npx prisma init
```

---

## PART 4: HOSTING THE WEBSITE

There are two parts to host: the **backend** (Node.js) and the **frontend** (React).

---

### HOSTING THE BACKEND (Node.js/Express)

#### Option A — Railway (Recommended, free tier available)
1. Go to **https://railway.app** and sign up with GitHub
2. Click **New Project → Deploy from GitHub**
3. Connect your GitHub repo and select it
4. Set environment variables (from your `.env`) in the Railway dashboard under **Variables**
5. Railway auto-detects Node.js and deploys. You get a URL like `https://mwajo-backend.railway.app`

#### Option B — Render (Free tier)
1. Go to **https://render.com** and sign up
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Set:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `node server.js`
5. Add your environment variables
6. Deploy — you get `https://mwajo-backend.onrender.com`

> ⚠️ **Note:** Render's free tier spins down after 15 min of inactivity. For a production store, use the paid tier ($7/month) or Railway.

#### Option C — VPS on DigitalOcean/Linode (~$6/month)
Best for full control. You get a Linux server and deploy with PM2:
```bash
npm install -g pm2
pm2 start server.js --name mwajo-api
pm2 startup && pm2 save
```

---

### HOSTING THE FRONTEND (React)

#### Option A — Vercel (Best for React, free)
1. Go to **https://vercel.com** and sign up with GitHub
2. Click **Add New Project → Import** your GitHub repo
3. Set:
   - Framework: **Vite**
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add environment variable: `VITE_API_BASE=https://your-backend-url.railway.app`
5. Deploy — you get `https://mwajo-electronics.vercel.app`

#### Option B — Netlify (Also free)
1. Go to **https://netlify.com**
2. Drag and drop your `frontend/dist` folder (after running `npm run build`)
3. Or connect your GitHub repo for automatic deployments

#### Option C — Same server as backend (single deployment)
Update `backend/server.js` to serve the built frontend:
```javascript
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// After all API routes:
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});
```
Then: `cd frontend && npm run build` before deploying.

---

### Connecting Frontend to Backend
In `frontend/.env` (create this file):
```
VITE_API_BASE=https://your-backend.railway.app
```

Then in `frontend/src/utils/api.js`, change:
```javascript
const BASE = import.meta.env.VITE_API_BASE || '/api';
```

---

## PART 5: ADDING A DOMAIN NAME

### Step 1 — Buy a Domain
Recommended registrars for `.co.ke` domains:
- **Kenya Network Information Centre (KeNIC)**: https://kenic.or.ke (~KES 1,000/year for .co.ke)
- **Truehost Kenya**: https://truehost.co.ke (~KES 800/year)
- **Safaricom Domains**: Part of their business package
- **Namecheap** (international): ~$12/year for .com domains

For a Kenyan electronics shop, `mwajoelectronics.co.ke` is ideal.

### Step 2 — Point the Domain to Vercel (Frontend)
1. In Vercel: **Project Settings → Domains → Add Domain**
2. Enter `mwajoelectronics.co.ke`
3. Vercel gives you two DNS records to add
4. Log in to your domain registrar → DNS Management → Add:
   - **Type A** | Name `@` | Value `76.76.21.21`
   - **Type CNAME** | Name `www` | Value `cname.vercel-dns.com`
5. Wait 15–60 minutes for DNS to propagate

### Step 3 — Point API subdomain to Backend
Add another DNS record:
- **Type CNAME** | Name `api` | Value `your-backend.railway.app`

Now your API is at `https://api.mwajoelectronics.co.ke`

### Step 4 — HTTPS is automatic
Both Vercel and Railway automatically provision **free SSL certificates** via Let's Encrypt. Your site will be `https://` automatically.

---

## PART 6: SEO OPTIMIZATION

### 1. Update `frontend/index.html`
```html
<title>Mwajo Electronics — Home & Kitchen Appliances in Kenya</title>
<meta name="description" content="Shop premium home and kitchen appliances at Mwajo Electronics. Fridges, cookers, washing machines, air fryers and more. Fast delivery across Kenya. Prices in KES." />
<meta name="keywords" content="electronics Kenya, home appliances Kenya, fridges Kenya, cookers Kenya, washing machines Kenya, Nairobi electronics, kitchen appliances" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://www.mwajoelectronics.co.ke" />

<!-- Open Graph (Facebook / WhatsApp sharing) -->
<meta property="og:title" content="Mwajo Electronics — Quality Appliances in Kenya" />
<meta property="og:description" content="Shop fridges, cookers, washers and more at Mwajo Electronics. Fast delivery Kenya-wide." />
<meta property="og:image" content="https://www.mwajoelectronics.co.ke/og-image.jpg" />
<meta property="og:url" content="https://www.mwajoelectronics.co.ke" />
<meta property="og:type" content="website" />

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Mwajo Electronics" />
<meta name="twitter:description" content="Quality home appliances at fair prices. Kenya-wide delivery." />
```

### 2. Add a Sitemap
Create `frontend/public/sitemap.xml`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.mwajoelectronics.co.ke/</loc><priority>1.0</priority></url>
  <url><loc>https://www.mwajoelectronics.co.ke/products</loc><priority>0.9</priority></url>
  <url><loc>https://www.mwajoelectronics.co.ke/products?category=fridges-freezers</loc><priority>0.8</priority></url>
  <url><loc>https://www.mwajoelectronics.co.ke/products?category=cookers</loc><priority>0.8</priority></url>
  <url><loc>https://www.mwajoelectronics.co.ke/products?category=washing-drying</loc><priority>0.8</priority></url>
  <url><loc>https://www.mwajoelectronics.co.ke/products?category=small-kitchen</loc><priority>0.8</priority></url>
  <url><loc>https://www.mwajoelectronics.co.ke/products?sale=true</loc><priority>0.7</priority></url>
</urlset>
```

### 3. Add robots.txt
Create `frontend/public/robots.txt`:
```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /checkout
Disallow: /cart
Sitemap: https://www.mwajoelectronics.co.ke/sitemap.xml
```

### 4. Add Structured Data (JSON-LD) in Product Pages
In `ProductDetailPage.jsx`, add this inside the `<head>` (use react-helmet-async):
```bash
npm install react-helmet-async
```
```jsx
<Helmet>
  <script type="application/ld+json">{JSON.stringify({
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "description": product.description,
    "sku": product.sku,
    "offers": {
      "@type": "Offer",
      "price": product.price,
      "priceCurrency": "KES",
      "availability": product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "seller": { "@type": "Organization", "name": "Mwajo Electronics" }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": product.rating,
      "reviewCount": product.reviews
    }
  })}</script>
</Helmet>
```

### 5. Google Search Console
1. Go to **https://search.google.com/search-console**
2. Add your domain
3. Verify ownership (add a DNS TXT record your registrar)
4. Submit your sitemap URL

### 6. Google Analytics 4
1. Go to **https://analytics.google.com** → Create Property
2. Get your Measurement ID (e.g. `G-XXXXXXXXXX`)
3. Add to `frontend/index.html`:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### 7. Page Speed (Core Web Vitals)
- Run: `npm run build` then test at **https://pagespeed.web.dev**
- Use WebP images instead of JPEG
- Add `loading="lazy"` to all product images (already done ✓)
- Enable Gzip compression in Express:
  ```bash
  npm install compression
  ```
  ```javascript
  import compression from 'compression';
  app.use(compression());
  ```

---

## PART 7: DEPLOYMENT CHECKLIST

Before going live, verify these:

- [ ] `.env` has production Safaricom credentials
- [ ] `JWT_SECRET` is a long random string (not the default)
- [ ] Database is switched from in-memory to MongoDB/PostgreSQL
- [ ] Frontend `VITE_API_BASE` points to production backend URL
- [ ] HTTPS is working on your domain
- [ ] M-Pesa callback URL matches your live domain
- [ ] Google Analytics is set up
- [ ] Sitemap submitted to Google Search Console
- [ ] Test a complete purchase on mobile (most Kenyan users are on mobile)
- [ ] Test M-Pesa STK push with a real phone number

---

## SUMMARY — Recommended Stack for Production

| Component | Service | Cost |
|-----------|---------|------|
| Frontend | Vercel | Free |
| Backend | Railway | Free ($5 credit/month) |
| Database | MongoDB Atlas | Free (512MB) |
| Domain | Truehost (.co.ke) | ~KES 800/year |
| SSL | Automatic (Let's Encrypt) | Free |
| Email | Brevo (formerly Sendinblue) | Free (300 emails/day) |
| Analytics | Google Analytics 4 | Free |
| M-Pesa | Safaricom Daraja | Per-transaction fee |

**Total monthly cost to start: ~KES 0–500** (just the domain annually)
