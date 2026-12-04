# Google Gemini Web Share Image Generator

Turn highlighted passages, code snippets, or full conversations on Google Gemini into crisp 2x PNG images.  
100% processed locally in your browser—no conversation data ever leaves your device.

## 🎯 Two Ways to Share

### 1. Quote Card (Selected Text & Code)
Emphasizes your highlighted text while softly fading surrounding context with a subtle quote watermark. Automatically preserves rich formatting for tables, lists, inline code, and code blocks—rendering code in the exact same monospace font used on the Gemini webpage.

<img src="https://i.ibb.co/Z6XFwbS5/image.png" alt="Quote Card Demo" width="520">

### 2. Long Image (Full Chat)
Pick exact conversation turns to export while keeping headings, blockquotes, rounded tables, code blocks, and images intact.

<img src="https://i.ibb.co/Kzw9gFBx/image.png" alt="Full Chat Demo" width="520">

## ✨ Highlights

- **Merged into Native UI**  
  Sits right inside Gemini's native **"Ask Gemini"** highlight pill, matching light and dark themes with zero overlapping popups.

- **Expandable Floating Capsule & Right-Click Menu**  
  Hover over the circular floating button at the bottom-right corner to extend a quick-action capsule with a single-icon Dark / Light share theme toggle and a `×` hide button. When hidden, you can still create share images or restore the floating button anytime via the Tampermonkey right-click menu.

- **Fully Customizable Layout & Native Code Font**  
  Adjust card width (`320–720px`) and font size (`12–24px`), use your browser's default font or specify any local font, and keep code snippets in Gemini's native monospace font. Preferences are saved automatically.

- **Clean, Single Metadata Bar**  
  Combines the official **Google Gemini** logo, date, and AI disclaimer into one compact bar—place it at the top, bottom, or hide it completely.

- **Zero Lag on Long Chats**  
  Lightweight DOM observation ensures smooth scrolling and zero frame drops even during live AI streaming.

## 📖 Quick Start

1. **Quote Card**: Highlight any text or code on `gemini.google.com` → click **Share Image** in the pill menu.
2. **Full Chat**: Click the circular **Create Share Image** icon button at the bottom-right corner (or hover it to toggle Dark / Light share theme or hide the button) → check the turns you want.
3. Adjust layout settings on the left with live preview, then click **Copy to Clipboard** or the **Download PNG** icon button next to it.

## 🔒 Permission Note

- `GM_xmlhttpRequest` is used strictly during PNG export to inline the Google Gemini logo, reply images, and web monospace fonts into data URLs (bypassing browser CORS restrictions on canvas export). If prompted on first export, click **Always allow**.
- `GM_registerMenuCommand` / `GM_unregisterMenuCommand` provide the Tampermonkey right-click menu options (**Create Share Image** and **Show / Hide Floating Button**).
