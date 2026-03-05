# jesperのai 聊天機器人

這是一個為 jesper 打造的專屬 AI 聊天機器人，基於 Google Gemini 3.0 Flash 模型構建。

## ✨ 特色

*   **專屬人格**：AI 知道自己是「jesperのai」，語氣專業且友善。
*   **繁體中文優化**：預設使用繁體中文進行對話。
*   **現代化介面**：極簡設計，支援 Markdown 語法渲染（程式碼高亮、列表等）。
*   **對話管理**：支援多個對話視窗，可隨時切換或刪除。
*   **響應式設計**：在桌面和行動裝置上都能流暢使用。

## 🚀 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 設定環境變數

請將 `.env.example` 複製為 `.env`，並填入您的 Google Gemini API Key：

```bash
cp .env.example .env
```

編輯 `.env` 檔案：

```env
GEMINI_API_KEY="您的_GEMINI_API_KEY"
```

### 3. 啟動開發伺服器

```bash
npm run dev
```

開啟瀏覽器並訪問 `http://localhost:3000` 即可開始使用。

## 🛠️ 技術棧

*   **前端框架**：React 19 + Vite
*   **樣式庫**：Tailwind CSS 4.0
*   **動畫效果**：Motion (framer-motion)
*   **AI 模型**：Google Gemini 3.0 Flash (@google/genai)
*   **圖標庫**：Lucide React

## 📝 授權

MIT License
