# Setup checklist

- [ ] Node.js 20+ installed
- [ ] MongoDB Atlas database and network access configured
- [ ] `.env` copied from `.env.example` and filled
- [ ] Better Auth secret generated
- [ ] Google OAuth origins and callback configured
- [ ] ImgBB API key configured
- [ ] Stripe recurring Premium Price ID configured
- [ ] Stripe webhook points to `/api/payments/webhook`
- [ ] `npm install` completed
- [ ] `npm run dev` starts without errors
- [ ] `GET /api/health` returns success
- [ ] Better Auth signup/login and JWT generation smoke-tested
- [ ] Protected endpoint rejects missing/invalid/expired token
- [ ] Admin user promoted with `npm run create-admin`
- [ ] Menu file upload tested with a real ImgBB key
- [ ] Stripe test checkout and webhook tested with Stripe CLI
