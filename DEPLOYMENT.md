# Deployment Guide: GitHub & Live URL

This guide will help you push your project to GitHub and deploy it to a live URL.

## Part 1: Push to GitHub

### Step 1: Initialize Git Repository

If you haven't already initialized git, run:

```bash
git init
```

### Step 2: Add All Files

```bash
git add .
```

### Step 3: Create Initial Commit

```bash
git commit -m "Initial commit: Baby Adobe project"
```

### Step 4: Create GitHub Repository

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Name it `baby-adobe` (or any name you prefer)
4. **DO NOT** initialize with README, .gitignore, or license (you already have these)
5. Click **"Create repository"**

### Step 5: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/baby-adobe.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

**Note:** If you're using SSH instead of HTTPS:
```bash
git remote add origin git@github.com:YOUR_USERNAME/baby-adobe.git
```

---

## Part 2: Deploy to a Live URL

You have several options to deploy your Vite + React app. Here are the easiest:

### Option A: Vercel (Recommended - Easiest)

1. **Install Vercel CLI** (optional, or use web interface):
   ```bash
   npm i -g vercel
   ```

2. **Deploy via Web Interface** (Easiest):
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with your GitHub account
   - Click **"Add New Project"**
   - Import your `baby-adobe` repository
   - Vercel will auto-detect it's a Vite project
   - Click **"Deploy"**
   - Your site will be live at: `https://baby-adobe.vercel.app` (or custom domain)

3. **Deploy via CLI**:
   ```bash
   vercel
   ```
   Follow the prompts. Your site will be live immediately!

**Benefits:**
- ✅ Free tier with generous limits
- ✅ Automatic deployments on every push to GitHub
- ✅ Custom domains
- ✅ HTTPS by default
- ✅ Zero configuration needed for Vite

---

### Option B: Netlify

1. Go to [netlify.com](https://netlify.com)
2. Sign up/login with your GitHub account
3. Click **"Add new site"** → **"Import an existing project"**
4. Select your `baby-adobe` repository
5. Build settings (auto-detected):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
6. Click **"Deploy site"**
7. Your site will be live at: `https://random-name.netlify.app`

**Benefits:**
- ✅ Free tier
- ✅ Automatic deployments
- ✅ Custom domains
- ✅ HTTPS by default

---

### Option C: GitHub Pages

1. **Update `vite.config.ts`** to add base path:
   ```typescript
   export default defineConfig({
     plugins: [react()],
     base: '/baby-adobe/', // Replace with your repo name
     // ... rest of config
   })
   ```

2. **Install GitHub Pages deployment plugin**:
   ```bash
   npm install --save-dev gh-pages
   ```

3. **Add deploy script to `package.json`**:
   ```json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   ```

4. **Deploy**:
   ```bash
   npm run deploy
   ```

5. **Enable GitHub Pages**:
   - Go to your GitHub repo → **Settings** → **Pages**
   - Source: **gh-pages branch**
   - Your site will be at: `https://YOUR_USERNAME.github.io/baby-adobe/`

**Note:** GitHub Pages is free but requires manual deployment after each update.

---

## Quick Start Commands

If you want to do everything at once:

```bash
# 1. Initialize Git (if not done)
git init
git add .
git commit -m "Initial commit"

# 2. Create repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/baby-adobe.git
git branch -M main
git push -u origin main

# 3. Deploy to Vercel (easiest option)
npm i -g vercel
vercel
```

---

## Troubleshooting

### If you get authentication errors:
- Use a Personal Access Token instead of password
- Or set up SSH keys for GitHub

### If build fails on deployment:
- Make sure all dependencies are in `package.json` (not just `package-lock.json`)
- Check that `npm run build` works locally first

### If the site shows a blank page:
- Check browser console for errors
- Verify the `base` path in `vite.config.ts` matches your deployment path
- For GitHub Pages, ensure the base path is set correctly

---

## Recommended: Vercel

For this project, **Vercel is the easiest option** because:
- Zero configuration needed
- Automatic deployments on every git push
- Free custom domain
- Perfect for React/Vite projects
- Fast global CDN

Just connect your GitHub repo and it works!
