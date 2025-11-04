# Deploy to Railway - Step by Step

## Prerequisites
- [Railway account](https://railway.app) (free tier available)
- [hCaptcha account](https://hcaptcha.com) (free)

## Step 1: Get hCaptcha Keys

1. Go to https://hcaptcha.com and sign up
2. Create a new site
3. Copy your **Site Key** and **Secret Key**

## Step 2: Create Railway Project

1. Go to https://railway.app
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"** (or use the button below)

   [![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

4. Select this repository

## Step 3: Add PostgreSQL Database

1. In your Railway project, click **"+ New"**
2. Select **"Database" → "PostgreSQL"**
3. Railway will automatically provision a database
4. The `DATABASE_URL` environment variable is automatically set!

## Step 4: Configure Environment Variables

In your Railway app service (not database), go to **"Variables"** tab and add:

```
NEXT_PUBLIC_SITE_URL=https://your-app-name.up.railway.app
ADMIN_PASS=choose-a-secure-password-here
HASH_SECRET=paste-random-secret-here
NEXT_PUBLIC_HCAPTCHA_SITEKEY=your-hcaptcha-site-key
HCAPTCHA_SECRET=your-hcaptcha-secret-key
```

### Generate HASH_SECRET

Run this command locally:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and paste as `HASH_SECRET`.

### Get your Railway URL

1. Go to **"Settings"** tab
2. Scroll to **"Domains"**
3. Copy the `.up.railway.app` domain
4. Use this for `NEXT_PUBLIC_SITE_URL`

## Step 5: Initialize Database

1. In Railway, click on your **PostgreSQL** service
2. Go to **"Data"** tab
3. Click **"Query"**
4. Copy and paste the contents of `railway/schema.sql`
5. Click **"Run"**

Optional: Add demo data by running `railway/seed.sql` the same way.

## Step 6: Deploy!

Railway automatically deploys when you push to GitHub, or you can:

1. Go to your app service
2. Click **"Deployments"** tab
3. Latest deployment should be running
4. Click the deployment to see logs

## Step 7: Test Your App

1. Visit `https://your-app.up.railway.app`
2. Go to `/admin` and login with your `ADMIN_PASS`
3. Create your first project
4. Generate a QR code
5. Test rating at `/r/your-project-slug`
6. View summary at `/p/your-project-slug`

## Troubleshooting

### "Database connection failed"
- Make sure PostgreSQL service is running
- Check that `DATABASE_URL` exists in app variables
- Railway automatically links services - may need to redeploy

### "Captcha validation failed"
- Verify `NEXT_PUBLIC_HCAPTCHA_SITEKEY` is correct (starts with "10000000-")
- Verify `HCAPTCHA_SECRET` is correct (starts with "0x")
- Check domain is registered in hCaptcha dashboard

### "Admin password incorrect"
- Check `ADMIN_PASS` environment variable
- Clear browser cache/localStorage
- Try incognito/private browsing

### Build fails
- Check Railway build logs
- Ensure all dependencies in package.json
- Try triggering a redeploy

## Optional: Custom Domain

1. Go to **Settings** → **Domains**
2. Click **"Custom Domain"**
3. Add your domain
4. Update DNS records as instructed
5. Update `NEXT_PUBLIC_SITE_URL` to your custom domain

## Optional: Set up Webhooks

### Slack Notifications
1. Create Slack incoming webhook
2. Add `SLACK_WEBHOOK_URL` variable in Railway

### Google Sheets Integration
1. Create Google Apps Script
2. Deploy as web app
3. Add `SHEETS_WEBHOOK_URL` variable in Railway

## Cost Estimate

- **Free Tier**: $5/month credit
- **Pro Plan**: $20/month for more resources
- **PostgreSQL**: ~$5/month on free tier

Most small projects stay within free tier!

## Need Help?

- [Railway Docs](https://docs.railway.app)
- [Railway Discord](https://discord.gg/railway)
- Open an issue on GitHub
