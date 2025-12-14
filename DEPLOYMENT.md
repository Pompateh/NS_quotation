# Deployment Guide: NEWStalgia Quotation System

## Step 1: Set Up Neon Database

1. Go to [https://console.neon.tech](https://console.neon.tech)
2. Sign up or log in with GitHub/Google
3. Click **"New Project"**
4. Name your project (e.g., `newstalgia-quotation`)
5. Select a region closest to your users (e.g., `Singapore` for Vietnam)
6. Click **"Create Project"**
7. Copy the **Connection String** - it looks like:
   ```
   postgresql://username:password@ep-xxx-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```

## Step 2: Push Database Schema

Before deploying, push the database schema to Neon:

```bash
# Create .env file with your Neon connection string
echo "DATABASE_URL=your_connection_string_here" > .env

# Push schema to database
npm run db:push
```

## Step 3: Deploy to Vercel

### Option A: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Select your account
# - Link to existing project? No
# - Project name? newstalgia-quotation
# - Directory? ./
# - Override settings? No
```

### Option B: Deploy via Vercel Dashboard

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: NEWStalgia Quotation System"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/newstalgia-quotation.git
   git push -u origin main
   ```

2. Go to [https://vercel.com](https://vercel.com)
3. Click **"Add New Project"**
4. Import your GitHub repository
5. Configure project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./`
   - **Build Command**: `next build` (default)
   - **Output Directory**: `.next` (default)

6. Add Environment Variable:
   - Click **"Environment Variables"**
   - Add:
     - **Name**: `DATABASE_URL`
     - **Value**: Your Neon connection string
   - Click **"Add"**

7. Click **"Deploy"**

## Step 4: Verify Deployment

1. Wait for deployment to complete (usually 1-2 minutes)
2. Click the generated URL (e.g., `newstalgia-quotation.vercel.app`)
3. Test the quotation calculator
4. Try saving a quote to verify database connection

## Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Click **"Settings"** → **"Domains"**
3. Add your custom domain (e.g., `quote.newstalgia.vn`)
4. Update DNS records as instructed by Vercel

## Environment Variables Summary

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | Neon PostgreSQL connection string | ✅ Yes |

## Troubleshooting

### Database Connection Error
- Verify `DATABASE_URL` is correctly set in Vercel
- Check if Neon project is active (not paused)
- Ensure `?sslmode=require` is in the connection string

### Build Errors
- Run `npm run build` locally to check for errors
- Check Vercel build logs for specific issues

### API Routes Not Working
- Verify database schema is pushed (`npm run db:push`)
- Check Vercel function logs for errors

## Production Checklist

- [ ] Neon database created
- [ ] Schema pushed to database
- [ ] Code pushed to GitHub
- [ ] Vercel project created
- [ ] `DATABASE_URL` environment variable set
- [ ] Deployment successful
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active

## Support

For issues with:
- **Neon Database**: [https://neon.tech/docs](https://neon.tech/docs)
- **Vercel Deployment**: [https://vercel.com/docs](https://vercel.com/docs)
- **Next.js**: [https://nextjs.org/docs](https://nextjs.org/docs)
