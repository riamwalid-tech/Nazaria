# Nazaria – সাইট চালানো ও Supabase সংযোগ

## ফাইল
- `index.html` – হোম/শপ পেজ (হেডারে Bag-এর পাশে **Login** লিঙ্ক)
- `account.html` – Login / Register / Forgot password / Reset password / My Account
- `js/config.js` – **শুধু এই ফাইলটাই আপনাকে এডিট করতে হবে** (Supabase কী + সোশ্যাল লিঙ্ক)
- `js/auth.js` – লগইন-রেজিস্টারের লজিক, `js/account.js` – ফর্মের কাজ, `js/app.js` – শপের কাজ
- `images/` – আপনার ছবি, `css/` – ডিজাইন

## কীভাবে চালাবেন
1. জিপ খুলে `index.html` ব্রাউজারে ডাবল-ক্লিক করুন। (ডেমো মোডে সরাসরি কাজ করে।)
2. অনলাইনে দিতে চাইলে পুরো ফোল্ডারটা Netlify, Vercel বা GitHub Pages-এ আপলোড করুন।

## ডেমো মোড বনাম Supabase মোড
**এই জিপ ইতিমদেই আপনার Supabase প্রজেক্টের (riamwalid-tech's Project) সঙ্গে যুক্ত।** `js/config.js`-এ URL আর public anon key বসানো আছে। নিচের ধাপ ৪ (Site URL/Redirect URL) আপনাকে ড্যাশবোর্ডে একবার করে দিতে হবে।

- `js/config.js`-এ কী খালি থাকলে **ডেমো মোড**: অ্যাকাউন্ট শুধু ওই ব্রাউজারে সেভ হয় (পাসওয়ার্ড হ্যাশ করা)। টেস্টের জন্য ঠিক আছে, আসল গ্রাহকের জন্য নয়।
- আসল অ্যাকাউন্টের জন্য Supabase:
  1. supabase.com-এ প্রজেক্ট খুলুন।
  2. Project Settings → API থেকে **Project URL** ও **anon public key** কপি করে `js/config.js`-এ বসান। (`service_role` কী কখনও বসাবেন না।)
  3. Authentication → Providers → Email চালু রাখুন।
  4. Authentication → URL Configuration → **Site URL** আর **Redirect URLs**-এ আপনার সাইটের `account.html`-এর ঠিকানা দিন। এটা ছাড়া ইমেইল কনফার্ম ও পাসওয়ার্ড রিসেট লিঙ্ক ঠিক পেজে ফিরবে না।
  5. ইমেইল কনফার্মেশন চাইলে Authentication → Sign In / Up থেকে Confirm email চালু বা বন্ধ করুন। চালু থাকলে রেজিস্টারের পর গ্রাহক ইমেইলের লিঙ্কে চাপলে নিজে থেকেই লগইন হয়ে যায়।
- রেজিস্টারের সময় নাম Supabase-এ `full_name` হিসেবে সেভ হয়। ব্যবহারকারীরা Authentication → Users-এ দেখা যায়।

## সোশ্যাল লিঙ্ক
`js/config.js`-এর `social` অংশে আপনার লিঙ্ক বসান (ইমেইলের জন্য `mailto:you@example.com`)।

## যা এখনও ডেমো
- Checkout/পেমেন্ট যুক্ত নেই।
- ব্যাগ ও উইশলিস্ট ব্রাউজারে সেভ হয়, অ্যাকাউন্টের সঙ্গে সার্ভারে সিঙ্ক হয় না।
- পণ্যের নাম ও দাম নমুনা।
