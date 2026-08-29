# ⚡️ PixelForge AI — Premium AI Photo & Video Studio

[![Next.js 16](https://img.shields.io/badge/Next.js-16.3-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.2-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Vercel Deployed](https://img.shields.io/badge/Vercel-Live_Production-000000?style=flat-square&logo=vercel)](https://ai-media-studio-flame.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg?style=flat-square)](LICENSE)

> **Live Demo:** [https://ai-media-studio-flame.vercel.app](https://ai-media-studio-flame.vercel.app)

PixelForge AI is a state-of-the-art media studio for photo and video editing powered by artificial intelligence. It features instant background removal, Topaz-inspired super-resolution upscaling, real-time asynchronous job queues, interactive before/after comparison viewers, and a pluggable provider adapter architecture.

---

## ✨ Features

- **🎨 Studio Homepage**: Dark aesthetic with purple/blue gradients, glassmorphism, responsive navigation, and live studio credit tracking.
- **✂️ Photo Background Removal**: High-precision matting engine with interactive checkerboard transparency and custom backdrop color picker.
- **🎬 Video Background Removal**: Temporal frame segmentation with alpha channel compositing.
- **🔍 AI Studio Enhancer (Topaz-Inspired)**:
  - **Photos**: Super-resolution upscaling (2x, 4x, 6x, 8x, 10x), noise reduction, sharpness tuning, and facial geometry reconstruction.
  - **Videos**: Topaz Video AI upscaling (720p HD, 1080p FHD, 2K, 4K) with specialized model presets (Gaia HQ, Proteus, Artemis LQ, Nyx) and audio channel preservation.
- **⏱️ Real-Time Status & Diagnostics (`/jobs/[id]`)**: Live WebSocket/polling status tracker showing progress, execution metrics, specs, interactive comparison sliders, synchronized dual video players, and secure binary downloads.
- **📊 Jobs History Dashboard (`/jobs`)**: Filter and manage past processing tasks by type and status.
- **💳 Credit Ledger & Faucet**: Embedded user credit ledger with pre-flight balance validation and automatic refunds on failed tasks.
- **🔌 Pluggable Provider Architecture**: Server-side provider adapters for Remove.bg, Picsart Topaz Video, and high-fidelity mock engines.

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                              CLIENT UI                                 │
│  • Photo & Video BG Remover   • Topaz Studio Enhancer                  │
│  • Live Progress Stepper      • Interactive Before/After Sliders       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                    NEXT.JS 16 API ROUTE HANDLERS                       │
│  • POST /api/v1/jobs/photo-bg-remove   • POST /api/v1/jobs/photo-enhance│
│  • POST /api/v1/jobs/video-bg-remove   • POST /api/v1/jobs/video-enhance│
│  • GET  /api/v1/jobs/[id]              • GET  /api/v1/jobs/[id]/download│
│  • GET  /api/v1/user/profile           • POST /api/v1/user/credits/topup│
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌──────────────────────┐                          ┌──────────────────────┐
│      JOB QUEUE       │                          │  DATABASE & STORAGE  │
│ • Validates Format   │ ── State & Progress ───→ │ • User & Tx Models   │
│ • Deducts Credits    │                          │ • UploadedFile & Job │
│ • Auto-Refunds       │                          │ • Storage Separation │
└──────────┬───────────┘                          └──────────────────────┘
           │
┌──────────▼─────────────────────────────────────────────────────────────┐
│                       PROVIDER ADAPTER LAYER                           │
│  • PhotoBgRemovalProvider (Remove.bg / Mock)                           │
│  • VideoBgRemovalProvider (Temporal Engine / Mock)                     │
│  • PhotoEnhancementProvider (SuperRes Transformer / Mock)              │
│  • VideoEnhancementProvider (Picsart Topaz Video AI / Mock)            │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+ or 20+
- npm, yarn, or pnpm

### 1. Clone & Install
```bash
git clone https://github.com/bishwajit5788/ai-media-studio.git
cd ai-media-studio
npm install
```

### 2. Configure Environment Variables (Optional)
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

```env
# Optional: Add external API keys (defaults to Mock AI engines if blank)
REMOVEBG_API_KEY=your_remove_bg_key
PICSART_API_KEY=your_picsart_key
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 (App Router, Turbopack)](https://nextjs.org/)
- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/)
- **Backend**: Next.js Route Handlers, Stream Responses, Multipart Form Processing
- **Persistence**: File-backed JSON Database (`lib/db/`) & Pluggable Storage Service (`lib/storage/`)
- **Deployment**: [Vercel](https://vercel.com/) (Hobby Free Tier)

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v1/jobs/photo-bg-remove` | `POST` | Create photo background removal job |
| `/api/v1/jobs/video-bg-remove` | `POST` | Create video background removal job |
| `/api/v1/jobs/photo-enhance` | `POST` | Create photo super-resolution enhancement job |
| `/api/v1/jobs/video-enhance` | `POST` | Create Topaz video upscaling job |
| `/api/v1/jobs/[id]` | `GET` | Retrieve live job status, progress, and URLs |
| `/api/v1/jobs/[id]/download` | `GET` | Securely stream processed or original media |
| `/api/v1/jobs` | `GET` | List user jobs with type and status filters |
| `/api/v1/user/profile` | `GET` | Fetch user profile and credit balance |
| `/api/v1/user/credits/topup` | `POST` | Add studio credits to balance |

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
