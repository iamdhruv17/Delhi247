# Civic Issue Reporting Platform

A full-stack web application designed to simplify the civic complaint process through a guided chat interface and encourage public participation through a reward system.

## Setup Instructions (Run Locally)

### Prerequisites
- Node.js (v18+)
- Local MongoDB installed and running on default port `27017`

### 1. Start the Backend Server

```bash
cd "c:\Antigravity project\server"
npm install
npm start
# Server runs on http://localhost:5000
```
*(Optionally run `npm run dev` if you added a nodemon script)*

### 2. Start the Frontend Client

Open a new terminal window:
```bash
cd "c:\Antigravity project\client"
npm install
npm run dev
# Vite runs usually on http://localhost:5173
```

## Features Complete

1. **Authentication & Roles**: Users can register and login. Admins have a special role (to make a user admin, manually edit the `role` field in your MongoDB database to `'admin'`).
2. **Chat-based complaint interface**: Step-by-step reporting with Location (Map) picking and Photo uploading.
3. **Reward System**:
   - +10 points for a successfully reported complaint.
   - +5 points when verified (status changes to 'Assigned').
   - +10 points when resolved.
4. **Interactive Map**: Location picking for reports, and interactive viewing in the Admin Dashboard.

## Deployment Guidelines

### Backend Deployment (Render / Heroku)
1. Hosted environment variables should include:
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET`
   - `PORT`
2. Connect your Git repository to Render/Heroku selecting the `server` directory as the root if configured via a monorepo structure.
3. For image uploads, switch to a cloud storage provider (like AWS S3 or Cloudinary) instead of local `multer` storage for production, or configure persistent disks if using Render.

### Frontend Deployment (Vercel / Netlify)
1. Connect your Github repository to Vercel.
2. Set the Root Directory to `client`.
3. Set Build command to `npm run build` and publish directory to `dist`.
4. Ensure your frontend makes API calls to your hosted backend URL (replace `http://localhost:5000` with production URL in the frontend Axios logic).
