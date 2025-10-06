# Deployment Guide

This guide explains how to deploy the Football Tactics Board to Cloudflare Pages.

## Prerequisites

1. A Cloudflare account (free tier works)
2. A GitHub account
3. GitHub repository with this code

## Option 1: Automatic Deployment via GitHub Actions

### Setup

1. **Get Cloudflare API Token**:
   - Log in to Cloudflare Dashboard
   - Go to My Profile → API Tokens
   - Create Token → Use template "Edit Cloudflare Workers"
   - Add "Account" → "Cloudflare Pages" → "Edit" permission
   - Copy the token

2. **Get Cloudflare Account ID**:
   - Log in to Cloudflare Dashboard
   - Go to Workers & Pages → Overview
   - Find your Account ID on the right sidebar
   - Copy the Account ID

3. **Add Secrets to GitHub**:
   - Go to your GitHub repository
   - Settings → Secrets and variables → Actions
   - Add the following secrets:
     - `CLOUDFLARE_API_TOKEN`: Your API token from step 1
     - `CLOUDFLARE_ACCOUNT_ID`: Your Account ID from step 2

4. **Push to GitHub**:
   ```bash
   git push origin main
   ```

5. **Monitor Deployment**:
   - Go to Actions tab in GitHub
   - Watch the deployment progress
   - Once complete, your site will be live!

## Option 2: Manual Deployment via Cloudflare Dashboard

### Setup

1. **Build the Project**:
   ```bash
   cd app
   npm install
   npm run build
   ```

2. **Create Cloudflare Pages Project**:
   - Log in to Cloudflare Dashboard
   - Go to Workers & Pages → Create application → Pages
   - Connect to Git → Select your repository
   - Configure build settings:
     - **Build command**: `cd app && npm install && npm run build`
     - **Build output directory**: `app/dist`
     - **Root directory**: `/`
   - Click "Save and Deploy"

3. **Custom Domain (Optional)**:
   - Go to your Pages project → Custom domains
   - Add your custom domain
   - Follow DNS configuration steps

## Option 3: Deploy via Wrangler CLI

### Setup

1. **Install Wrangler**:
   ```bash
   npm install -g wrangler
   ```

2. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

3. **Build and Deploy**:
   ```bash
   cd app
   npm install
   npm run build
   wrangler pages deploy dist --project-name=football-tactics-board
   ```

## Environment Configuration

The application requires no environment variables. All state is stored locally in the browser's localStorage.

## Build Settings Summary

For any deployment method:
- **Framework preset**: None (Vite)
- **Build command**: `cd app && npm install && npm run build`
- **Build output directory**: `app/dist`
- **Node version**: 18 or higher
- **Install command**: `cd app && npm install`

## Troubleshooting

### Build Fails

- Ensure Node.js version is 18 or higher
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`, then `npm install`

### Site Not Loading

- Check Cloudflare Pages deployment logs
- Ensure `app/dist` directory contains `index.html` and assets
- Verify build output directory path is correct

### Canvas/Drawing Not Working

- Ensure site is served over HTTPS (Cloudflare Pages does this automatically)
- Check browser console for errors
- Clear browser cache and localStorage

## Post-Deployment

### Verify Deployment

1. Visit your Cloudflare Pages URL (e.g., `https://football-tactics-board.pages.dev`)
2. Test the following:
   - Pitch renders correctly
   - Players are draggable
   - Drawing tools work
   - Formation changes work
   - Export JSON/PNG works
   - LocalStorage persistence works (reload page)

### Monitor

- Cloudflare Pages Dashboard → Analytics
- Monitor page views, bandwidth, errors
- Free tier: Unlimited requests, 500 builds/month

### Update

To update the deployed site:
1. Make changes locally
2. Commit and push to GitHub
3. GitHub Actions will automatically rebuild and deploy
4. Changes appear live in ~2-3 minutes

## Custom Domain Setup

1. Add custom domain in Cloudflare Pages settings
2. Update DNS records as instructed
3. SSL certificate auto-provisions (free)
4. Site accessible via custom domain in ~5 minutes

## Rollback

To rollback to a previous version:
1. Go to Cloudflare Pages → Deployments
2. Find the deployment you want to rollback to
3. Click "..." → "Rollback to this deployment"
4. Confirm rollback

## Support

- Cloudflare Pages Docs: https://developers.cloudflare.com/pages/
- Cloudflare Community: https://community.cloudflare.com/
- GitHub Issues: Report bugs in this repository

---

**Deployment Status**: ✅ Ready for Cloudflare Pages
