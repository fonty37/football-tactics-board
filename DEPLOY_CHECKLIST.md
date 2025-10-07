# Cloudflare Pages Deployment Checklist

## Prerequisites

- [ ] Cloudflare account (free tier works)
- [ ] GitHub repository with code
- [ ] Git repository connected to GitHub

## Deployment Methods

You can deploy this Football Tactics Board app using either:
1. **GitHub Actions (Recommended)** - Automatic deployments on push
2. **Cloudflare Dashboard** - Direct connection to GitHub

---

## Method 1: GitHub Actions Deployment (Recommended)

### Step 1: Get Cloudflare API Token

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Go to **My Profile** → **API Tokens**
3. Click **Create Token**
4. Use **Edit Cloudflare Workers** template OR create custom token with:
   - **Permissions:**
     - Account > Cloudflare Pages > Edit
   - **Account Resources:**
     - Include > Your Account
5. Click **Continue to summary** → **Create Token**
6. **Copy the token** (you won't see it again!)

### Step 2: Get Cloudflare Account ID

1. In [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Go to **Workers & Pages** in the left sidebar
3. Click **Overview**
4. On the right side, find **Account ID**
5. Click to copy the Account ID

### Step 3: Configure GitHub Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add these two secrets:

   **Secret 1:**
   - Name: `CLOUDFLARE_API_TOKEN`
   - Value: [Paste the API token from Step 1]

   **Secret 2:**
   - Name: `CLOUDFLARE_ACCOUNT_ID`
   - Value: [Paste the Account ID from Step 2]

### Step 4: Create Cloudflare Pages Project

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Click **Workers & Pages**
3. Click **Create application** → **Pages** → **Connect to Git**
4. Select your GitHub repository
5. **Configure build settings:**
   - **Production branch:** `main` (or `master`)
   - **Build command:** `cd app && npm install && npm run build`
   - **Build output directory:** `app/dist`
   - **Framework preset:** `None` (Vite is already configured)
6. Click **Save and Deploy**

### Step 5: Trigger Deployment

1. Push code to `main` branch:
   ```bash
   git add .
   git commit -m "Deploy to Cloudflare Pages"
   git push origin main
   ```

2. Check deployment status:
   - **GitHub:** Actions tab shows workflow progress
   - **Cloudflare:** Workers & Pages shows deployment

### Step 6: Verify Deployment

1. In Cloudflare Dashboard, go to **Workers & Pages**
2. Click your **football-tactics-board** project
3. You'll see the deployment URL (e.g., `football-tactics-board.pages.dev`)
4. Click the URL to test your app

---

## Method 2: Cloudflare Dashboard Deployment

### Step 1: Connect GitHub Repository

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Click **Workers & Pages** → **Create application**
3. Select **Pages** → **Connect to Git**
4. Authorize Cloudflare to access your GitHub account
5. Select the **football-tactics-board** repository

### Step 2: Configure Build Settings

Use these exact settings:

- **Production branch:** `main`
- **Build command:** `cd app && npm install && npm run build`
- **Build output directory:** `app/dist`
- **Root directory:** (leave empty)
- **Environment variables:** (none required)

### Step 3: Deploy

1. Click **Save and Deploy**
2. Wait for build to complete (1-3 minutes)
3. Your site will be live at `football-tactics-board.pages.dev`

### Step 4: Configure Custom Domain (Optional)

1. In your Pages project, go to **Custom domains**
2. Click **Set up a custom domain**
3. Enter your domain (e.g., `tactics.yourdomain.com`)
4. Follow DNS configuration instructions

---

## Build Information

### Build Configuration
- **Node Version:** 18.x
- **Package Manager:** npm
- **Build Command:** `cd app && npm install && npm run build`
- **Output Directory:** `app/dist`
- **Framework:** React + Vite + TypeScript

### Build Output
- **Total Size:** ~240KB
- **JavaScript:** ~214KB (67KB gzipped)
- **CSS:** ~10.5KB (2.9KB gzipped)
- **HTML:** ~0.45KB

### Performance Optimizations
- Automatic code splitting
- Asset hashing for cache busting
- Gzip compression enabled
- Long-term caching for static assets (1 year)
- Security headers configured

---

## Troubleshooting

### Build Fails with "Command not found"

**Problem:** Build command fails in Cloudflare

**Solution:** Ensure build command includes `cd app`:
```bash
cd app && npm install && npm run build
```

### Build Succeeds but Site Shows 404

**Problem:** Wrong output directory

**Solution:** Set output directory to `app/dist` (not just `dist`)

### Build Fails with "Node version not compatible"

**Problem:** Wrong Node.js version

**Solution:**
- Cloudflare Pages uses Node 18 by default
- If needed, set environment variable: `NODE_VERSION = 18`

### GitHub Actions Deployment Fails

**Problem:** Missing or incorrect secrets

**Solution:**
1. Verify `CLOUDFLARE_API_TOKEN` is set correctly
2. Verify `CLOUDFLARE_ACCOUNT_ID` is set correctly
3. Ensure API token has correct permissions (Cloudflare Pages Edit)
4. Check that project name matches: `football-tactics-board`

### Build Fails with TypeScript Errors

**Problem:** Type checking fails during build

**Solution:**
```bash
cd app
npm run build
```
Fix any TypeScript errors locally first.

### CSS Not Loading

**Problem:** Tailwind CSS not compiled

**Solution:** Verify `postcss.config.js` and `tailwind.config.js` exist in `/app` directory

---

## Environment Variables (if needed)

Currently, this app doesn't require environment variables. If you need to add them:

1. Go to **Workers & Pages** → Your project
2. Click **Settings** → **Environment variables**
3. Add variables for **Production** and **Preview** environments
4. Redeploy for changes to take effect

---

## Monitoring & Analytics

### Enable Analytics

1. In your Pages project, go to **Analytics**
2. View:
   - Page views
   - Unique visitors
   - Bandwidth usage
   - Geographic distribution

### Enable Web Analytics (Optional)

1. Go to **Analytics** → **Web Analytics**
2. Click **Enable Web Analytics**
3. Add the tracking script to your app

---

## Rollback Procedure

### Rollback to Previous Deployment

1. Go to **Workers & Pages** → Your project
2. Click **Deployments** tab
3. Find the successful deployment to rollback to
4. Click **︙** (three dots) → **Rollback to this deployment**
5. Confirm rollback

### Rollback via GitHub

1. Revert the commit:
   ```bash
   git revert HEAD
   git push origin main
   ```
2. GitHub Actions will auto-deploy the reverted version

---

## Performance Checklist

- [x] Vite build optimization enabled
- [x] Code splitting configured
- [x] Asset hashing for cache busting
- [x] Gzip compression enabled
- [x] Security headers configured
- [x] Long-term asset caching (1 year)
- [ ] Custom domain with SSL (optional)
- [ ] CDN edge caching enabled (automatic with Cloudflare)

---

## Security Headers (Pre-configured)

The following security headers are automatically applied:

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
Cache-Control: public, max-age=31536000, immutable (for assets)
```

---

## Next Steps After Deployment

1. **Test the deployed app** - Verify all functionality works
2. **Set up custom domain** (optional) - Use your own domain
3. **Enable analytics** - Monitor traffic and performance
4. **Configure branch deployments** - Preview deployments for PRs
5. **Set up monitoring** - Use Cloudflare's built-in monitoring

---

## Support Resources

- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [GitHub Actions for Pages](https://github.com/cloudflare/pages-action)
- [Troubleshooting Guide](https://developers.cloudflare.com/pages/platform/troubleshooting/)

---

## Quick Reference

### Required GitHub Secrets
- `CLOUDFLARE_API_TOKEN` - API token with Pages Edit permission
- `CLOUDFLARE_ACCOUNT_ID` - Your Cloudflare account ID

### Build Configuration
- **Command:** `cd app && npm install && npm run build`
- **Output:** `app/dist`
- **Node:** 18.x

### Deployment URLs
- **Production:** `football-tactics-board.pages.dev`
- **Preview:** `[branch-name].football-tactics-board.pages.dev`
