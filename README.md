# 🚀 GABUT TOOLS v2.0

![Gabut Tools Badge](https://img.shields.io/badge/GABUT-TOOLS%20v2.0-8b5cf6?style=for-the-badge&logo=rocket)
![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![NodeJS](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Aesthetics-Neobrutalism-000000?style=for-the-badge)

**The Ultimate Creative Toolkit & Media Downloader for Modern Creators.**  
Simple, Fast, and Brutally Efficient.

---

## 📖 About The Project

**Gabut Tools** is an all-in-one web application designed to help digital creators, social media managers, and developers streamline their workflow. Whether you need to download a video without a watermark, upscale an old photo, remove backgrounds, or process bulk images, Gabut Tools has you covered.

Built with a **Neobrutalism** design language, it prioritizes usability, speed, and a premium "hacker-aesthetic" feel.

### ✨ Key Features

#### 🎬 Universal Media Downloader
*   **Multi-Platform Support**: Download videos from **YouTube, TikTok (No Watermark), Instagram, Facebook, and Twitter/X**.
*   **Audio Extraction**: Convert video links directly to **MP3**.
*   **Smart Metadata**: Automatically fetches thumbnails, titles, and author info before downloading.

#### 🛠️ Creative Tools Suite
*   **✂️ Background Remover**: AI-powered instant background removal (Client-side & Bulk).
*   **🖼️ Image Upscaler**: High-quality 2x/4x upscaling using **Lanczos3** resampling (Server-side).
*   **📸 Web Screenshot**: Capture full-page screenshots or OG Images from any URL using a robust **Puppeteer** backend.
*   **📦 Bulk Master**: Process ZIP files containing 50+ images at once (Convert formats, Upscale, Remove BG).
*   **🎨 Sticker Maker**: Create transparent stickers with outlines and text.
*   **📹 Video Compressor**: Reduce video size for WhatsApp/Discord sharing.
*   **🌊 Watermark Tool**: Add custom text/logo watermarks to protect your content.

#### 🔌 Powerful Backend API
*   Full REST API available for integration.
*   **Neobrutalism API Docs**: Interactive documentation included at `/api/docs`.
*   **Proxy System**: Built-in image proxy to bypass CORS restrictions.

---

## 🏗️ Tech Stack

### Frontend (Client)
*   **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **Styling**: Pure CSS (Custom Variables, Glassmorphism, Neobrutalism).
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Libraries**: `jszip`, `file-saver`, `@imgly/background-removal`, `@ffmpeg/ffmpeg` (WASM).

### Backend (Server)
*   **Runtime**: [Node.js](https://nodejs.org/)
*   **Framework**: [Express.js](https://expressjs.com/)
*   **Core Modules**:
    *   `puppeteer`: For headless browsing and screenshots.
    *   `sharp`: For high-performance image processing (upscaling).
    *   `axios` & `cheerio`: For web scraping and metadata extraction.
    *   `fluent-ffmpeg`: For server-side media conversion (optional).

---

## ⚡ Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites
*   Node.js (v18 or higher recommended)
*   NPM or Yarn

### 📥 Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/dwica2004/gabut-tools.git
    cd gabut-tools
    ```

2.  **Install Dependencies**
    *(This installs dependencies for both Frontend and Backend)*
    ```bash
    # Install Root/Frontend dependencies
    npm install

    # Install Backend dependencies
    cd server
    npm install
    cd ..
    ```

### 🚀 Running the App

You need to run both the Frontend and Backend servers.

1.  **Start the Backend Server** (Terminal 1)
    ```bash
    node server/app.js
    ```
    *Server will start at `http://localhost:3000`*

2.  **Start the Frontend Dev Server** (Terminal 2)
    ```bash
    npm run dev
    ```
    *Client will run at `http://localhost:5173`*

3.  **Open in Browser**
    Go to `http://localhost:5173` to use the app!

---

## 🔌 API Documentation

The project comes with a beautiful API Documentation page.
Once the server is running, visit:

👉 **[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

### Example Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/info?url=...` | Get video/web metadata |
| `POST` | `/api/download` | Download media link |
| `POST` | `/api/upscale` | Upscale image (Base64) |
| `POST` | `/api/screenshot` | Capture website screenshot |

---

## 📂 Project Structure

```
gabut-tools/
├── public/              # Static assets
├── server/              # Backend Express App
│   ├── controllers/     # Logic (Download, Info, Upscale, Screenshot)
│   ├── routes/          # API Route Definitions
│   └── app.js           # Server Entry Point
├── src/                 # Frontend React App
│   ├── assets/          # Images/Icons
│   ├── components/      # Reusable UI (Navbar, Cards)
│   ├── pages/           # Main Pages (Home, Downloader, Tools)
│   ├── App.jsx          # Router Setup
│   └── index.css        # Global Variables & Reset
├── vite.config.js       # Vite Configuration (Proxy setup)
└── package.json         # Dependencies & Scripts
```

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📝 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  Made with ❤️ and lots of ☕ by <b>Pongo & Antigravity</b>
</p>
