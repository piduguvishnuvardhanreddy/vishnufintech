# DEPLOYMENT_GUIDE.md - VISHNU FinTech

This guide outlines step-by-step instructions for deploying the **VISHNU FinTech** application to production.

---

## 1. Backend Deployment (Node.js Express API)

Since the backend is an Express server, the easiest way to deploy it is using **Render** or **Railway**. We will use **Render** for this guide:

### Step-by-Step Render Deployment:
1.  **Push to GitHub**: Make sure your project is pushed to a GitHub repository.
2.  **Create Render Web Service**:
    *   Sign in to [Render](https://render.com/).
    *   Click **New +** and select **Web Service**.
    *   Connect your GitHub repository.
3.  **Configure Settings**:
    *   **Name**: `vishnu-fintech-api`
    *   **Environment**: `Node`
    *   **Root Directory**: `server` (Important: this tells Render to run commands inside the `server/` subfolder)
    *   **Build Command**: `npm install`
    *   **Start Command**: `npm start`
    *   **Plan**: `Free`
4.  **Add Environment Variables**:
    Under the **Environment** tab, click **Add Environment Variable** and populate the keys from your `server/.env` file:
    *   `PORT` = `3001`
    *   `SUPABASE_URL` = `https://vztelawlundezfxnygpw.supabase.co`
    *   `SUPABASE_SERVICE_ROLE_KEY` = `YOUR_SUPABASE_SERVICE_ROLE_KEY`
    *   `GEMINI_API_KEY` = `YOUR_GOOGLE_AI_STUDIO_API_KEY`
5.  **Deploy**: Click **Deploy Web Service**. Render will build and deploy the API, providing you with a live URL (e.g., `https://vishnu-fintech-api.onrender.com`).

---

## 2. Frontend Deployment (React + Vite)

The frontend is a static Vite build which is best suited for hosting on **Vercel** or **Netlify**:

### Step-by-Step Vercel Deployment:
1.  **Configure Vercel CLI**:
    Open a terminal in the project root directory (not the `server/` folder) and run:
    ```bash
    npx vercel
    ```
2.  **Follow Command Prompts**:
    *   Log in if required.
    *   Set up and deploy? **Yes**
    *   Link to existing project? **No**
    *   Project name: `vishnu-fintech`
    *   Directory: `./`
    *   Want to override settings? **No**
3.  **Add Environment Variables in Vercel**:
    Once the project configuration is created in Vercel, go to your **Vercel Dashboard** -> **Project Settings** -> **Environment Variables**, and add:
    *   `VITE_SUPABASE_URL` = `https://vztelawlundezfxnygpw.supabase.co`
    *   `VITE_SUPABASE_ANON_KEY` = `YOUR_SUPABASE_ANON_PUBLIC_KEY`
    *   `VITE_BACKEND_URL` = `https://your-deployed-render-url.onrender.com` *(Replace this with the live Render backend URL from Step 1)*
4.  **Redeploy**:
    Run the deployment command again to build the site with the active production variables:
    ```bash
    npx vercel --prod
    ```

Your React frontend is now live on a global CDN and securely communicating with your hosted Express backend server!
