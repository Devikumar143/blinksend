# QRShare — Real-Time QR File Sharing Platform 🚀

**QRShare** is a production-ready, modern full-stack web platform built for instant file sharing, dynamic high-resolution QR code customization, live WebSocket scan tracking telemetry, and uploader authorization controls (Public & Private modes).

Designed with a sleek **Glassmorphism design aesthetic**, vibrant dark/light mode, mobile-first responsive layout, and robust security architecture.

---

## Key Features ✨

- **Upload Hub**:
  - Drag & Drop zone, File picker, Folder tree drop, and Clipboard paste support (`Ctrl+V`).
  - Real-time chunked upload progress, speed calculation (MB/s), remaining time estimation, pause, resume, and cancel options.
  - Custom expiration timers: `1 hour`, `24 hours`, `7 days`, `30 days`, `Never`.
  - Password protection & access code locks.

- **QR Studio**:
  - Instant high-res Canvas & SVG QR generation.
  - Live foreground/background color customizer, margin controls, and center brand badge overlay.
  - 1-click PNG/SVG download & Print view layout.

- **Real-Time WebSocket Scan Tracking**:
  - Instant uploader toast notifications whenever someone scans a QR code.
  - Telemetry breakdown: Scan timestamp, device, OS, browser, IP, and approximate location.
  - **Private Mode Authorization**: In Private Mode, scanning triggers a real-time request toast to the uploader with **Approve** / **Deny** buttons. Download starts only upon approval!

- **File & Storage Management**:
  - Pluggable storage architecture (`Local`, `AWS S3`, `Cloudflare R2`, `MinIO`).
  - File search, category filtering, pin, favorite, rename, extend expiration, and delete options.

- **Analytics & Admin Dashboard**:
  - Live charts for uploads, downloads, bandwidth, device distribution, top files, and server audit logs.

---

## Tech Stack 🛠️

- **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Socket.io-client, Lucide Icons, Framer Motion, qrcode.react, canvas-confetti.
- **Backend**: Node.js, Express, TypeScript, Socket.io, Multer, Helmet, Rate Limiter, Jsonwebtoken, Bcrypt.
- **DevOps**: Docker, Docker Compose, Vitest.

---

## Getting Started 🚀

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Start Development Servers
Runs both Express backend (Port 5000) and Vite frontend (Port 5173) concurrently:
```bash
npm run dev
```

### 3. Build & Run Production
```bash
npm run build
npm start
```

### 4. Docker Deployment
```bash
cd docker
docker-compose up --build
```

---

## API Documentation 📖
See full OpenAPI 3.0 specification in [`docs/openapi.json`](file:///c:/Users/JEDEVIKUMAR/OneDrive/Desktop/BlinkSend/docs/openapi.json).
