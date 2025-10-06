# Quick Start Guide - Football Tactics Board

Get your Football Tactics Board deployed to Cloudflare Pages in 20 minutes!

## Prerequisites

- GitHub account ([Sign up free](https://github.com/join))
- Cloudflare account ([Sign up free](https://dash.cloudflare.com/sign-up))
- 20 minutes of time

## Step 1: Push to GitHub (5 minutes)

### Option A: Create Repository on GitHub.com

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `football-tactics-board`
3. Make it Public
4. **DO NOT** check any boxes (we have files already)
5. Click "Create repository"

6. On your server, run:
```bash
cd /home/ubuntu/football-tactics-board

# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/football-tactics-board.git
git branch -M main
git push -u origin main
```

7. Enter your GitHub credentials (use Personal Access Token as password)

### Option B: Use GitHub CLI (if you have it set up)

```bash
cd /home/ubuntu/football-tactics-board
gh auth login
gh repo create football-tactics-board --public --source=. --remote=origin --push
```

**✅ Done!** Your code is now on GitHub.

## Step 2: Deploy to Cloudflare Pages (10 minutes)

### Option A: Automatic with GitHub Actions (Recommended)

1. **Get Cloudflare API Token**:
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Click your profile icon → My Profile → API Tokens
   - Click "Create Token"
   - Use template "Edit Cloudflare Workers"
   - Add permission: Account → Cloudflare Pages → Edit
   - Click "Continue to summary" → "Create Token"
   - **Copy the token** (you can't see it again!)

2. **Get Cloudflare Account ID**:
   - Go to [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers)
   - Copy your Account ID from the right sidebar

3. **Add Secrets to GitHub**:
   - Go to your GitHub repository
   - Click Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Add first secret:
     - Name: `CLOUDFLARE_API_TOKEN`
     - Secret: (paste your API token)
   - Add second secret:
     - Name: `CLOUDFLARE_ACCOUNT_ID`
     - Secret: (paste your Account ID)

4. **Trigger Deployment**:
   - Go to your repository
   - Click "Actions" tab
   - Click the latest workflow run
   - Wait ~3 minutes
   - **Done!** Your site is live!

5. **Get Your URL**:
   - Go to [Cloudflare Pages](https://dash.cloudflare.com/?to=/:account/pages)
   - Find "football-tactics-board" project
   - Click it to see your URL (e.g., `https://football-tactics-board.pages.dev`)

### Option B: Manual via Cloudflare Dashboard

1. **Go to Cloudflare**:
   - Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Click Workers & Pages → Create application → Pages
   - Click "Connect to Git"

2. **Connect GitHub**:
   - Select GitHub
   - Authorize Cloudflare (if first time)
   - Select `football-tactics-board` repository
   - Click "Begin setup"

3. **Configure Build**:
   - Project name: `football-tactics-board`
   - Production branch: `main`
   - Build command: `cd app && npm install && npm run build`
   - Build output directory: `app/dist`
   - Root directory: `/`
   - Click "Save and Deploy"

4. **Wait for Build** (~3 minutes):
   - Watch the deployment progress
   - Once complete, you'll see your URL
   - **Done!** Your site is live!

## Step 3: Verify Your Deployment (5 minutes)

1. Visit your Cloudflare Pages URL
2. Check these features work:
   - ✅ Pitch renders
   - ✅ Players are visible
   - ✅ Can change formations
   - ✅ Drawing tools work (try drawing)
   - ✅ Can drag players
   - ✅ Export buttons work

**🎉 Congratulations!** Your Football Tactics Board is live!

## What You Get

**Your Live Application**:
- URL: `https://your-project.pages.dev`
- Free hosting (unlimited bandwidth)
- Global CDN (fast worldwide)
- Automatic HTTPS
- Free SSL certificate
- 500 builds per month (free tier)

**Automatic Updates**:
- Push to GitHub → Auto-deploys to Cloudflare
- Takes ~3 minutes per deployment
- No manual intervention needed

**Zero Cost**:
- Hosting: Free
- Domain: Free (*.pages.dev)
- CDN: Free
- SSL: Free
- Builds: Free (500/month)

## Customize Your Domain (Optional)

Want a custom domain like `tactics.yourteam.com`?

1. Buy a domain (Cloudflare Registrar, Namecheap, etc.)
2. In Cloudflare Pages:
   - Go to your project
   - Click "Custom domains"
   - Click "Set up a custom domain"
   - Enter your domain
   - Follow DNS setup instructions
3. Wait ~5 minutes for SSL provisioning
4. **Done!** Your site is on your custom domain

## Troubleshooting

### Build Failed

**Error**: "Build failed"
**Fix**: Check GitHub Actions logs for details

**Common causes**:
- Node version too old (need 18+)
- Typo in build command
- Wrong output directory

**Solution**:
```bash
# Verify build works locally first
cd /home/ubuntu/football-tactics-board/app
npm install
npm run build
# If this succeeds, push to GitHub again
```

### Site Not Loading

**Error**: "404 Not Found"
**Fix**:
1. Check build output directory is `app/dist`
2. Check `dist` folder contains `index.html`
3. Retry deployment

### GitHub Push Rejected

**Error**: "Authentication failed"
**Fix**: Use Personal Access Token instead of password
1. GitHub Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select `repo` scope
4. Use token as password when pushing

## Next Steps

### Share Your Board!
- Share your URL with your team
- Embed in presentations
- Use for training sessions
- Create tactical diagrams

### Update Your Site
```bash
# Make changes to code
cd /home/ubuntu/football-tactics-board/app/src

# Test locally
npm run dev

# Commit and push
cd /home/ubuntu/football-tactics-board
git add .
git commit -m "Your update"
git push

# Automatic deployment to Cloudflare!
```

### Get Help

- **Documentation**: Check README.md, USER_GUIDE.md, DEPLOYMENT.md
- **Issues**: Open GitHub issue
- **Cloudflare Docs**: https://developers.cloudflare.com/pages/

## Support

Need help? Check these resources:

1. **README.md** - Project overview and features
2. **USER_GUIDE.md** - How to use the tactics board
3. **DEPLOYMENT.md** - Detailed deployment guide
4. **TESTING_REPORT.md** - Test results and verification
5. **PROJECT_SUMMARY.md** - Complete project documentation

## Quick Reference

**Local Development**:
```bash
cd /home/ubuntu/football-tactics-board/app
npm install
npm run dev
# Open http://localhost:5173
```

**Build**:
```bash
cd /home/ubuntu/football-tactics-board/app
npm run build
# Output in dist/
```

**Deploy**:
```bash
cd /home/ubuntu/football-tactics-board
git add .
git commit -m "Update"
git push
# GitHub Actions auto-deploys to Cloudflare
```

**Project Location**: `/home/ubuntu/football-tactics-board/`

---

**Ready? Let's deploy!** 🚀

Follow Steps 1-3 above and you'll be live in 20 minutes!

🤖 Generated with [Claude Code](https://claude.com/claude-code)
