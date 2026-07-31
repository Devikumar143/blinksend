# BlinkSend — Real-Time QR File Sharing Platform & Developer API 🚀

**BlinkSend** is a production-ready, minimalist full-stack web platform and Developer API Service built for instant file sharing, dynamic high-resolution QR code generation, real-time WebSocket telemetry scan tracking, and direct mobile downloads.

---

## 🌟 Key Features

- ⚡ **Zero-Friction Sharing**: 100% anonymous guest sharing — no mandatory sign-in or account creation required.
- 📁 **Smart Upload Hub**:
  - Drag & drop zone, file browser picker, folder uploads, and direct clipboard paste support (`Ctrl+V`).
  - Real-time progress bar, upload speed calculation (MB/s), remaining time estimation, pause, resume, and cancel options.
  - Custom link expiration timers (`1 hour`, `24 hours`, `7 days`, `30 days`, `Never`).
  - Optional password protection.
- 📱 **Instant Direct Mobile Download**:
  - When scanned with a mobile phone camera, BlinkSend logs live telemetry and automatically initiates the file download stream within **400ms**!
- 🎨 **Minimalist QR Studio**:
  - Vector SVG and high-res PNG QR generation.
  - Custom foreground/background color pickers, quiet zone margins, brand badge overlay, and 1-click print layout.
- 📡 **Bi-Directional WebSocket Telemetry**:
  - Instant uploader toast alerts when someone scans a QR code.
  - Logs scan time, device type, operating system, browser, IP address, and location.
  - **Private Mode Authorization**: Visitors requesting private downloads send real-time alerts to the uploader with **Approve** / **Deny** buttons. Download begins automatically upon approval.
- 🎨 **Minimalist Design System**: Sleek monochrome zinc/slate aesthetic with light/dark theme toggle.
- 🔌 **Developer API & SDK Platform**: Full RESTful API (`/api/v1`) and SDK code snippets for third-party developer integrations.

---

## 🔌 Developer API Service & SDK Documentation (`/api/v1`)

Integrate BlinkSend file upload, QR generation, and real-time telemetry directly into your Node.js, Python, cURL, or Web applications.

### 🔑 Authentication Header
All developer API endpoints require an API Key passed in the `X-API-Key` header or `api_key` query parameter:

```http
X-API-Key: bs_live_YOUR_API_KEY
```

Generate a free API key programmatically or via the **API & SDK** tab on the website interface:

```bash
curl -X POST https://your-domain.com/api/v1/keys/generate
```

---

### 📡 API Endpoints Reference

#### 1. Upload File & Generate QR Token
`POST /api/v1/files/upload`

**Headers:**
`X-API-Key: bs_live_...`

**Form-Data Body Parameters:**
- `file` (File, required): The binary file to upload.
- `shareMode` (string, optional): `"PUBLIC"` (default) or `"PRIVATE"`.
- `expirationOption` (string, optional): `"1h"`, `"24h"`, `"7d"`, `"30d"`, `"never"`.
- `password` (string, optional): Password lock.

**Sample Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "fileId": "file_a1b2c3d4",
    "shareId": "qr-abc123",
    "originalName": "presentation.pdf",
    "mimeType": "application/pdf",
    "sizeBytes": 4850000,
    "shareMode": "PUBLIC",
    "expiresAt": "2026-08-06T14:30:00.000Z",
    "shareUrl": "https://your-domain.com/share/qr-abc123",
    "downloadUrl": "https://your-domain.com/api/files/download/qr-abc123",
    "qrCodeUrl": "https://your-domain.com/api/v1/qr/generate?shareId=qr-abc123",
    "createdAt": "2026-07-30T14:30:00.000Z"
  }
}
```

---

#### 2. Query File Metadata & Scan Telemetry
`GET /api/v1/files/:shareId`

**Headers:** `X-API-Key: bs_live_...`

**Sample Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "fileId": "file_a1b2c3d4",
    "shareId": "qr-abc123",
    "originalName": "presentation.pdf",
    "downloadsCount": 18,
    "scansCount": 42,
    "shareUrl": "https://your-domain.com/share/qr-abc123",
    "downloadUrl": "https://your-domain.com/api/files/download/qr-abc123"
  }
}
```

---

#### 3. Generate Vector SVG or PNG QR Code
`GET /api/v1/qr/generate`

**Query Parameters:**
- `shareId` (string): Unique share ID slug.
- `darkColor` (hex string): Foreground color (e.g. `#09090b`).
- `lightColor` (hex string): Background color (e.g. `#ffffff`).
- `format` (string): `"png"` (stream buffer), `"svg"` (XML), or `"dataurl"` (JSON).

---

#### 4. Fetch Scan Telemetry Records
`GET /api/v1/telemetry/:shareId`

**Headers:** `X-API-Key: bs_live_...`

---

## 💻 Developer SDK Code Examples

### 1. cURL / Terminal
```bash
# Upload File & Get QR Links
curl -X POST https://your-domain.com/api/v1/files/upload \
  -H "X-API-Key: bs_live_YOUR_KEY" \
  -F "file=@/path/to/report.pdf" \
  -F "shareMode=PUBLIC" \
  -F "expirationOption=7d"

# Download QR Vector SVG
curl "https://your-domain.com/api/v1/qr/generate?shareId=YOUR_SHARE_ID&format=svg" -o qr.svg
```

### 2. Node.js / TypeScript
```javascript
import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function shareFile() {
  const form = new FormData();
  form.append('file', fs.createReadStream('./report.pdf'));
  form.append('shareMode', 'PUBLIC');

  const res = await fetch('https://your-domain.com/api/v1/files/upload', {
    method: 'POST',
    headers: {
      'X-API-Key': 'bs_live_YOUR_KEY',
      ...form.getHeaders(),
    },
    body: form,
  });

  const { data } = await res.json();
  console.log('Share URL:', data.shareUrl);
  console.log('QR Image URL:', data.qrCodeUrl);
}

shareFile();
```

### 3. Python (`requests`)
```python
import requests

API_KEY = "bs_live_YOUR_KEY"
URL = "https://your-domain.com/api/v1/files/upload"

files = {'file': open('report.pdf', 'rb')}
headers = {'X-API-Key': API_KEY}
data = {'shareMode': 'PUBLIC', 'expirationOption': '7d'}

response = requests.post(URL, headers=headers, files=files, data=data)
res_data = response.json()

print("Share Link:", res_data['data']['shareUrl'])
print("Direct QR Code:", res_data['data']['qrCodeUrl'])
```

### 4. JavaScript / React (Frontend Integration)
```javascript
async function uploadAndGetQR(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('https://your-domain.com/api/v1/files/upload', {
    method: 'POST',
    headers: {
      'X-API-Key': 'bs_live_YOUR_KEY',
    },
    body: formData,
  });

  const { data } = await res.json();
  return data;
}
```

---

## 🛠️ Local Installation & Development

### 1. Install All Dependencies
```bash
npm run install:all
```

### 2. Start Development Mode
Runs Express backend (Port 5000) and Vite frontend (Port 5173) concurrently:
```bash
npm run dev
```

### 3. Build & Run Production
```bash
npm run build
npm start
```

---

## 🐳 Docker Deployment

Run with Docker Compose:
```bash
cd docker
docker-compose up -d --build
```

---

## ☁️ Free SaaS Cloud Deployment (Render.com)

1. Connect your GitHub repository (`Devikumar143/blinksend`) on Render.com.
2. Set **Build Command**: `npm run install:all && npm run build`
3. Set **Start Command**: `npm start`
4. Set Environment Variable: `NODE_ENV=production`

Render will deploy your app to a permanent public URL!
