# Deploying Packagingever to Hostinger Business Web Hosting

This project is engineered specifically for **Hostinger Business Web Hosting** (Managed Node.js Web Apps + Managed MySQL) with zero native C++ build dependencies (`mysql2` pure JS + Node built-in `crypto.scrypt`) and redeploy-safe media storage in MySQL.

---

## Step 1 — Create Your Managed MySQL Database on Hostinger

1. Log in to **Hostinger hPanel** → **Websites** → select your hosting plan.
2. Go to **Databases** → **Management** (or inside your Web App → **Databases** → **Add database**).
3. Create a new MySQL database and save the four values Hostinger gives you:
   - `DB_HOST` (usually `localhost` or `127.0.0.1` or the Hostinger MySQL hostname shown in hPanel)
   - `DB_NAME`
   - `DB_USER`
   - `DB_PASSWORD`

---

## Step 2 — Deploy Directly from GitHub in hPanel

1. In Hostinger hPanel, go to **Websites** → **Add website** → **I need a new site** → **Web app**.
2. Choose your domain (or click **Continue with temporary domain** while you decide your final brand/domain).
3. Click **Connect with GitHub** and select **`mysaadahmed-cyber/Packagingever`** (branch: `main`).
4. Confirm the detected build settings:
   - **Framework**: Next.js
   - **Node.js Version**: `22.x` (or `20.x`)
   - **Build command**: `npm run build`
   - **Start command**: `npm start`
5. Add these **Environment Variables** in Hostinger hPanel before clicking **Deploy**:

```env
DB_HOST=your_hostinger_mysql_host
DB_PORT=3306
DB_NAME=your_hostinger_db_name
DB_USER=your_hostinger_db_user
DB_PASSWORD=your_hostinger_db_password
SESSION_SECRET=replace-with-a-long-random-64-char-hex-string
SITE_URL=https://yourdomain.com
ADMIN_INITIAL_EMAIL=admin@yourdomain.com
ADMIN_INITIAL_PASSWORD=ChangeMeNow!2026
```

*(Tip: You can generate a strong `SESSION_SECRET` with `openssl rand -hex 32` or any password generator.)*

6. Click **Deploy**. On first startup, the app automatically creates all required MySQL tables and seeds the starter USA & Canada packaging catalog and initial admin account.

---

## Step 3 — First Login & Brand Customization

1. Visit `https://yourdomain.com/admin/login` and sign in using `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`.
2. Go to **Admin → Settings**:
   - Update your **Brand Name**, **Tagline**, **Domain**, **US/Canada Phone**, **WhatsApp**, **Support Email**, and **CAD Exchange Rate**.
   - Upload your custom **Brand Logo**.
   - Change your admin password under **Admin Security**.
3. Everything (header, footer, SEO metadata, `Organization` JSON-LD, `sitemap.xml`, and `/llms.txt`) updates automatically with zero code edits!

---

## Automatic Future Updates

Every time you push code to the `main` branch of `mysaadahmed-cyber/Packagingever`, Hostinger automatically rebuilds and redeploys your site while keeping **100% of your products, quotes, orders, blog posts, uploaded product photos, and customer artwork** safely intact in Hostinger Managed MySQL.
