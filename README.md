<p align="center">
  <img src="https://online-project-images.s3.us-east-2.amazonaws.com/masterclass/MasterClass+Logo-1.svg" height="65%" width="65%" alt="FlashCards Logo"/>
</p>

<div align="center" id="toc">
  <ul style="list-style: none">
    <summary>
      <h1>MasterClass</h1>
    </summary>
  </ul>
</div>

<div align="center">

[![Built With](https://img.shields.io/badge/Built_with-Next.js_App_Router-blue)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![Auth](https://img.shields.io/badge/Auth-Clerk-blue)](https://clerk.com/)
[![Database](https://img.shields.io/badge/Database-Convex-blue)](https://convex.dev)
[![Emails](https://img.shields.io/badge/Emails-Resend-blue)](https://resend.com/)
[![Rate Limiting](https://img.shields.io/badge/Rate_Limiting-Upstash-blue)](https://upstash.com/)
[![Payments](https://img.shields.io/badge/Payments-Stripe-blue)](https://stripe.com/)

[![Version](https://img.shields.io/badge/version-10.0.0-blue.svg)](https://github.com/Isaiahpeoples/MasterClass)
[![Maintenance](https://img.shields.io/badge/Maintained-yes-brightgreen.svg)](https://github.com/Isaiahpeoples/MasterClass/graphs/commit-activity)
[![Live](https://img.shields.io/badge/Live-Demo-brightgreen)](https://master-class.dev/)

</div>
<br/>

## 🛍️ Project Overview
This project is a **full-stack course platform** showcasing how to integrate **Stripe Payments** with **Next.js App Router**. 
This e-commerce application can serve as a **boilerplate** for quickly integrating one-time payments, subscriptions, and billing portals.

<br/>

## 🚀 Technologies Used
| Technology         | Description |
|--------------------|-------------|
| **Next.js App Router** | ⚡ React framework for server-side rendering and full-stack apps. |
| **React 18**       | ⚛️ UI library for interactive components. |
| **Tailwind CSS + CDN** | 🎨 Utility-first styling for responsive design. |
| **Shadcn UI**      | 🧩 Accessible, prebuilt UI components. |
| **Clerk**          | 🔐 Authentication and user management. |
| **Convex**         | ⚡ Real-time backend and database. |
| **Stripe**         | 💳 Handles payments, subscriptions, and billing portals. |
| **Resend**         | 📧 Transactional email service (welcome, purchase, subscription confirmations). |
| **Upstash**        | 🚦 Rate limiting to prevent abuse and malicious requests. |

<br/>

## 📸 Project Screenshot
<div align="center">
<img src="https://online-project-images.s3.us-east-2.amazonaws.com/masterclass/masterclass-1.png"  height="95%" width="95%" alt="MasterClass Logo"/>
</div>

*A full-stack course platform with payments, subscriptions, and billing management.*

<br/>

## 📑 Key Features
- 💳 **One-Time Payments** — Sell courses securely via Stripe Checkout.  
- 📅 **Subscriptions** — Pro plan with monthly and yearly billing.  
- 🧾 **Billing Portal** — Customers can update payment methods, cancel plans, or view invoices.  
- 📧 **Email Automation** — Welcome, purchase, and subscription emails via Resend.  
- 🚦 **Rate Limiting** — Secure APIs against abuse with Upstash.  
- 🔐 **Authentication** — Clerk login, profile management, and secure sessions.  
- ✨ **Demo User** — One-click sign-in for a preconfigured Clerk account that can complete test purchases.
- 📱 **Responsive UI** — Tailored for mobile, tablet, and desktop users.  

<br/>

## 🔧 Installation & Setup 🔧
1. **Clone the repository**:
```bash
git clone https://github.com/Isaiahpeoples/MasterClass.git
cd MasterClass
```

2. **Install dependencies**:
```bash
npm install
```

3. **Environment variables: Configure the .env file with the following keys**:

```js
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_MONTHLY_PRICE_ID=
STRIPE_YEARLY_PRICE_ID=

# Convex
CONVEX_DEPLOYMENT=
NEXT_PUBLIC_CONVEX_URL=
CONVEX_SERVER_SECRET=

# Resend (Emails)
RESEND_API_KEY=
RESEND_FROM_EMAIL="MasterClass <no-reply@master-class.dev>"
EMAIL_APP_URL=https://master-class.dev

# Upstash (Rate Limiting)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_DEMO_USER_EMAIL=demo@masterclass.dev
DEMO_USER_EMAIL=demo@masterclass.dev
```

The same Stripe, Redis, Clerk webhook, `CONVEX_SERVER_SECRET`, and app URL values also need to be set in the Convex dashboard, because checkout and webhooks run in Convex.

Use `http://localhost:3001` locally when port 3000 is already in use. Before a production deploy, set `NEXT_PUBLIC_APP_URL` to `https://master-class.dev` in both the Next.js host and the Convex dashboard. The older `master-class.fun` hostname is not serving the app.

4. **Start Convex and the development server**:
```bash
npx convex dev
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

### Webhooks
Point Clerk at the Convex HTTP endpoint:

```text
https://<your-deployment>.convex.site/clerk-webhook
```

For local Stripe testing, forward events to the Next.js route:

```bash
stripe listen --forward-to localhost:3001/api/webhooks/stripe
```

In production, you can send Stripe events to either:

```text
https://master-class.dev/api/webhooks/stripe
https://<your-deployment>.convex.site/stripe-webhook
```

Use the matching webhook signing secret for whichever endpoint you choose.

### Demo account
Click **Demo User** in the navbar. The app creates or reuses a Clerk user at `demo@masterclass.dev`, signs that user in, and attaches a Stripe test payment method. Demo enrollments and Pro plans then complete in Stripe test mode without opening the card form. Because that demo inbox is shared, checkout asks for an optional personal email and sends the confirmation there through Resend.

After a demo or paid enrollment, open a course and use **Start Course** to launch the player, lesson list, and downloadable materials.

<br/>

## 📂 Project Structure 📂

- **/app: Next.js App Router routes and API handlers**

- **/components: Reusable UI and form components**

- **/lib: Utility functions (Stripe, email, auth helpers)**

- **/convex: Convex functions for database logic**

- **/public: Static assets and images**

<br/>

## 📌 Learn More 📌

To learn more about the technologies used in this project:

- [Next.js Documentation](https://nextjs.org/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Stripe Documentation](https://stripe.com/docs)
- [Convex Documentation](https://docs.convex.dev)
- [Resend Documentation](https://resend.com/docs)
- [Upstash Documentation](https://upstash.com/docs)

<br/>

## 🌐 Live Demo

Check out the live version:  
👉 [MasterClass Live Demo](https://master-class.dev/)

<br/>

### ⭐️ Support ⭐️
If you found this project helpful or interesting, please give it a ⭐️! Your support helps to grow the project and boosts visibility. Thank you!
