# Gemini Web Share Image Generator

Turn highlighted passages or full conversations on Google Gemini into crisp 2x PNG images.  
100% processed locally in your browser—no conversation data ever leaves your device.

## 🎯 Two Ways to Share

### 1. Quote Card (Selected Text)
Emphasizes your highlighted text while softly fading surrounding context with a subtle quote watermark. Automatically preserves rich formatting if your selection contains tables, lists, or code blocks.

<img src="https://i.ibb.co/Z6XFwbS5/image.png" alt="Quote Card Demo" width="520">

### 2. Long Image (Full Chat)
Pick exact conversation turns to export while keeping headings, blockquotes, rounded tables, code blocks, and images intact.

<img src="https://i.ibb.co/Kzw9gFBx/image.png" alt="Full Chat Demo" width="520">

## ✨ Highlights

- **Merged into Native UI**  
  Sits right inside Gemini's native **"Ask Gemini"** highlight pill, matching light and dark themes with zero overlapping popups.

- **Fully Customizable Layout**  
  Switch between Dark / Light themes, adjust card width (`320–720px`) and font size (`12–24px`), and use your browser's default font or specify any local font. Preferences are saved automatically.

- **Clean, Single Metadata Bar**  
  Combines the official Gemini logo, date, AI disclaimer, and optional QR code into one compact bar—place it at the top, bottom, or hide it completely.

- **Zero Lag on Long Chats**  
  Lightweight DOM observation ensures smooth scrolling and zero frame drops even during live AI streaming.

## 📖 Quick Start

1. **Quote Card**: Highlight any text on `gemini.google.com` → click **Share Image** in the pill menu.
2. **Full Chat**: Click **Share Long Image** at the bottom-right corner → check the turns you want.
3. Adjust layout settings on the left with live preview, then click **Download PNG** or **Copy Image**.

## 🔒 Permission Note

`GM_xmlhttpRequest` is used strictly during PNG export to convert the Gemini logo and reply images into data URLs (bypassing browser CORS restrictions on canvas export). If prompted on first export, click **Always allow**.
