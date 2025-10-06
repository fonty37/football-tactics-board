# GitHub Repository Setup Guide

This guide will help you push the Football Tactics Board to GitHub and set up automatic deployment to Cloudflare Pages.

## Current Status

The code is ready and committed locally. You just need to push it to GitHub.

## Steps to Push to GitHub

### Option 1: Create New Repository on GitHub.com

1. **Go to GitHub** and log in to your account

2. **Create a New Repository**:
   - Click the "+" icon in the top right
   - Select "New repository"
   - Repository name: `football-tactics-board`
   - Description: "Web-based football tactics board for coaches"
   - Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
   - Click "Create repository"

3. **Push Your Local Code**:
   ```bash
   cd /home/ubuntu/football-tactics-board

   # Add GitHub as remote (replace YOUR_USERNAME with your GitHub username)
   git remote add origin https://github.com/YOUR_USERNAME/football-tactics-board.git

   # Rename branch to main (if needed)
   git branch -M main

   # Push code to GitHub
   git push -u origin main
   ```

4. **Verify**:
   - Go to your repository on GitHub
   - You should see all files and commits

### Option 2: Use GitHub CLI (if authenticated)

If you have GitHub CLI (`gh`) installed and authenticated:

```bash
cd /home/ubuntu/football-tactics-board

# Create repository and push in one command
gh repo create football-tactics-board --public --source=. --remote=origin --push

# Or for private repository
gh repo create football-tactics-board --private --source=. --remote=origin --push
```

## Current Local Repository Info

- **Location**: `/home/ubuntu/football-tactics-board`
- **Branch**: `master` (rename to `main` recommended)
- **Commits**: 2 commits ready to push
- **Files**: 34 files (includes app code, docs, CI/CD config)

## Files Included

```
football-tactics-board/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions CI/CD
├── app/                        # React application
│   ├── src/                    # Source code
│   ├── public/                 # Static assets
│   ├── package.json            # Dependencies
│   └── vite.config.ts         # Build config
├── .gitignore                  # Git ignore rules
├── README.md                   # Project documentation
├── USER_GUIDE.md              # User manual
├── DEPLOYMENT.md              # Deployment guide
├── PROJECT_BRIEF.md           # Project requirements
└── GITHUB_SETUP.md            # This file
```

## After Pushing to GitHub

### Set Up Cloudflare Pages Deployment

There are two ways to deploy to Cloudflare Pages:

#### Method 1: Automatic via GitHub Actions (Recommended)

1. **Get Cloudflare API Token**:
   - Log in to Cloudflare Dashboard
   - My Profile → API Tokens → Create Token
   - Use template: "Edit Cloudflare Workers"
   - Add permission: Account → Cloudflare Pages → Edit
   - Create and copy the token

2. **Get Cloudflare Account ID**:
   - Cloudflare Dashboard → Workers & Pages
   - Copy your Account ID from the right sidebar

3. **Add Secrets to GitHub Repository**:
   - Go to your GitHub repository
   - Settings → Secrets and variables → Actions → New repository secret
   - Add these secrets:
     - Name: `CLOUDFLARE_API_TOKEN`, Value: (your API token)
     - Name: `CLOUDFLARE_ACCOUNT_ID`, Value: (your account ID)

4. **Trigger Deployment**:
   - Push any commit to main branch
   - GitHub Actions will automatically build and deploy
   - Monitor progress in Actions tab
   - Get your live URL from Cloudflare Pages dashboard

#### Method 2: Manual via Cloudflare Dashboard

1. **Log in to Cloudflare**:
   - Go to Workers & Pages
   - Click "Create application" → "Pages" → "Connect to Git"

2. **Connect Repository**:
   - Select your GitHub account
   - Select `football-tactics-board` repository
   - Click "Begin setup"

3. **Configure Build**:
   - Framework preset: None
   - Build command: `cd app && npm install && npm run build`
   - Build output directory: `app/dist`
   - Root directory: `/`
   - Click "Save and Deploy"

4. **Wait for Build**:
   - First build takes 2-3 minutes
   - You'll get a `*.pages.dev` URL
   - Site is live!

## Repository Branches

We recommend using `main` as your default branch:

```bash
cd /home/ubuntu/football-tactics-board
git branch -M main
```

Then update `.github/workflows/deploy.yml` if needed (it already includes both main and master).

## Collaboration

To collaborate with others:

1. Add them as collaborators in GitHub Settings
2. They can clone the repository
3. Make changes and create pull requests
4. Auto-deployment happens on merge to main

## Maintenance

### Updating the Deployed Site

```bash
# Make changes to code
cd /home/ubuntu/football-tactics-board/app/src

# Test locally
npm run dev

# Commit changes
cd /home/ubuntu/football-tactics-board
git add .
git commit -m "Your update message"
git push

# GitHub Actions will auto-deploy to Cloudflare Pages
```

### Viewing Deployment Status

- GitHub: Check Actions tab
- Cloudflare: Check Pages dashboard → Deployments

## Troubleshooting

### Push Rejected

If push is rejected:
```bash
git pull origin main --rebase
git push origin main
```

### Authentication Failed

Use personal access token instead of password:
1. GitHub Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select `repo` scope
4. Use token as password when pushing

### Deployment Failed

Check:
1. GitHub Actions logs in Actions tab
2. Build command is correct: `cd app && npm install && npm run build`
3. Output directory is correct: `app/dist`
4. Secrets are correctly set

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Set up Cloudflare Pages deployment
3. ✅ Verify live site works
4. ✅ Share your live URL!

## Support

- GitHub Docs: https://docs.github.com
- Cloudflare Pages Docs: https://developers.cloudflare.com/pages/
- GitHub Actions Docs: https://docs.github.com/en/actions

---

**Repository Status**: ✅ Ready to push to GitHub
**Deployment Status**: ✅ Ready for Cloudflare Pages
