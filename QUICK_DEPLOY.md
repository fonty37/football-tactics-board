# Quick Deploy Guide - Football Tactics Board

**5-Minute Setup for Cloudflare Pages**

---

## Option A: GitHub Actions (Automated)

### 1. Get Cloudflare Credentials (5 min)

**API Token:**
1. [Cloudflare Dashboard](https://dash.cloudflare.com) → My Profile → API Tokens
2. Create Token → "Edit Cloudflare Workers" template
3. Copy token

**Account ID:**
1. [Cloudflare Dashboard](https://dash.cloudflare.com) → Workers & Pages
2. Copy "Account ID" from right sidebar

### 2. Add GitHub Secrets (2 min)

Repository → Settings → Secrets and variables → Actions → New secret:

1. Name: `CLOUDFLARE_API_TOKEN` | Value: [your token]
2. Name: `CLOUDFLARE_ACCOUNT_ID` | Value: [your account ID]

### 3. Create Pages Project (3 min)

1. [Cloudflare Dashboard](https://dash.cloudflare.com) → Workers & Pages → Create
2. Pages → Connect to Git → Select repo
3. **Build settings:**
   - Build command: `cd app && npm install && npm run build`
   - Output directory: `app/dist`
4. Save and Deploy

### 4. Deploy (1 min)

```bash
git push origin main
```

**Done!** Check: `https://football-tactics-board.pages.dev`

---

## Option B: Dashboard Only (Simpler)

### 1. Connect Repository (3 min)

1. [Cloudflare Dashboard](https://dash.cloudflare.com) → Workers & Pages
2. Create application → Pages → Connect to Git
3. Select your repository

### 2. Configure Build (2 min)

- **Production branch:** `main`
- **Build command:** `cd app && npm install && npm run build`
- **Build output:** `app/dist`

### 3. Deploy

Click "Save and Deploy"

**Done!** Your app is live!

---

## Verify Deployment

1. Open: `https://football-tactics-board.pages.dev`
2. Test: Click canvas, add players, drag formations
3. Check: React DevTools shows no errors

---

## Troubleshooting

### Build fails?
- Check Node version is 18
- Verify build command has `cd app &&`

### 404 error?
- Verify output directory: `app/dist` (not just `dist`)

### GitHub Actions fails?
- Check secrets are set correctly
- Verify project name: `football-tactics-board`

---

**For detailed instructions:** See [DEPLOY_CHECKLIST.md](./DEPLOY_CHECKLIST.md)

**Build verified:** ✅ 214KB JS (67KB gzipped), 10.5KB CSS (2.9KB gzipped)
