// ==UserScript==
// @name              Google Gemini Web Share Image Generator (Quote Cards & Long Screenshots)
// @name:zh-TW        Google Gemini 網頁版對話與選取文字分享圖工具
// @name:zh-CN        Google Gemini 网页版对话与划词分享图生成
// @name:en           Google Gemini Web Share Image Generator (Quote Cards & Long Screenshots)
// @namespace         https://gemini.google.com/
// @version           2.7.2
// @description       Seamlessly integrates into Gemini's native "Ask Gemini" highlight pill to create quote cards from selected text or long screenshots of full chats. Preserves native code font, customizable width, font size, font, theme, and metadata bar—100% local & lag-free.
// @description:zh-TW 與 Gemini 原生「問問 Gemini」無縫合併為單一膠囊選單，反白文字即可建立摘錄分享卡，也支援整段對話長圖；保留網頁原生等寬程式碼字型，懸浮按鈕支援單圖示切換深淺主題與右鍵選單控制，流暢不延遲
// @description:zh-CN 与 Gemini 原生「问问 Gemini」无缝合并为单一胶囊菜单，划词即可生成金句分享卡，也支持整段对话长图；保留网页原生等宽代码字体，悬浮按钮支持单图标切换深浅主题与右键菜单控制，流畅零卡顿
// @description:en    Seamlessly integrates into Gemini's native "Ask Gemini" highlight pill to create quote cards from selected text or long screenshots of full chats. Preserves native code font, customizable width, font size, font, theme, and metadata bar—100% local & lag-free.
// @author            Nikola
// @license           MIT
// @match             https://gemini.google.com/*
// @grant             GM_xmlhttpRequest
// @grant             GM_registerMenuCommand
// @grant             GM_unregisterMenuCommand
// @icon              https://www.gstatic.com/lamda/images/gemini_sparkle_aurora_33f86dc0c0257da337c63.svg
// @connect           *
// @run-at            document-idle
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID = 'gemini-share-img-fab';
  const HIDE_PROMPT_ID = 'gemini-share-hide-fab-modal';
  const SEL_BTN_ID = 'gemini-share-sel-popover';
  const NATIVE_BTN_ATTR = 'data-gemini-share-injected';
  const MERGED_MENU_ATTR = 'data-gemini-share-merged';
  const MERGED_STYLE_ID = 'gemini-share-merged-menu-style';
  const MODAL_ID = 'gemini-share-img-modal';
  const STORAGE_KEY = 'gemini_share_card_prefs_v2';
  const GEMINI_LOGO_URL = 'https://www.gstatic.com/lamda/images/gemini_sparkle_aurora_33f86dc0c0257da337c63.svg';
  const FALLBACK_MONO_FONT =
    "'Google Sans Mono', 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace";

  // ===== 多語系字典（自動依頁面／瀏覽器語系切換） =====
  const I18N = {
    'zh-TW': {
      fabAria: '產生分享圖',
      fabHideAria: '隱藏懸浮按鈕',
      themeToggleDarkAria: '目前為深色分享圖主題（點擊切換為淺色）',
      themeToggleLightAria: '目前為淺色分享圖主題（點擊切換為深色）',
      themeSwitchedDark: '分享圖已切換為深色主題',
      themeSwitchedLight: '分享圖已切換為淺色主題',
      hidePromptTitle: '隱藏懸浮按鈕',
      hidePromptBody:
        '隱藏後，隨時可在網頁按右鍵開啟 Tampermonkey 選單，點選「產生分享圖」或「顯示懸浮按鈕」讓按鈕再次出現。',
      hidePromptCancel: '取消',
      hidePromptConfirm: '確定隱藏',
      fabHiddenToast: '已隱藏懸浮按鈕（可從右鍵 Tampermonkey 選單重新顯示）',
      fabShownToast: '已顯示懸浮按鈕',
      menuCreateShare: '產生分享圖',
      menuShowFab: '顯示懸浮按鈕',
      menuHideFab: '隱藏懸浮按鈕',
      shareImg: '分享圖片',
      shareImgAria: '將選取文字建立為分享圖片',
      modalTitle: '分享圖片設定',
      modeSelection: '選取文字',
      modeTurns: '完整對話',
      cardWidth: '卡片寬度',
      fontSize: '文字大小',
      fontLabel: '字型（選填）',
      fontPlaceholder: '留空使用瀏覽器預設字型',
      metaPosLabel: 'Logo 與時間資訊位置',
      posTop: '放在上方',
      posBottom: '放在下方',
      posNone: '不顯示',
      showLogo: '顯示 Google Gemini Logo',
      showDateInfo: '顯示日期與 AI 聲明',
      contextHighlight: '前後文淡出＋重點突顯（摘錄樣式）',
      selectTurns: (n) => `選擇對話（共 ${n} 段）`,
      selectAll: '全選',
      selectLast: '僅最後一段',
      aiReplyFallback: '（AI 回覆）',
      emptySelectionHint: '請在左側至少勾選一段對話',
      noContentToast: '目前頁面找不到可分享的對話或選取文字',
      downloadBtn: '下載 PNG 圖片',
      copyBtn: '複製圖片到剪貼簿',
      generating: '處理中…',
      downloadedToast: '已下載 PNG 圖片',
      copiedToast: '已複製圖片到剪貼簿',
      failedToast: '圖片產生失敗，請稍後再試',
      datePrefixSelection: '摘錄於',
      datePrefixTurns: '建立於',
      aiDisclaimer: '回答由 AI 產生，僅供參考',
      filePrefixSelection: '摘錄',
      filePrefixTurns: '對話',
    },
    'zh-CN': {
      fabAria: '生成分享图',
      fabHideAria: '隐藏悬浮按钮',
      themeToggleDarkAria: '当前为深色分享图主题（点击切换为浅色）',
      themeToggleLightAria: '当前为浅色分享图主题（点击切换为深色）',
      themeSwitchedDark: '分享图已切换为深色主题',
      themeSwitchedLight: '分享图已切换为浅色主题',
      hidePromptTitle: '隐藏悬浮按钮',
      hidePromptBody:
        '隐藏后，随时可在网页按右键打开 Tampermonkey 菜单，点击「生成分享图」或「显示悬浮按钮」让按钮再次出现。',
      hidePromptCancel: '取消',
      hidePromptConfirm: '确定隐藏',
      fabHiddenToast: '已隐藏悬浮按钮（可从右键 Tampermonkey 菜单重新显示）',
      fabShownToast: '已显示悬浮按钮',
      menuCreateShare: '生成分享图',
      menuShowFab: '显示悬浮按钮',
      menuHideFab: '隐藏悬浮按钮',
      shareImg: '分享图片',
      shareImgAria: '将选中文字生成分享图片',
      modalTitle: '分享图片设置',
      modeSelection: '划词摘录',
      modeTurns: '完整对话',
      cardWidth: '卡片宽度',
      fontSize: '文字大小',
      fontLabel: '字体（选填）',
      fontPlaceholder: '留空使用浏览器默认字体',
      metaPosLabel: 'Logo 与时间信息位置',
      posTop: '置于顶部',
      posBottom: '置于底部',
      posNone: '不显示',
      showLogo: '显示 Google Gemini Logo',
      showDateInfo: '显示日期与 AI 声明',
      contextHighlight: '上下文淡出＋重点高光（金句样式）',
      selectTurns: (n) => `选择对话（共 ${n} 轮）`,
      selectAll: '全选',
      selectLast: '仅最后一轮',
      aiReplyFallback: '（AI 回复）',
      emptySelectionHint: '请在左侧至少勾选一轮对话',
      noContentToast: '当前页面未找到可分享的对话或选中文字',
      downloadBtn: '下载 PNG 图片',
      copyBtn: '复制图片到剪贴板',
      generating: '生成中…',
      downloadedToast: '已下载 PNG 图片',
      copiedToast: '已复制图片到剪贴板',
      failedToast: '图片生成失败，请稍后重试',
      datePrefixSelection: '摘录于',
      datePrefixTurns: '生成于',
      aiDisclaimer: '回答由 AI 生成，仅供参考',
      filePrefixSelection: '摘录',
      filePrefixTurns: '对话',
    },
    en: {
      fabAria: 'Create Share Image',
      fabHideAria: 'Hide floating button',
      themeToggleDarkAria: 'Share theme: Dark (click to switch to Light)',
      themeToggleLightAria: 'Share theme: Light (click to switch to Dark)',
      themeSwitchedDark: 'Share image theme: Dark',
      themeSwitchedLight: 'Share image theme: Light',
      hidePromptTitle: 'Hide Floating Button',
      hidePromptBody:
        'Once hidden, right-click anywhere on the page and open the Tampermonkey menu to select "Create Share Image" or "Show Floating Button" at any time.',
      hidePromptCancel: 'Cancel',
      hidePromptConfirm: 'Hide Button',
      fabHiddenToast: 'Floating button hidden (restore anytime via Tampermonkey right-click menu)',
      fabShownToast: 'Floating button restored',
      menuCreateShare: 'Create Share Image',
      menuShowFab: 'Show Floating Button',
      menuHideFab: 'Hide Floating Button',
      shareImg: 'Share Image',
      shareImgAria: 'Create shareable image from selected text',
      modalTitle: 'Share Image Settings',
      modeSelection: 'Selected Text',
      modeTurns: 'Full Chat',
      cardWidth: 'Card Width',
      fontSize: 'Font Size',
      fontLabel: 'Font (Optional)',
      fontPlaceholder: 'Leave blank for browser default',
      metaPosLabel: 'Logo & Timestamp Position',
      posTop: 'Top',
      posBottom: 'Bottom',
      posNone: 'Hide',
      showLogo: 'Show Google Gemini Logo',
      showDateInfo: 'Show Date & AI Disclaimer',
      contextHighlight: 'Faded context & highlighted quote',
      selectTurns: (n) => `Select Turns (${n} total)`,
      selectAll: 'All',
      selectLast: 'Latest',
      aiReplyFallback: '(AI Reply)',
      emptySelectionHint: 'Select at least one turn on the left',
      noContentToast: 'No shareable chat or selected text found',
      downloadBtn: 'Download PNG',
      copyBtn: 'Copy to Clipboard',
      generating: 'Exporting…',
      downloadedToast: 'PNG downloaded',
      copiedToast: 'Image copied to clipboard',
      failedToast: 'Export failed, please try again',
      datePrefixSelection: 'Excerpted on',
      datePrefixTurns: 'Created on',
      aiDisclaimer: 'AI-generated response, for reference only',
      filePrefixSelection: 'Excerpt',
      filePrefixTurns: 'Chat',
    },
  };

  function detectLocale() {
    const raw = (document.documentElement.lang || navigator.language || 'en').toLowerCase();
    if (raw.startsWith('zh')) {
      if (raw.includes('tw') || raw.includes('hk') || raw.includes('mo') || raw.includes('hant')) {
        return 'zh-TW';
      }
      return 'zh-CN';
    }
    return 'en';
  }

  const T = I18N[detectLocale()] || I18N.en;

  const DEFAULT_PREFS = {
    themeKey: 'dark',
    metaPosition: 'bottom', // 'top' | 'bottom' | 'none'
    showLogo: true,
    showDateInfo: true,
    cardWidth: 440,
    fontSize: 15,
    customFont: '',
    contextHighlight: true,
    fabHidden: false,
  };

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return { ...DEFAULT_PREFS, ...saved };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  let saveTimer = null;
  function savePrefsImmediate(prefs) {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function savePrefsDebounced(prefs) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => savePrefsImmediate(prefs), 300);
  }

  const THEMES = {
    dark: {
      cardBg: '#16171a',
      metaBg: '#16171a',
      text: '#e5e7eb',
      strong: '#ffffff',
      highlight: '#ffffff',
      fadedText: 'rgba(229, 231, 235, 0.28)',
      quoteMark: 'rgba(255, 255, 255, 0.055)',
      muted: '#8b8e95',
      divider: '#282a30',
      userBg: '#2b2d33',
      userText: '#f3f4f6',
      quoteBorder: '#4b4e57',
      quoteText: '#d1d5db',
      tableWrapBg: '#121316',
      tableHeaderBg: '#1c1e22',
      tableBorder: '#2a2c32',
      codeBg: '#0d1017',
      codeHeaderBg: '#161b24',
      codeBorder: '#262d3d',
      codeText: '#e6edf3',
      codeLineNum: 'rgba(139, 148, 158, 0.48)',
      codeBadgeBg: 'rgba(255, 255, 255, 0.06)',
      codeBadgeText: '#9ca3af',
      syntax: {
        comment: '#7d8590',
        string: '#a5d6ff',
        keyword: '#ff7b72',
        func: '#d2a8ff',
        flag: '#ffa657',
        number: '#79c0ff',
        variable: '#7ee787',
        operator: '#ff7b72',
        key: '#79c0ff',
        placeholder: '#f2cc60',
      },
      inlineCodeBg: '#26282e',
      link: '#8ab4f8',
    },
    light: {
      cardBg: '#ffffff',
      metaBg: '#ffffff',
      text: '#1f2937',
      strong: '#111827',
      highlight: '#111827',
      fadedText: 'rgba(31, 41, 55, 0.28)',
      quoteMark: 'rgba(17, 24, 39, 0.055)',
      muted: '#6b7280',
      divider: '#e5e7eb',
      userBg: '#eef2ff',
      userText: '#1e293b',
      quoteBorder: '#cbd5e1',
      quoteText: '#4b5563',
      tableWrapBg: '#f9fafb',
      tableHeaderBg: '#f3f4f6',
      tableBorder: '#e5e7eb',
      codeBg: '#f6f8fa',
      codeHeaderBg: '#edf1f5',
      codeBorder: '#d8dee6',
      codeText: '#24292f',
      codeLineNum: 'rgba(87, 96, 106, 0.5)',
      codeBadgeBg: 'rgba(15, 23, 42, 0.06)',
      codeBadgeText: '#57606a',
      syntax: {
        comment: '#6e7781',
        string: '#0a3069',
        keyword: '#cf222e',
        func: '#8250df',
        flag: '#953800',
        number: '#0550ae',
        variable: '#116329',
        operator: '#cf222e',
        key: '#0550ae',
        placeholder: '#9a6700',
      },
      inlineCodeBg: '#f1f5f9',
      link: '#1a73e8',
    },
  };

  // ===== DOM 工具（零 innerHTML，完全相容 Trusted Types） =====
  function el(tag, styles = {}, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.assign(node.style, styles);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') node.textContent = v;
      else if (k === 'className') node.className = v;
      else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        node.setAttribute(k, v);
      }
    }
    for (const child of children) {
      if (child == null) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function svgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child) node.appendChild(child);
    }
    return node;
  }

  function formatDateISO(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const ACCENT_COLOR = '#3D2898';
  const ACCENT_HOVER = '#4E35B8';
  const ACCENT_LINK = '#a78bfa';

  function announceNative(msg) {
    try {
      const announcer =
        document.getElementById('cdk-live-announcer-0') ||
        document.querySelector('.cdk-live-announcer-element');
      if (!announcer) return;
      announcer.textContent = '';
      requestAnimationFrame(() => {
        announcer.textContent = `${msg}\u00A0`;
      });
    } catch {}
  }

  let activeToast = null;
  function showToast(msg, isError = false) {
    announceNative(msg);
    activeToast?.remove();
    const toast = el('div', {
      position: 'fixed',
      bottom: '28px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '2147483647',
      padding: '10px 18px',
      borderRadius: '10px',
      background: isError ? '#991b1b' : '#26282e',
      color: '#ffffff',
      fontSize: '13px',
      fontWeight: '500',
      maxWidth: 'calc(100vw - 32px)',
      textAlign: 'center',
      boxShadow: '0 8px 28px rgba(0,0,0,0.42)',
      border: '1px solid rgba(255,255,255,0.12)',
      transition: 'opacity 0.22s',
      pointerEvents: 'none',
    }, { text: msg });
    activeToast = toast;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => {
        if (activeToast === toast) activeToast = null;
        toast.remove();
      }, 240);
    }, 2200);
  }

  // ===== 偵測網頁實際使用的等寬程式碼字型 =====
  let cachedDetectedCodeFont = '';

  function getPageCodeFontFamily(refEl = null) {
    if (refEl && refEl.nodeType === Node.ELEMENT_NODE && refEl.isConnected) {
      const codeTarget =
        refEl.matches?.('code, pre, .cm-content, .monaco-editor')
          ? refEl
          : refEl.closest?.('code, pre, .cm-content, .monaco-editor') ||
            refEl.querySelector?.('code, pre, .cm-content, .monaco-editor');
      if (codeTarget) {
        const ff = window.getComputedStyle(codeTarget).fontFamily;
        if (ff && ff.trim().toLowerCase() !== 'monospace') {
          cachedDetectedCodeFont = ff;
          return ff;
        }
      }
    }
    if (cachedDetectedCodeFont) return cachedDetectedCodeFont;

    const existing = document.querySelector('code-block code, pre code, message-content code, code, pre');
    if (existing) {
      const ff = window.getComputedStyle(existing).fontFamily;
      if (ff && ff.trim().toLowerCase() !== 'monospace') {
        cachedDetectedCodeFont = ff;
        return ff;
      }
    }

    try {
      const probeHost = el('message-content', {
        position: 'fixed',
        left: '-9999px',
        top: '-9999px',
        visibility: 'hidden',
        pointerEvents: 'none',
      });
      const probeMd = el('div', {}, { className: 'markdown markdown-main-panel' });
      const probeCb = document.createElement('code-block');
      const probePre = document.createElement('pre');
      const probeCode = document.createElement('code');
      probeCode.className = 'code-container';
      probeCode.textContent = '0';
      probePre.appendChild(probeCode);
      probeCb.appendChild(probePre);
      probeMd.appendChild(probeCb);
      probeHost.appendChild(probeMd);
      document.body.appendChild(probeHost);
      const ff = window.getComputedStyle(probeCode).fontFamily;
      probeHost.remove();
      if (ff && ff.trim().toLowerCase() !== 'monospace' && /mono|code|consolas|menlo|courier/i.test(ff)) {
        cachedDetectedCodeFont = ff;
        return ff;
      }
    } catch {}

    return FALLBACK_MONO_FONT;
  }

  function ensureMergedMenuStyle() {
    if (document.getElementById(MERGED_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = MERGED_STYLE_ID;
    style.textContent = `
      highlight-to-ask-menu[${MERGED_MENU_ATTR}="1"] gem-button,
      highlight-to-ask-menu[${MERGED_MENU_ATTR}="1"] button.mdc-button,
      highlight-to-ask-menu[${MERGED_MENU_ATTR}="1"] button.mdc-button::before,
      highlight-to-ask-menu[${MERGED_MENU_ATTR}="1"] .mat-mdc-button-persistent-ripple,
      highlight-to-ask-menu[${MERGED_MENU_ATTR}="1"] .mat-mdc-button-ripple {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        border: none !important;
        border-radius: 0 !important;
      }
      highlight-to-ask-menu[${MERGED_MENU_ATTR}="1"] button.mdc-button:hover {
        background-color: rgba(128, 128, 128, 0.14) !important;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== 判斷選取範圍是否落在對話內容內（排除輸入框與非對話介面） =====
  const CONVERSATION_CONTENT_SELECTOR = [
    'user-query .query-text',
    'user-query .query-text-line',
    'user-query [class*="query-text"]',
    'model-response message-content',
    'message-content .markdown',
    'message-content .markdown-main-panel',
    'message-content',
  ].join(', ');

  const CONVERSATION_EXCLUDED_SELECTOR = [
    'input',
    'textarea',
    'select',
    '[contenteditable="true"]',
    '[contenteditable=""]',
    '[contenteditable="plaintext-only"]',
    '[role="textbox"]',
    'rich-textarea',
    'input-area-v2',
    '.ql-editor',
    'button',
    '[role="button"]',
    'model-thoughts',
    '.thoughts',
    'response-actions',
    'message-actions',
    'tts-control',
    'copy-button',
    'export-to-sheets-button',
    '.code-block-decoration',
    '.table-footer',
    `#${MODAL_ID}`,
    `#${SEL_BTN_ID}`,
    `#${BTN_ID}`,
    `#${HIDE_PROMPT_ID}`,
    'highlight-to-ask-menu',
  ].join(', ');

  function toElement(node) {
    if (!node) return null;
    return node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  }

  function resolveRangeBoundaryElement(range, isEnd) {
    let node = isEnd ? range.endContainer : range.startContainer;
    const offset = isEnd ? range.endOffset : range.startOffset;

    if (node && node.nodeType === Node.ELEMENT_NODE) {
      if (!isEnd && offset < node.childNodes.length) {
        node = node.childNodes[offset];
      } else if (isEnd && offset > 0 && offset <= node.childNodes.length) {
        node = node.childNodes[offset - 1];
      } else if (isEnd && offset === 0) {
        let cur = node;
        while (cur && cur !== range.commonAncestorContainer && !cur.previousSibling) {
          cur = cur.parentNode;
        }
        if (cur && cur !== range.commonAncestorContainer && cur.previousSibling) {
          cur = cur.previousSibling;
          while (cur.lastChild) cur = cur.lastChild;
          node = cur;
        }
      }
    }
    return toElement(node);
  }

  function isElementInConversationContent(elNode) {
    if (!elNode || !elNode.isConnected) return false;
    if (elNode.isContentEditable) return false;
    if (elNode.closest(CONVERSATION_EXCLUDED_SELECTOR)) return false;
    return Boolean(elNode.closest(CONVERSATION_CONTENT_SELECTOR));
  }

  function isSelectionInConversation(sel = window.getSelection()) {
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return false;
    const activeEl = document.activeElement;
    if (
      activeEl &&
      (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') &&
      activeEl.selectionStart !== activeEl.selectionEnd
    ) {
      return false;
    }

    const range = sel.getRangeAt(0);
    const startEl = resolveRangeBoundaryElement(range, false);
    const endEl = resolveRangeBoundaryElement(range, true);
    return isElementInConversationContent(startEl) && isElementInConversationContent(endEl);
  }

  // ===== 擷取選取文字、程式碼與前後文（零 reflow） =====
  function captureCurrentSelection() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;

    const rawSelectionStr = sel.toString();
    const text = rawSelectionStr.trim();
    if (!text) return null;

    const range = sel.getRangeAt(0);
    const modal = document.getElementById(MODAL_ID);
    if (modal && modal.contains(range.commonAncestorContainer)) return null;
    if (!isSelectionInConversation(sel)) return null;

    let block = range.commonAncestorContainer;
    if (block.nodeType === Node.TEXT_NODE) block = block.parentElement;

    const ancestorCodeBlock = block?.closest?.('code-block, pre, .cm-content, .monaco-editor');
    const ancestorInlineCode = !ancestorCodeBlock ? block?.closest?.('code') : null;
    const ancestorBold = !ancestorCodeBlock && !ancestorInlineCode ? block?.closest?.('strong, b') : null;

    const wrapper = document.createElement('div');

    if (ancestorCodeBlock) {
      const cbRoot = block.closest('code-block') || ancestorCodeBlock;
      const langEl = cbRoot.querySelector?.('.code-block-decoration span, [class*="language"]');
      const lang = langEl ? langEl.textContent.trim() : '';
      const codeFont = getPageCodeFontFamily(block);

      let codeStr = rawSelectionStr;
      const innerPre = cbRoot.querySelector?.('pre');
      if (innerPre && range.intersectsNode(innerPre)) {
        try {
          const codeRange = range.cloneRange();
          if (!innerPre.contains(range.startContainer)) {
            codeRange.setStart(innerPre, 0);
          }
          if (!innerPre.contains(range.endContainer)) {
            codeRange.setEnd(innerPre, innerPre.childNodes.length);
          }
          codeStr = codeRange.toString();
        } catch {}
      }
      codeStr = codeStr.replace(/^(?:\r?\n)+|(?:\r?\n)+$/g, '');

      const preEl = document.createElement('pre');
      if (lang) preEl.setAttribute('data-code-lang', lang);
      preEl.setAttribute('data-code-font', codeFont);
      const codeNode = document.createElement('code');
      codeNode.setAttribute('data-code-font', codeFont);
      codeNode.textContent = codeStr || text;
      preEl.appendChild(codeNode);
      wrapper.appendChild(preEl);

      return {
        text: codeStr || text,
        wrapper,
        beforeText: '',
        afterText: '',
        hasComplexNodes: true,
        isCodeOnly: true,
      };
    }

    const fragment = range.cloneContents();
    if (ancestorInlineCode) {
      const codeFont = getPageCodeFontFamily(ancestorInlineCode);
      const inlineCodeEl = document.createElement('code');
      inlineCodeEl.setAttribute('data-code-font', codeFont);
      inlineCodeEl.textContent = rawSelectionStr;
      wrapper.appendChild(inlineCodeEl);
    } else if (ancestorBold) {
      const strongEl = document.createElement('strong');
      strongEl.appendChild(fragment);
      wrapper.appendChild(strongEl);
    } else {
      wrapper.appendChild(fragment);
      const codeNodesInWrapper = wrapper.querySelectorAll('code-block, pre, code');
      if (codeNodesInWrapper.length > 0) {
        const detectedFont = getPageCodeFontFamily(block);
        codeNodesInWrapper.forEach((cNode) => {
          if (!cNode.hasAttribute('data-code-font')) {
            cNode.setAttribute('data-code-font', detectedFont);
          }
        });
      }
    }

    const blockContainer =
      block?.closest?.('p, li, blockquote, td, th, .query-text') ||
      block?.closest?.('message-content, user-query') ||
      block;

    let beforeText = '';
    let afterText = '';

    if (blockContainer) {
      try {
        const beforeRange = document.createRange();
        beforeRange.selectNodeContents(blockContainer);
        beforeRange.setEnd(range.startContainer, range.startOffset);
        beforeText = beforeRange.toString().replace(/\s+/g, ' ');
      } catch {}

      try {
        const afterRange = document.createRange();
        afterRange.selectNodeContents(blockContainer);
        afterRange.setStart(range.endContainer, range.endOffset);
        afterText = afterRange.toString().replace(/\s+/g, ' ');
      } catch {}

      const prevEl = blockContainer.previousElementSibling;
      if (beforeText.trim().length < 18 && prevEl && !prevEl.closest('button, model-thoughts')) {
        const prevTxt = (prevEl.textContent || '').trim().replace(/\s+/g, ' ');
        if (prevTxt) {
          beforeText = prevTxt.slice(-45) + (beforeText.trim() ? '\n' + beforeText : '\n');
        }
      }
      const nextEl = blockContainer.nextElementSibling;
      if (afterText.trim().length < 24 && nextEl && !nextEl.closest('button, model-thoughts')) {
        const nextTxt = (nextEl.textContent || '').trim().replace(/\s+/g, ' ');
        if (nextTxt) {
          afterText = (afterText.trim() ? afterText + '\n' : '\n') + nextTxt.slice(0, 65);
        }
      }
    }

    if (beforeText.length > 65) beforeText = beforeText.slice(-65);
    if (afterText.length > 85) afterText = afterText.slice(0, 85);

    const hasComplexNodes = Boolean(wrapper.querySelector('table, pre, code-block, ul, ol, h1, h2, h3, img'));

    return { text, wrapper, beforeText, afterText, hasComplexNodes };
  }

  // ===== 擷取完整對話輪次（延遲呼叫＋零 reflow） =====
  function hasAnyConversation() {
    return Boolean(document.querySelector('div.conversation-container, user-query, model-response'));
  }

  function extractTurns() {
    const turns = [];
    const containers = document.querySelectorAll('div.conversation-container');

    if (containers.length > 0) {
      containers.forEach((box, idx) => {
        const uq = box.querySelector('user-query');
        const mr = box.querySelector('model-response');
        const userText = extractUserText(uq);
        const modelNode = extractModelContentNode(mr);
        if (userText || modelNode) {
          turns.push({ index: idx, userText, modelNode });
        }
      });
      return turns;
    }

    const nodes = document.querySelectorAll('user-query, model-response');
    let current = null;
    nodes.forEach((node) => {
      const tag = node.tagName.toLowerCase();
      if (tag === 'user-query') {
        if (current) turns.push(current);
        current = { index: turns.length, userText: extractUserText(node), modelNode: null };
      } else if (tag === 'model-response') {
        if (!current) current = { index: turns.length, userText: '', modelNode: null };
        current.modelNode = extractModelContentNode(node);
        turns.push(current);
        current = null;
      }
    });
    if (current) turns.push(current);
    return turns;
  }

  function extractUserText(uq) {
    if (!uq) return '';
    const lines = uq.querySelectorAll('.query-text-line');
    if (lines.length > 0) {
      return Array.from(lines).map((l) => l.textContent.trim()).join('\n').trim();
    }
    const qt = uq.querySelector('.query-text, [class*="query-text"]');
    return (qt ? qt.textContent : uq.textContent).trim();
  }

  function extractModelContentNode(mr) {
    if (!mr) return null;
    return (
      mr.querySelector('message-content .markdown') ||
      mr.querySelector('.markdown-main-panel') ||
      mr.querySelector('message-content') ||
      mr
    );
  }

  // ===== 摘錄高光模式下的行內渲染（保留行內程式碼與網頁原生等寬字型） =====
  function buildHighlightedSelectionInline(sourceNode, theme, baseFontSize) {
    const frag = document.createDocumentFragment();
    const codeFs = `${(baseFontSize * 0.88).toFixed(1)}px`;

    function walkInline(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.textContent) return null;
        return el('span', { color: theme.highlight }, { text: node.textContent });
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return null;

      const tag = node.tagName.toUpperCase();
      if (
        tag === 'SCRIPT' ||
        tag === 'STYLE' ||
        tag === 'BUTTON' ||
        tag === 'MAT-ICON' ||
        tag === 'SVG' ||
        node.getAttribute('aria-hidden') === 'true'
      ) {
        return null;
      }
      if (tag === 'BR') return document.createElement('br');

      if (tag === 'CODE') {
        const codeFont = node.getAttribute('data-code-font') || getPageCodeFontFamily(node);
        return el('code', {
          padding: '1px 5px',
          borderRadius: '4px',
          background: theme.inlineCodeBg,
          color: theme.highlight,
          fontSize: codeFs,
          fontFamily: codeFont,
        }, { text: node.textContent });
      }

      if (tag === 'STRONG' || tag === 'B') {
        const strong = el('strong', { fontWeight: '700', color: theme.strong });
        Array.from(node.childNodes).forEach((ch) => {
          const built = walkInline(ch);
          if (built) strong.appendChild(built);
        });
        return strong;
      }

      if (tag === 'EM' || tag === 'I') {
        const em = el('em', { fontStyle: 'italic' });
        Array.from(node.childNodes).forEach((ch) => {
          const built = walkInline(ch);
          if (built) em.appendChild(built);
        });
        return em;
      }

      const sub = document.createDocumentFragment();
      Array.from(node.childNodes).forEach((ch) => {
        const built = walkInline(ch);
        if (built) sub.appendChild(built);
      });
      if ((tag === 'P' || tag === 'DIV' || tag === 'BLOCKQUOTE') && node.nextSibling) {
        sub.appendChild(document.createTextNode('\n'));
      }
      return sub;
    }

    Array.from(sourceNode.childNodes).forEach((ch) => {
      const built = walkInline(ch);
      if (built) frag.appendChild(built);
    });
    return frag;
  }

  // ===== 輕量本地語法上色器（零外部依賴，相容 Trusted Types 與深淺主題） =====
  const COMMON_KEYWORDS = new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case',
    'default', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends',
    'import', 'export', 'from', 'as', 'async', 'await', 'typeof', 'instanceof', 'in', 'of', 'void',
    'true', 'false', 'null', 'undefined', 'this', 'super', 'static', 'public', 'private', 'protected',
    'interface', 'type', 'enum', 'struct', 'fn', 'pub', 'mut', 'impl', 'match', 'use', 'mod',
    'def', 'elif', 'lambda', 'pass', 'yield', 'with', 'None', 'True', 'False', 'and', 'or', 'not',
    'func', 'package', 'defer', 'go', 'chan', 'select', 'range', 'map',
    'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'JOIN',
    'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'BY', 'ORDER', 'LIMIT', 'AS', 'AND', 'OR', 'NOT',
    'param', 'begin', 'process', 'end', 'foreach', 'elseif', 'trap', 'filter',
  ]);

  const SHELL_LANGS = new Set(['powershell', 'pwsh', 'ps1', 'bash', 'sh', 'zsh', 'shell', 'console', 'terminal', 'cmd', 'bat']);
  const SHELL_CMDS = new Set([
    'gh', 'git', 'curl', 'wget', 'npm', 'npx', 'pnpm', 'yarn', 'node', 'python', 'python3', 'pip',
    'docker', 'kubectl', 'ssh', 'scp', 'cd', 'ls', 'dir', 'mkdir', 'rm', 'cp', 'mv', 'cat', 'echo',
    'grep', 'rg', 'sed', 'awk', 'find', 'chmod', 'chown', 'sudo', 'apt', 'brew', 'winget', 'choco',
    'scoop', 'code', 'pwsh', 'powershell', 'export', 'set', 'unset', 'source',
  ]);

  function tokenizeCodeLine(line, langLower) {
    const tokens = [];
    const isShell = SHELL_LANGS.has(langLower);
    const isJson = langLower === 'json' || langLower === 'jsonc';
    const isHtml = langLower === 'html' || langLower === 'xml' || langLower === 'svg';
    let i = 0;
    const n = line.length;
    let seenNonSpace = false;

    const push = (type, text) => {
      if (!text) return;
      if (tokens.length && tokens[tokens.length - 1].type === type) {
        tokens[tokens.length - 1].text += text;
      } else {
        tokens.push({ type, text });
      }
    };

    while (i < n) {
      const ch = line[i];

      if (ch === ' ' || ch === '\t') {
        let j = i + 1;
        while (j < n && (line[j] === ' ' || line[j] === '\t')) j++;
        push('plain', line.slice(i, j));
        i = j;
        continue;
      }

      const atCmdStart = !seenNonSpace;
      seenNonSpace = true;

      if (ch === '/' && line[i + 1] === '/') {
        push('comment', line.slice(i));
        break;
      }
      if (ch === '/' && line[i + 1] === '*') {
        const end = line.indexOf('*/', i + 2);
        if (end !== -1) {
          push('comment', line.slice(i, end + 2));
          i = end + 2;
          continue;
        }
        push('comment', line.slice(i));
        break;
      }
      if (ch === '#' && !isHtml && (isShell || langLower === 'python' || langLower === 'py' || langLower === 'yaml' || langLower === 'yml' || langLower === 'toml' || langLower === 'ruby' || langLower === '')) {
        push('comment', line.slice(i));
        break;
      }

      if (ch === '"' || ch === "'" || (ch === '`' && !isShell)) {
        const quote = ch;
        let j = i + 1;
        while (j < n) {
          if (line[j] === '\\' && j + 1 < n) {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        const strVal = line.slice(i, j);
        let k = j;
        while (k < n && line[k] === ' ') k++;
        if (quote === '"' && line[k] === ':' && (isJson || langLower === 'yaml' || langLower === 'js' || langLower === 'javascript' || langLower === 'ts' || langLower === 'typescript')) {
          push('key', strVal);
        } else if (isShell && quote === '"' && /<[^<>\s]+>/.test(strVal)) {
          let last = 0;
          const re = /<[^<>\s]+>/g;
          let m;
          while ((m = re.exec(strVal)) !== null) {
            if (m.index > last) push('string', strVal.slice(last, m.index));
            push('placeholder', m[0]);
            last = m.index + m[0].length;
          }
          if (last < strVal.length) push('string', strVal.slice(last));
        } else {
          push('string', strVal);
        }
        i = j;
        continue;
      }

      if (isShell && ch === '`') {
        push('operator', '`');
        i++;
        continue;
      }

      if (ch === '$' && i + 1 < n && /[A-Za-z_{]/.test(line[i + 1])) {
        let j = i + 1;
        if (line[j] === '{') {
          const end = line.indexOf('}', j + 1);
          j = end !== -1 ? end + 1 : n;
        } else {
          while (j < n && /[A-Za-z0-9_:]/.test(line[j])) j++;
        }
        push('variable', line.slice(i, j));
        i = j;
        continue;
      }

      if ((isShell || langLower === '') && ch === '-' && (i === 0 || /\s/.test(line[i - 1])) && i + 1 < n && /[A-Za-z-]/.test(line[i + 1])) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_-]/.test(line[j])) j++;
        push('flag', line.slice(i, j));
        i = j;
        continue;
      }

      if (isHtml && ch === '<') {
        const end = line.indexOf('>', i + 1);
        if (end !== -1) {
          push('keyword', line.slice(i, end + 1));
          i = end + 1;
          continue;
        }
      }

      if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
        let j = i + 1;
        while (j < n && /[0-9a-fA-FxX._]/.test(line[j])) j++;
        push('number', line.slice(i, j));
        i = j;
        continue;
      }

      if (/[A-Za-z_@]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_-]/.test(line[j])) {
          if (!isShell && line[j] === '-') break;
          j++;
        }
        const word = line.slice(i, j);
        if (word.startsWith('@')) {
          push('func', word);
        } else if (isShell && atCmdStart && (SHELL_CMDS.has(word.toLowerCase()) || /^[A-Z][a-z]+-[A-Z][a-zA-Z]+$/.test(word))) {
          push('func', word);
        } else if (COMMON_KEYWORDS.has(word)) {
          push('keyword', word);
        } else if (line[j] === '(') {
          push('func', word);
        } else if (line[j] === ':' && !isShell) {
          push('key', word);
        } else {
          push('plain', word);
        }
        i = j;
        continue;
      }

      if ('=+-*/<>!&|?:;'.includes(ch)) {
        push('operator', ch);
        i++;
        continue;
      }

      push('plain', ch);
      i++;
    }

    return tokens;
  }

  function buildCodeBlockCard({ codeText, lang, codeFont, theme, baseFontSize, isStandalone = false }) {
    const fs = (ratio) => `${(baseFontSize * ratio).toFixed(1)}px`;
    const langLower = (lang || '').trim().toLowerCase();
    const lines = codeText.split(/\r?\n/);
    const showLineNumbers = lines.length >= 2;
    const borderColor = theme.codeBorder || theme.tableBorder;
    const syntax = theme.syntax || {};

    const dots = el('div', { display: 'flex', alignItems: 'center', gap: '6px' }, {}, [
      el('span', { width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f56', display: 'inline-block' }),
      el('span', { width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e', display: 'inline-block' }),
      el('span', { width: '10px', height: '10px', borderRadius: '50%', background: '#27c93f', display: 'inline-block' }),
    ]);

    const headerChildren = [dots];
    if (lang) {
      headerChildren.push(
        el('span', {
          padding: '2px 9px',
          borderRadius: '999px',
          background: theme.codeBadgeBg || 'rgba(128,128,128,0.12)',
          color: theme.codeBadgeText || theme.muted,
          fontSize: fs(0.72),
          fontWeight: '600',
          letterSpacing: '0.3px',
          fontFamily: codeFont,
          lineHeight: '1.4',
        }, { text: lang })
      );
    }

    const header = el('div', {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '10px 14px',
      background: theme.codeHeaderBg,
      borderBottom: `1px solid ${borderColor}`,
    }, {}, headerChildren);

    const tableEl = el('div', {
      display: 'table',
      width: '100%',
      borderCollapse: 'collapse',
      fontFamily: codeFont,
      fontSize: fs(0.86),
      lineHeight: '1.65',
      color: theme.codeText,
    });

    lines.forEach((lineText, idx) => {
      const row = el('div', { display: 'table-row' });

      if (showLineNumbers) {
        row.appendChild(
          el('div', {
            display: 'table-cell',
            width: '1%',
            whiteSpace: 'nowrap',
            textAlign: 'right',
            verticalAlign: 'top',
            paddingRight: '14px',
            color: theme.codeLineNum || theme.muted,
            fontSize: fs(0.78),
            userSelect: 'none',
          }, { text: String(idx + 1) })
        );
      }

      const codeCell = el('div', {
        display: 'table-cell',
        verticalAlign: 'top',
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere',
        wordBreak: 'break-word',
      });

      if (!lineText) {
        codeCell.appendChild(document.createTextNode('\u00A0'));
      } else {
        const tokens = tokenizeCodeLine(lineText, langLower);
        tokens.forEach((tok) => {
          if (tok.type === 'plain' || !syntax[tok.type]) {
            codeCell.appendChild(document.createTextNode(tok.text));
          } else {
            const st = { color: syntax[tok.type] };
            if (tok.type === 'comment') st.fontStyle = 'italic';
            codeCell.appendChild(el('span', st, { text: tok.text }));
          }
        });
      }

      row.appendChild(codeCell);
      tableEl.appendChild(row);
    });

    const codeBody = el('div', {
      padding: '14px 16px',
      background: theme.codeBg,
      overflow: 'hidden',
    }, {}, [tableEl]);

    return el('div', {
      margin: isStandalone ? '0' : '12px 0',
      borderRadius: '12px',
      border: `1px solid ${borderColor}`,
      background: theme.codeBg,
      boxShadow: isStandalone ? '0 8px 24px rgba(0, 0, 0, 0.22)' : 'none',
      overflow: 'hidden',
    }, {}, [header, codeBody]);
  }

  // ===== 淨化並套用內聯樣式 =====
  function buildCleanContent(sourceNode, theme, baseFontSize, isStandaloneCode = false) {
    const fs = (ratio) => `${(baseFontSize * ratio).toFixed(1)}px`;

    const root = el('div', {
      fontSize: `${baseFontSize}px`,
      lineHeight: '1.72',
      color: theme.text,
      wordBreak: 'break-word',
    });

    if (!sourceNode) return root;

    const SKIP_TAGS = new Set([
      'SCRIPT', 'STYLE', 'BUTTON', 'MAT-ICON', 'SVG',
      'MODEL-THOUGHTS', 'RESPONSE-ACTIONS', 'TTS-CONTROL',
      'COPY-BUTTON', 'EXPORT-TO-SHEETS-BUTTON',
    ]);

    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent ? document.createTextNode(node.textContent) : null;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return null;

      const tag = node.tagName.toUpperCase();
      if (SKIP_TAGS.has(tag)) return null;

      const cls = typeof node.className === 'string' ? node.className : '';
      if (
        cls.includes('cdk-visually-hidden') ||
        cls.includes('thoughts') ||
        cls.includes('table-footer') ||
        cls.includes('code-block-decoration') ||
        node.getAttribute('aria-hidden') === 'true'
      ) {
        return null;
      }

      if (tag === 'CODE-BLOCK' || tag === 'PRE') {
        const langAttr = node.getAttribute('data-code-lang');
        const langEl = node.querySelector('.code-block-decoration span, [class*="language"]');
        const lang = langAttr != null ? langAttr : (langEl ? langEl.textContent.trim() : '');
        const codeEl = node.querySelector('code') || node;
        const codeFont =
          node.getAttribute('data-code-font') ||
          codeEl.getAttribute?.('data-code-font') ||
          getPageCodeFontFamily(codeEl);
        const codeText = codeEl.textContent.replace(/^(?:\r?\n)+|(?:\r?\n)+$/g, '');

        return buildCodeBlockCard({
          codeText,
          lang,
          codeFont,
          theme,
          baseFontSize,
          isStandalone: isStandaloneCode,
        });
      }

      if (tag === 'TABLE') {
        const table = el('table', {
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: fs(0.88),
          lineHeight: '1.5',
          color: theme.text,
        });

        node.querySelectorAll('tr').forEach((tr, rIdx) => {
          const newTr = el('tr');
          tr.querySelectorAll('th, td').forEach((cell, cIdx) => {
            const isTh = cell.tagName.toUpperCase() === 'TH' || rIdx === 0;
            const newCell = el(isTh ? 'th' : 'td', {
              padding: '9px 11px',
              textAlign: 'left',
              fontWeight: isTh ? '600' : '400',
              color: isTh ? theme.strong : theme.text,
              background: isTh ? theme.tableHeaderBg : 'transparent',
              borderTop: rIdx > 0 ? `1px solid ${theme.tableBorder}` : 'none',
              borderBottom: isTh ? `1px solid ${theme.tableBorder}` : 'none',
              borderLeft: cIdx > 0 ? `1px solid ${theme.tableBorder}` : 'none',
              verticalAlign: 'top',
            });
            appendWalkedChildren(cell, newCell);
            newTr.appendChild(newCell);
          });
          table.appendChild(newTr);
        });

        return el('div', {
          margin: '12px 0',
          borderRadius: '10px',
          border: `1px solid ${theme.tableBorder}`,
          background: theme.tableWrapBg,
          overflow: 'hidden',
        }, {}, [table]);
      }

      if (tag === 'IMG') {
        const src = node.getAttribute('src');
        if (!src) return null;
        return el('img', {
          maxWidth: '100%',
          borderRadius: '8px',
          margin: '8px 0',
          display: 'block',
        }, { src, 'data-orig-src': src });
      }

      if (/^H[1-6]$/.test(tag)) {
        const ratios = { H1: 1.28, H2: 1.16, H3: 1.06, H4: 1.02, H5: 1, H6: 1 };
        const h = el(tag.toLowerCase(), {
          margin: '14px 0 8px 0',
          fontSize: fs(ratios[tag]),
          fontWeight: '700',
          color: theme.strong,
          lineHeight: '1.45',
        });
        appendWalkedChildren(node, h);
        return h;
      }

      if (tag === 'P') {
        const p = el('p', { margin: '0 0 10px 0' });
        appendWalkedChildren(node, p);
        return p.childNodes.length ? p : null;
      }

      if (tag === 'BLOCKQUOTE') {
        const bq = el('blockquote', {
          margin: '10px 0',
          padding: '2px 0 2px 12px',
          borderLeft: `3px solid ${theme.quoteBorder}`,
          color: theme.quoteText,
        });
        appendWalkedChildren(node, bq);
        return bq;
      }

      if (tag === 'UL' || tag === 'OL') {
        const list = el(tag.toLowerCase(), { margin: '6px 0 10px 0', paddingLeft: '20px' });
        appendWalkedChildren(node, list);
        return list;
      }

      if (tag === 'LI') {
        const li = el('li', { margin: '4px 0' });
        appendWalkedChildren(node, li);
        return li;
      }

      if (tag === 'STRONG' || tag === 'B') {
        const b = el('strong', { fontWeight: '700', color: theme.strong });
        appendWalkedChildren(node, b);
        return b;
      }
      if (tag === 'EM' || tag === 'I') {
        const em = el('em', { fontStyle: 'italic' });
        appendWalkedChildren(node, em);
        return em;
      }
      if (tag === 'CODE') {
        const codeFont = node.getAttribute('data-code-font') || getPageCodeFontFamily(node);
        return el('code', {
          padding: '1px 5px',
          borderRadius: '4px',
          background: theme.inlineCodeBg,
          fontSize: fs(0.88),
          fontFamily: codeFont,
        }, { text: node.textContent });
      }
      if (tag === 'A') {
        const a = el('span', { color: theme.link });
        appendWalkedChildren(node, a);
        return a;
      }
      if (tag === 'HR') {
        return el('div', { height: '1px', background: theme.divider, margin: '12px 0' });
      }
      if (tag === 'BR') {
        return document.createElement('br');
      }

      const frag = document.createDocumentFragment();
      appendWalkedChildren(node, frag);
      return frag;
    }

    function appendWalkedChildren(src, target) {
      Array.from(src.childNodes).forEach((ch) => {
        const built = walk(ch);
        if (built) target.appendChild(built);
      });
    }

    appendWalkedChildren(sourceNode, root);
    return root;
  }

  // ===== SVG 圖示庫（Google Gemini Logo、分享圖示、主題切換、複製、下載、關閉、引號浮水印） =====
  function createGeminiLogoImg(size = 20) {
    return el('img', {
      width: `${size}px`,
      height: `${size}px`,
      display: 'block',
      flexShrink: '0',
    }, {
      src: GEMINI_LOGO_URL,
      alt: 'Google Gemini',
      'data-orig-src': GEMINI_LOGO_URL,
      'data-rasterize-svg': '1',
    });
  }

  function createShareIconSvg(size = 16) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('rect', { x: 3, y: 3, width: 18, height: 18, rx: 3, ry: 3 }),
      svgEl('circle', { cx: 8.5, cy: 8.5, r: 1.5 }),
      svgEl('polyline', { points: '21 15 16 10 5 21' }),
    ]);
  }

  function createMoonIconSvg(size = 16) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }),
    ]);
  }

  function createSunIconSvg(size = 16) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('circle', { cx: 12, cy: 12, r: 4.5 }),
      svgEl('line', { x1: 12, y1: 2, x2: 12, y2: 4.2 }),
      svgEl('line', { x1: 12, y1: 19.8, x2: 12, y2: 22 }),
      svgEl('line', { x1: 4.93, y1: 4.93, x2: 6.49, y2: 6.49 }),
      svgEl('line', { x1: 17.51, y1: 17.51, x2: 19.07, y2: 19.07 }),
      svgEl('line', { x1: 2, y1: 12, x2: 4.2, y2: 12 }),
      svgEl('line', { x1: 19.8, y1: 12, x2: 22, y2: 12 }),
      svgEl('line', { x1: 4.93, y1: 19.07, x2: 6.49, y2: 17.51 }),
      svgEl('line', { x1: 17.51, y1: 6.49, x2: 19.07, y2: 4.93 }),
    ]);
  }

  function createCloseIconSvg(size = 12) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.4',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('line', { x1: 18, y1: 6, x2: 6, y2: 18 }),
      svgEl('line', { x1: 6, y1: 6, x2: 18, y2: 18 }),
    ]);
  }

  function createCopyIconSvg(size = 16) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('rect', { x: 9, y: 9, width: 13, height: 13, rx: 2, ry: 2 }),
      svgEl('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
    ]);
  }

  function createDownloadIconSvg(size = 18) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
      svgEl('polyline', { points: '7 10 12 15 17 10' }),
      svgEl('line', { x1: 12, y1: 15, x2: 12, y2: 3 }),
    ]);
  }

  function createSpinnerIconSvg(size = 18) {
    const circle = svgEl('path', {
      d: 'M21 12a9 9 0 1 1-6.22-8.56',
    });
    const anim = svgEl('animateTransform', {
      attributeName: 'transform',
      type: 'rotate',
      from: '0 12 12',
      to: '360 12 12',
      dur: '0.8s',
      repeatCount: 'indefinite',
    });
    circle.appendChild(anim);
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.2',
      'stroke-linecap': 'round',
    }, [circle]);
  }

  function createQuoteWatermarkSvg(color) {
    return svgEl('svg', { width: 72, height: 56, viewBox: '0 0 72 56' }, [
      svgEl('path', {
        d: 'M0 30.8V0h29.2v28.6c0 14.2-6.8 23.2-20.4 27.4l-4.2-8.2c7.4-2.8 11.4-8.2 12-17H0zm42.8 0V0H72v28.6c0 14.2-6.8 23.2-20.4 27.4l-4.2-8.2c7.4-2.8 11.4-8.2 12-17H42.8z',
        fill: color,
      }),
    ]);
  }

  // ===== 單一資訊欄（Google Gemini Logo + 日期聲明） =====
  function buildMetaBar({ theme, prefs, mode, isTop }) {
    if (prefs.metaPosition === 'none') return null;
    if (!prefs.showLogo && !prefs.showDateInfo) return null;

    const bar = el('div', {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '14px',
      padding: isTop ? '22px 26px 16px 26px' : '16px 26px 22px 26px',
      background: theme.metaBg,
      borderBottom: isTop ? `1px solid ${theme.divider}` : 'none',
      borderTop: !isTop ? `1px solid ${theme.divider}` : 'none',
    });

    const leftCol = el('div', {
      display: 'flex',
      flexDirection: 'column',
      gap: '5px',
      minWidth: '0',
    });

    if (prefs.showLogo) {
      leftCol.appendChild(
        el('div', { display: 'flex', alignItems: 'center', gap: '7px' }, {}, [
          createGeminiLogoImg(20),
          el('span', {
            fontSize: '16px',
            fontWeight: '700',
            color: theme.strong,
            letterSpacing: '0.2px',
          }, { text: 'Google Gemini' }),
        ])
      );
    }

    if (prefs.showDateInfo) {
      const prefix = mode === 'selection' ? T.datePrefixSelection : T.datePrefixTurns;
      leftCol.appendChild(
        el('div', {
          fontSize: '11.5px',
          lineHeight: '1.5',
          color: theme.muted,
        }, { text: `${prefix} ${formatDateISO()} · ${T.aiDisclaimer}` })
      );
    }

    bar.appendChild(leftCol);
    return bar;
  }

  // ===== 組裝完整分享卡片 =====
  function buildShareCard({ mode, selectionData, turns, selectedIndices, prefs }) {
    const theme = THEMES[prefs.themeKey] || THEMES.dark;
    const width = Number(prefs.cardWidth) || 440;
    const fontSize = Number(prefs.fontSize) || 15;
    const customFont = (prefs.customFont || '').trim();

    const card = el('div', {
      width: `${width}px`,
      boxSizing: 'border-box',
      background: theme.cardBg,
      color: theme.text,
      fontFamily: customFont || 'initial',
      overflow: 'hidden',
    });
    card.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');

    if (prefs.metaPosition === 'top') {
      const topBar = buildMetaBar({ theme, prefs, mode, isTop: true });
      if (topBar) card.appendChild(topBar);
    }

    const isCodeOnly = Boolean(mode === 'selection' && selectionData?.isCodeOnly);
    const body = el('div', {
      position: 'relative',
      padding: isCodeOnly ? '20px 22px' : '26px 26px',
      overflow: 'hidden',
    });

    if (mode === 'selection' && selectionData) {
      if (!isCodeOnly) {
        const wm = el('div', {
          position: 'absolute',
          top: '14px',
          right: '20px',
          pointerEvents: 'none',
          lineHeight: '0',
        }, {}, [createQuoteWatermarkSvg(theme.quoteMark)]);
        body.appendChild(wm);
      }

      const contentLayer = el('div', { position: 'relative', zIndex: '1' });

      if (prefs.contextHighlight && !selectionData.hasComplexNodes) {
        const quoteBox = el('div', {
          fontSize: `${fontSize}px`,
          lineHeight: '1.8',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          position: 'relative',
        });

        if (selectionData.beforeText) {
          quoteBox.appendChild(el('span', { color: theme.fadedText }, { text: selectionData.beforeText }));
        }
        quoteBox.appendChild(buildHighlightedSelectionInline(selectionData.wrapper, theme, fontSize));
        if (selectionData.afterText) {
          quoteBox.appendChild(el('span', { color: theme.fadedText }, { text: selectionData.afterText }));
        }
        contentLayer.appendChild(quoteBox);
      } else {
        contentLayer.appendChild(buildCleanContent(selectionData.wrapper, theme, fontSize, isCodeOnly));
      }

      body.appendChild(contentLayer);
    } else {
      const chosen = turns.filter((t) => selectedIndices.has(t.index));
      chosen.forEach((turn, idx) => {
        if (idx > 0) {
          body.appendChild(el('div', { height: '1px', background: theme.divider, margin: '20px 0' }));
        }

        if (turn.userText) {
          const bubbleWrap = el('div', {
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '16px',
          });
          bubbleWrap.appendChild(
            el('div', {
              maxWidth: '86%',
              padding: '10px 14px',
              borderRadius: '14px',
              background: theme.userBg,
              color: theme.userText,
              fontSize: `${fontSize}px`,
              lineHeight: '1.6',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }, { text: turn.userText })
          );
          body.appendChild(bubbleWrap);
        }

        if (turn.modelNode) {
          body.appendChild(buildCleanContent(turn.modelNode, theme, fontSize));
        }
      });
    }

    card.appendChild(body);

    if (prefs.metaPosition === 'bottom') {
      const bottomBar = buildMetaBar({ theme, prefs, mode, isTop: false });
      if (bottomBar) card.appendChild(bottomBar);
    }

    return card;
  }

  // ===== 圖片與網頁等寬字型 DataURL 內嵌（確保匯出 PNG 字型與網頁一致） =====
  const dataUrlCache = new Map();
  const embeddedFontCssCache = new Map();

  function rasterizeDataUrlToPng(dataUrl, size = 96) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = size;
          c.height = size;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, size, size);
          resolve(c.toDataURL('image/png'));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  function fetchAsDataUrl(url, rasterizeSvg = false) {
    const cacheKey = `${url}|${rasterizeSvg ? '1' : '0'}`;
    if (dataUrlCache.has(cacheKey)) return Promise.resolve(dataUrlCache.get(cacheKey));

    return new Promise((resolve) => {
      if (!url || url.startsWith('data:')) return resolve(url);
      if (typeof GM_xmlhttpRequest !== 'function') return resolve(null);
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        responseType: 'blob',
        timeout: 6000,
        onload: (res) => {
          if (res.status >= 200 && res.status < 300 && res.response) {
            const reader = new FileReader();
            reader.onloadend = async () => {
              let out = reader.result;
              if (rasterizeSvg && typeof out === 'string') {
                out = await rasterizeDataUrlToPng(out, 96);
              }
              dataUrlCache.set(cacheKey, out);
              resolve(out);
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(res.response);
          } else {
            resolve(null);
          }
        },
        onerror: () => resolve(null),
        ontimeout: () => resolve(null),
      });
    });
  }

  function fetchTextViaGM(url) {
    return new Promise((resolve) => {
      if (!url || typeof GM_xmlhttpRequest !== 'function') return resolve(null);
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        timeout: 5000,
        onload: (res) => {
          if (res.status >= 200 && res.status < 300 && typeof res.responseText === 'string') {
            resolve(res.responseText);
          } else {
            resolve(null);
          }
        },
        onerror: () => resolve(null),
        ontimeout: () => resolve(null),
      });
    });
  }

  function parseFontFamilies(fontFamilyStr) {
    if (!fontFamilyStr) return [];
    const generic = new Set([
      'monospace', 'ui-monospace', 'sans-serif', 'serif',
      'system-ui', 'inherit', 'initial', 'unset', 'fantasy', 'cursive',
    ]);
    return fontFamilyStr
      .split(',')
      .map((s) => s.trim().replace(/^['"]+|['"]+$/g, '').trim())
      .filter((s) => s && !generic.has(s.toLowerCase()));
  }

  async function inlineFontUrlsInBlock(cssBlock, baseHref) {
    const urlRegex = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
    const matches = Array.from(cssBlock.matchAll(urlRegex));
    if (matches.length === 0) return cssBlock;

    let updated = cssBlock;
    await Promise.all(
      matches.map(async (m) => {
        const rawUrl = m[2].trim();
        if (!rawUrl || rawUrl.startsWith('data:')) return;
        let absUrl = rawUrl;
        try {
          absUrl = new URL(rawUrl, baseHref || location.href).href;
        } catch {}
        const dataUrl = await fetchAsDataUrl(absUrl, false);
        if (dataUrl) {
          updated = updated.split(m[0]).join(`url("${dataUrl}")`);
        }
      })
    );
    return updated;
  }

  async function buildEmbeddedFontCssForFamily(familyName) {
    const key = familyName.toLowerCase();
    if (embeddedFontCssCache.has(key)) return embeddedFontCssCache.get(key);

    const matchedBlocks = [];

    for (const sheet of Array.from(document.styleSheets || [])) {
      try {
        const rules = sheet.cssRules;
        if (!rules) continue;
        for (const rule of Array.from(rules)) {
          if (rule.type === CSSRule.FONT_FACE_RULE) {
            const fam = (rule.style.getPropertyValue('font-family') || '')
              .replace(/^['"]+|['"]+$/g, '')
              .trim()
              .toLowerCase();
            if (fam === key) {
              matchedBlocks.push({ css: rule.cssText, base: sheet.href || location.href });
            }
          }
        }
      } catch {
        if (sheet.href && /fonts\.googleapis\.com|gstatic\.com/i.test(sheet.href)) {
          const cssText = await fetchTextViaGM(sheet.href);
          if (cssText) {
            const blocks = cssText.match(/@font-face\s*\{[^}]+\}/gi) || [];
            for (const b of blocks) {
              const fm = b.match(/font-family\s*:\s*['"]?([^;'"]+)['"]?/i);
              if (fm && fm[1].trim().toLowerCase() === key) {
                matchedBlocks.push({ css: b, base: sheet.href });
              }
            }
          }
        }
      }
    }

    const googleWebMonoFamilies = new Set([
      'google sans mono',
      'google sans code',
      'roboto mono',
      'jetbrains mono',
      'fira code',
      'source code pro',
    ]);

    if (matchedBlocks.length === 0 && googleWebMonoFamilies.has(key)) {
      const gfUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
        familyName
      )}:ital,wght@0,400;0,600;0,700;1,400&display=swap`;
      const cssText = await fetchTextViaGM(gfUrl);
      if (cssText) {
        const blocks = cssText.match(/@font-face\s*\{[^}]+\}/gi) || [];
        for (const b of blocks) {
          matchedBlocks.push({ css: b, base: gfUrl });
        }
      }
    }

    if (matchedBlocks.length === 0) {
      embeddedFontCssCache.set(key, '');
      return '';
    }

    const inlined = await Promise.all(
      matchedBlocks.map((item) => inlineFontUrlsInBlock(item.css, item.base))
    );
    const result = inlined.join('\n');
    embeddedFontCssCache.set(key, result);
    return result;
  }

  async function inlineCardCodeFonts(cardEl) {
    const codeNodes = Array.from(cardEl.querySelectorAll('pre, code'));
    if (codeNodes.length === 0) return;

    const families = new Set();
    codeNodes.forEach((n) => {
      parseFontFamilies(n.style.fontFamily).forEach((f) => families.add(f));
    });

    if (families.size === 0) return;

    const cssChunks = await Promise.all(
      Array.from(families).map((fam) => buildEmbeddedFontCssForFamily(fam))
    );
    const combinedCss = cssChunks.filter(Boolean).join('\n');
    if (combinedCss) {
      const styleEl = document.createElement('style');
      styleEl.textContent = combinedCss;
      cardEl.insertBefore(styleEl, cardEl.firstChild);
    }
  }

  async function inlineCardImages(cardEl) {
    const imgs = Array.from(cardEl.querySelectorAll('img'));
    await Promise.all(
      imgs.map(async (img) => {
        const orig = img.getAttribute('data-orig-src') || img.src;
        const rasterize = img.getAttribute('data-rasterize-svg') === '1';
        const dataUrl = await fetchAsDataUrl(orig, rasterize);
        if (dataUrl) img.setAttribute('src', dataUrl);
        else img.remove();
      })
    );
  }

  async function renderCardToPngBlob(cardEl, scale = 2) {
    const sandbox = el('div', {
      position: 'fixed',
      left: '-99999px',
      top: '0',
      zIndex: '-1',
      pointerEvents: 'none',
    });
    const clone = cardEl.cloneNode(true);
    clone.style.borderRadius = '0';
    clone.style.boxShadow = 'none';
    clone.style.transform = '';
    clone.style.transformOrigin = '';
    sandbox.appendChild(clone);
    document.body.appendChild(sandbox);

    try {
      await Promise.all([inlineCardImages(clone), inlineCardCodeFonts(clone)]);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const width = Math.ceil(clone.getBoundingClientRect().width || 440);
      const height = Math.ceil(clone.scrollHeight || clone.getBoundingClientRect().height);

      if (height * scale > 16000) {
        scale = Math.max(1, Math.floor(16000 / height));
      }

      const serialized = new XMLSerializer().serializeToString(clone);
      const svgStr =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
        `<foreignObject width="100%" height="100%">${serialized}</foreignObject>` +
        `</svg>`;

      const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);

      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = (e) => reject(e);
        image.src = svgDataUrl;
      });
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {}
      }

      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);

      return await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
      });
    } finally {
      sandbox.remove();
    }
  }

  // ===== UI 輔助 =====
  function makeSegmented(options, currentValue, onChange) {
    const wrap = el('div', {
      display: 'flex',
      gap: '6px',
      background: '#111215',
      padding: '4px',
      borderRadius: '10px',
      border: '1px solid #2a2c32',
    });
    const btns = {};

    function updateStyle(val) {
      Object.entries(btns).forEach(([k, b]) => {
        const active = k === val;
        b.style.background = active ? ACCENT_COLOR : 'transparent';
        b.style.color = active ? '#ffffff' : '#9ca3af';
        b.style.fontWeight = active ? '600' : '400';
      });
    }

    options.forEach(([val, label]) => {
      const b = el('button', {
        flex: '1',
        padding: '6px 0',
        borderRadius: '7px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '12.5px',
        transition: 'background 0.15s',
      }, {
        type: 'button',
        text: label,
        onClick: () => {
          updateStyle(val);
          onChange(val);
        },
      });
      btns[val] = b;
      wrap.appendChild(b);
    });

    updateStyle(currentValue);
    return wrap;
  }

  function makeSlider(label, min, max, step, value, unit, onChange) {
    const valSpan = el('span', { color: '#e5e7eb', fontWeight: '600' }, { text: `${value}${unit}` });
    const input = el('input', {
      width: '100%',
      cursor: 'pointer',
      accentColor: ACCENT_COLOR,
      margin: '4px 0 0 0',
    }, { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value) });

    input.addEventListener('input', () => {
      const num = Number(input.value);
      valSpan.textContent = `${num}${unit}`;
      onChange(num);
    });

    return el('div', {}, {}, [
      el('div', {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '12.5px',
        color: '#9ca3af',
      }, {}, [el('span', {}, { text: label }), valSpan]),
      input,
    ]);
  }

  function makeCheckRow(label, checked, onChange) {
    const cb = el('input', { cursor: 'pointer', accentColor: ACCENT_COLOR }, { type: 'checkbox' });
    cb.checked = checked;
    cb.addEventListener('change', () => onChange(cb.checked));
    return el('label', {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '12.5px',
      color: '#d1d5db',
      cursor: 'pointer',
    }, {}, [cb, el('span', {}, { text: label })]);
  }

  const MODAL_STYLE_ID = 'gemini-share-modal-responsive-style';

  function ensureModalResponsiveStyle() {
    if (document.getElementById(MODAL_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = MODAL_STYLE_ID;
    style.textContent = `
      #${MODAL_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        background: rgba(0, 0, 0, 0.74);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
      }
      #${MODAL_ID} .gsi-dialog {
        width: min(1060px, 96vw);
        height: min(88vh, 840px);
        background: #18191c;
        color: #e5e7eb;
        border-radius: 16px;
        border: 1px solid #2e3036;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      }
      #${MODAL_ID} .gsi-header {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px 14px 20px;
        background: #18191c;
        border-bottom: 1px solid #2a2c32;
      }
      #${MODAL_ID} .gsi-body {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: row;
        overflow: hidden;
      }
      #${MODAL_ID} .gsi-preview {
        flex: 1;
        min-width: 0;
        min-height: 0;
        background: #0d0e10;
        overflow: auto;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding: 28px 20px;
        box-sizing: border-box;
      }
      #${MODAL_ID} .gsi-sidebar {
        width: 320px;
        flex-shrink: 0;
        min-height: 0;
        background: #18191c;
        border-left: 1px solid #2a2c32;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #${MODAL_ID} .gsi-controls {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        box-sizing: border-box;
      }
      #${MODAL_ID} .gsi-footer {
        flex-shrink: 0;
        padding: 12px 18px;
        border-top: 1px solid #2a2c32;
        background: #18191c;
        display: flex;
        align-items: center;
        gap: 8px;
        box-sizing: border-box;
      }
      @media (max-width: 767px) {
        #${MODAL_ID} {
          padding: 0;
        }
        #${MODAL_ID} .gsi-dialog {
          width: 100vw;
          height: 100dvh;
          max-width: 100vw;
          max-height: 100dvh;
          border-radius: 0;
          border: none;
        }
        #${MODAL_ID} .gsi-header {
          padding: 12px 14px 12px 16px;
        }
        #${MODAL_ID} .gsi-body {
          flex-direction: column;
        }
        #${MODAL_ID} .gsi-preview {
          flex: 0 0 38dvh;
          max-height: 38dvh;
          padding: 14px 12px;
          border-bottom: 1px solid #2a2c32;
        }
        #${MODAL_ID} .gsi-sidebar {
          width: 100%;
          flex: 1;
          min-height: 0;
          border-left: none;
        }
        #${MODAL_ID} .gsi-controls {
          padding: 14px 16px;
          gap: 12px;
        }
        #${MODAL_ID} .gsi-footer {
          padding: 10px 16px calc(12px + env(safe-area-inset-bottom, 0px)) 16px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createCheckIconSvg(size = 16) {
    return svgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.4',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, [
      svgEl('polyline', { points: '20 6 9 17 4 12' }),
    ]);
  }

  // ===== 開啟分享設定與預覽 Modal =====
  function openShareModal(initialSelection = null) {
    document.getElementById(MODAL_ID)?.remove();
    hideSelectionPopover();
    ensureModalResponsiveStyle();

    const selectionData = initialSelection || captureCurrentSelection();
    const hasConv = hasAnyConversation();

    if (!selectionData && !hasConv) {
      showToast(T.noContentToast, true);
      return;
    }

    const prefs = loadPrefs();
    let mode = selectionData ? 'selection' : 'turns';

    let turns = null;
    const selectedIndices = new Set();

    function ensureTurnsLoaded() {
      if (turns !== null) return turns;
      turns = extractTurns();
      if (turns.length > 0) {
        const defaults = turns.length <= 3 ? turns.map((t) => t.index) : [turns[turns.length - 1].index];
        defaults.forEach((i) => selectedIndices.add(i));
      }
      return turns;
    }

    if (mode === 'turns') ensureTurnsLoaded();

    const overlay = el('div', {}, { id: MODAL_ID });

    function closeModal() {
      resizeObserver?.disconnect();
      document.removeEventListener('keydown', onModalKeyDown);
      overlay.remove();
    }

    function onModalKeyDown(e) {
      if (e.key === 'Escape') closeModal();
    }
    document.addEventListener('keydown', onModalKeyDown);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    const dialog = el('div', {}, { className: 'gsi-dialog' });

    const closeBtn = el('button', {
      width: '32px',
      height: '32px',
      borderRadius: '8px',
      background: 'transparent',
      border: 'none',
      color: '#9ca3af',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.15s, color 0.15s',
    }, {
      type: 'button',
      'aria-label': 'Close',
      onClick: closeModal,
    }, [createCloseIconSvg(16)]);

    closeBtn.addEventListener('mouseenter', () => {
      closeBtn.style.background = 'rgba(255, 255, 255, 0.08)';
      closeBtn.style.color = '#ffffff';
    });
    closeBtn.addEventListener('mouseleave', () => {
      closeBtn.style.background = 'transparent';
      closeBtn.style.color = '#9ca3af';
    });

    const modalHeader = el('div', {}, { className: 'gsi-header' }, [
      el('div', { fontSize: '16px', fontWeight: '700', color: '#ffffff' }, { text: T.modalTitle }),
      closeBtn,
    ]);

    const modalBody = el('div', {}, { className: 'gsi-body' });
    const previewWrap = el('div', {}, { className: 'gsi-preview' });
    const sidebar = el('div', {}, { className: 'gsi-sidebar' });
    const controlsScroll = el('div', {}, { className: 'gsi-controls' });

    let currentCardEl = null;
    let currentStageEl = null;
    let rafId = null;

    function fitPreviewScale() {
      if (!currentCardEl || !currentStageEl) return;
      const cs = window.getComputedStyle(previewWrap);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const availW = Math.max(180, previewWrap.clientWidth - padX);
      const cardW = Number(prefs.cardWidth) || 440;
      const scale = cardW > availW ? availW / cardW : 1;

      currentCardEl.style.transformOrigin = 'top left';
      currentCardEl.style.transform = scale < 1 ? `scale(${scale})` : '';

      const naturalH = currentCardEl.offsetHeight || currentCardEl.scrollHeight || 0;
      currentStageEl.style.width = `${Math.round(cardW * scale)}px`;
      currentStageEl.style.height = naturalH ? `${Math.ceil(naturalH * scale)}px` : 'auto';
    }

    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => fitPreviewScale())
      : null;

    function refreshPreviewImmediate() {
      savePrefsDebounced(prefs);
      previewWrap.textContent = '';
      currentStageEl = null;

      if (mode === 'turns') {
        ensureTurnsLoaded();
        if (selectedIndices.size === 0) {
          previewWrap.appendChild(
            el('div', { color: '#8b8e95', marginTop: '40px', fontSize: '14px' }, { text: T.emptySelectionHint })
          );
          currentCardEl = null;
          return;
        }
      }

      currentCardEl = buildShareCard({ mode, selectionData, turns: turns || [], selectedIndices, prefs });
      currentCardEl.style.borderRadius = '14px';
      currentCardEl.style.boxShadow = '0 14px 44px rgba(0,0,0,0.5)';
      currentCardEl.style.flexShrink = '0';

      currentStageEl = el('div', {
        position: 'relative',
        flexShrink: '0',
      }, {}, [currentCardEl]);

      previewWrap.appendChild(currentStageEl);
      requestAnimationFrame(() => fitPreviewScale());
    }

    function refreshPreviewScheduled() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        refreshPreviewImmediate();
      });
    }

    const modeSpecificBox = el('div', { display: 'flex', flexDirection: 'column', gap: '10px' });

    function renderModeSpecificControls() {
      modeSpecificBox.textContent = '';
      if (mode === 'selection') {
        if (!selectionData.hasComplexNodes) {
          modeSpecificBox.appendChild(
            makeCheckRow(T.contextHighlight, prefs.contextHighlight, (v) => {
              prefs.contextHighlight = v;
              refreshPreviewImmediate();
            })
          );
        }
      } else {
        const list = ensureTurnsLoaded();
        const turnListBox = el('div', {
          maxHeight: '170px',
          overflowY: 'auto',
          border: '1px solid #2a2c32',
          borderRadius: '10px',
          padding: '6px',
          background: '#111215',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        });

        const checkboxes = [];
        list.forEach((turn, i) => {
          const cb = el('input', { cursor: 'pointer', marginTop: '2px', accentColor: ACCENT_COLOR }, { type: 'checkbox' });
          cb.checked = selectedIndices.has(turn.index);
          cb.addEventListener('change', () => {
            if (cb.checked) selectedIndices.add(turn.index);
            else selectedIndices.delete(turn.index);
            refreshPreviewImmediate();
          });
          checkboxes.push({ cb, index: turn.index });

          const previewTxt = (turn.userText || T.aiReplyFallback).replace(/\s+/g, ' ').slice(0, 28);
          turnListBox.appendChild(
            el('label', {
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              fontSize: '12px',
              color: '#d1d5db',
              cursor: 'pointer',
              padding: '4px',
            }, {}, [cb, el('span', { lineHeight: '1.35' }, { text: `#${i + 1} ${previewTxt}${previewTxt.length >= 28 ? '…' : ''}` })])
          );
        });

        const header = el('div', {
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: '#9ca3af',
        }, {}, [
          el('span', {}, { text: T.selectTurns(list.length) }),
          el('div', { display: 'flex', gap: '10px' }, {}, [
            el('button', { fontSize: '11.5px', color: ACCENT_LINK, background: 'none', border: 'none', cursor: 'pointer', padding: '0' }, {
              type: 'button',
              text: T.selectAll,
              onClick: () => {
                checkboxes.forEach(({ cb, index }) => { cb.checked = true; selectedIndices.add(index); });
                refreshPreviewImmediate();
              },
            }),
            el('button', { fontSize: '11.5px', color: ACCENT_LINK, background: 'none', border: 'none', cursor: 'pointer', padding: '0' }, {
              type: 'button',
              text: T.selectLast,
              onClick: () => {
                if (!list.length) return;
                selectedIndices.clear();
                const last = list[list.length - 1].index;
                selectedIndices.add(last);
                checkboxes.forEach(({ cb, index }) => { cb.checked = index === last; });
                refreshPreviewImmediate();
              },
            }),
          ]),
        ]);

        modeSpecificBox.appendChild(header);
        modeSpecificBox.appendChild(turnListBox);
      }
    }

    if (selectionData && hasConv) {
      controlsScroll.appendChild(
        makeSegmented(
          [['selection', T.modeSelection], ['turns', T.modeTurns]],
          mode,
          (v) => {
            mode = v;
            renderModeSpecificControls();
            refreshPreviewImmediate();
          }
        )
      );
    }

    controlsScroll.appendChild(
      makeSlider(T.cardWidth, 320, 720, 10, prefs.cardWidth, 'px', (v) => {
        prefs.cardWidth = v;
        savePrefsDebounced(prefs);
        if (currentCardEl) {
          currentCardEl.style.width = `${v}px`;
          fitPreviewScale();
        }
      })
    );
    controlsScroll.appendChild(
      makeSlider(T.fontSize, 12, 24, 1, prefs.fontSize, 'px', (v) => {
        prefs.fontSize = v;
        refreshPreviewScheduled();
      })
    );

    const fontInput = el('input', {
      width: '100%',
      boxSizing: 'border-box',
      padding: '7px 10px',
      borderRadius: '8px',
      border: '1px solid #2a2c32',
      background: '#111215',
      color: '#e5e7eb',
      fontSize: '12.5px',
      outline: 'none',
    }, {
      type: 'text',
      value: prefs.customFont || '',
      placeholder: T.fontPlaceholder,
    });
    fontInput.addEventListener('input', () => {
      prefs.customFont = fontInput.value;
      savePrefsDebounced(prefs);
      if (currentCardEl) {
        currentCardEl.style.fontFamily = fontInput.value.trim() || 'initial';
        fitPreviewScale();
      }
    });
    controlsScroll.appendChild(
      el('div', { display: 'flex', flexDirection: 'column', gap: '5px' }, {}, [
        el('div', { fontSize: '12.5px', color: '#9ca3af' }, { text: T.fontLabel }),
        fontInput,
      ])
    );

    const metaOptionsBox = el('div', {
      display: 'flex',
      flexDirection: 'column',
      gap: '7px',
      paddingLeft: '2px',
    });

    function syncMetaOptionsVisibility() {
      metaOptionsBox.style.display = prefs.metaPosition === 'none' ? 'none' : 'flex';
    }

    controlsScroll.appendChild(
      el('div', { display: 'flex', flexDirection: 'column', gap: '8px' }, {}, [
        el('div', { fontSize: '12.5px', color: '#9ca3af' }, { text: T.metaPosLabel }),
        makeSegmented(
          [['top', T.posTop], ['bottom', T.posBottom], ['none', T.posNone]],
          prefs.metaPosition,
          (v) => {
            prefs.metaPosition = v;
            syncMetaOptionsVisibility();
            refreshPreviewImmediate();
          }
        ),
        metaOptionsBox,
      ])
    );

    metaOptionsBox.appendChild(
      makeCheckRow(T.showLogo, prefs.showLogo, (v) => { prefs.showLogo = v; refreshPreviewImmediate(); })
    );
    metaOptionsBox.appendChild(
      makeCheckRow(T.showDateInfo, prefs.showDateInfo, (v) => { prefs.showDateInfo = v; refreshPreviewImmediate(); })
    );
    syncMetaOptionsVisibility();

    controlsScroll.appendChild(modeSpecificBox);
    renderModeSpecificControls();

    let isExporting = false;
    let copyFeedbackTimer = null;
    const copyIconWrap = el('span', { display: 'inline-flex', alignItems: 'center' }, {}, [createCopyIconSvg(16)]);
    const copyLabelSpan = el('span', {}, { text: T.copyBtn });

    function resetCopyBtnVisual() {
      copyIconWrap.textContent = '';
      copyIconWrap.appendChild(createCopyIconSvg(16));
      copyLabelSpan.textContent = T.copyBtn;
    }

    async function handleExport(action) {
      if (!currentCardEl || isExporting) return;
      isExporting = true;
      copyBtn.disabled = true;
      downloadBtn.disabled = true;
      clearTimeout(copyFeedbackTimer);

      if (action === 'copy') {
        copyLabelSpan.textContent = T.generating;
      } else {
        downloadBtn.textContent = '';
        downloadBtn.appendChild(createSpinnerIconSvg(18));
      }

      try {
        const blob = await renderCardToPngBlob(currentCardEl, 2);
        if (action === 'download') {
          const url = URL.createObjectURL(blob);
          const prefix = mode === 'selection' ? T.filePrefixSelection : T.filePrefixTurns;
          const a = el('a', {}, {
            href: url,
            download: `Google_Gemini_${prefix}_${formatDateISO()}.png`,
          });
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast(T.downloadedToast);
        } else {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          announceNative(T.copiedToast);
          copyIconWrap.textContent = '';
          copyIconWrap.appendChild(createCheckIconSvg(16));
          copyLabelSpan.textContent = T.copiedToast;
          copyFeedbackTimer = setTimeout(resetCopyBtnVisual, 1800);
        }
      } catch (err) {
        console.error('[Gemini Share Image]', err);
        showToast(T.failedToast, true);
        if (action === 'copy') resetCopyBtnVisual();
      } finally {
        isExporting = false;
        copyBtn.disabled = false;
        downloadBtn.disabled = false;
        if (action !== 'copy') {
          downloadBtn.textContent = '';
          downloadBtn.appendChild(createDownloadIconSvg(18));
        }
      }
    }

    const copyBtn = el('button', {
      flex: '1',
      height: '40px',
      padding: '0 14px',
      borderRadius: '10px',
      border: 'none',
      background: ACCENT_COLOR,
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '7px',
      transition: 'background 0.15s',
    }, {
      type: 'button',
      onClick: () => handleExport('copy'),
    }, [copyIconWrap, copyLabelSpan]);

    copyBtn.addEventListener('mouseenter', () => {
      if (!isExporting) copyBtn.style.background = ACCENT_HOVER;
    });
    copyBtn.addEventListener('mouseleave', () => {
      copyBtn.style.background = ACCENT_COLOR;
    });

    const downloadBtn = el('button', {
      width: '40px',
      height: '40px',
      flexShrink: '0',
      padding: '0',
      borderRadius: '10px',
      border: '1px solid #3b3e47',
      background: '#24262c',
      color: '#f3f4f6',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.15s, border-color 0.15s',
    }, {
      type: 'button',
      title: T.downloadBtn,
      'aria-label': T.downloadBtn,
      onClick: () => handleExport('download'),
    }, [createDownloadIconSvg(18)]);

    downloadBtn.addEventListener('mouseenter', () => {
      if (!isExporting) {
        downloadBtn.style.background = '#2f323a';
        downloadBtn.style.borderColor = '#4b4f5c';
      }
    });
    downloadBtn.addEventListener('mouseleave', () => {
      downloadBtn.style.background = '#24262c';
      downloadBtn.style.borderColor = '#3b3e47';
    });

    const actionFooter = el('div', {}, { className: 'gsi-footer' }, [copyBtn, downloadBtn]);

    sidebar.appendChild(controlsScroll);
    sidebar.appendChild(actionFooter);

    modalBody.appendChild(previewWrap);
    modalBody.appendChild(sidebar);

    dialog.appendChild(modalHeader);
    dialog.appendChild(modalBody);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    resizeObserver?.observe(previewWrap);
    refreshPreviewImmediate();
  }

  // ===== 偵測原生按鈕實際繪製的背景色（含 ::before） =====
  function pickVisibleBg(elements) {
    for (const node of elements) {
      if (!node) continue;
      for (const pseudo of [null, '::before']) {
        const bg = window.getComputedStyle(node, pseudo).backgroundColor;
        if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
          return bg;
        }
      }
    }
    return '#1e1f20';
  }

  // ===== 無縫合併進 Gemini 原生 <highlight-to-ask-menu> =====
  function injectIntoNativeHighlightMenu(menuEl) {
    if (!menuEl || menuEl.hasAttribute(MERGED_MENU_ATTR)) return;
    ensureMergedMenuStyle();

    requestAnimationFrame(() => {
      if (!menuEl.isConnected || menuEl.hasAttribute(MERGED_MENU_ATTR)) return;

      const gemBtn = menuEl.querySelector('gem-button');
      const nativeBtn = menuEl.querySelector('button');
      const cs = nativeBtn ? window.getComputedStyle(nativeBtn) : null;

      const bg = pickVisibleBg([nativeBtn, gemBtn, menuEl]);
      const fg = cs ? cs.color : '#e3e3e3';
      const height = cs && parseFloat(cs.height) > 20 ? cs.height : '40px';
      const fontFamily = cs ? cs.fontFamily : 'inherit';
      const fontSize = cs ? cs.fontSize : '14px';
      const boxShadow =
        (cs && cs.boxShadow !== 'none' && cs.boxShadow) ||
        (gemBtn && window.getComputedStyle(gemBtn).boxShadow !== 'none' && window.getComputedStyle(gemBtn).boxShadow) ||
        '0 2px 10px rgba(0,0,0,0.35)';
      const border = cs && cs.borderWidth !== '0px' ? cs.border : 'none';

      Object.assign(menuEl.style, {
        display: 'inline-flex',
        alignItems: 'center',
        height,
        borderRadius: '999px',
        backgroundColor: bg,
        boxShadow,
        border,
        overflow: 'hidden',
      });

      if (gemBtn) {
        gemBtn.style.display = 'inline-flex';
        gemBtn.style.alignItems = 'center';
        gemBtn.style.height = '100%';
      }

      menuEl.setAttribute(MERGED_MENU_ATTR, '1');

      const divider = el('span', {
        width: '1px',
        height: '18px',
        backgroundColor: 'rgba(128, 128, 128, 0.28)',
        flexShrink: '0',
      });

      const shareBtn = el('button', {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        height: '100%',
        padding: '0 16px 0 13px',
        borderRadius: '0',
        border: 'none',
        backgroundColor: 'transparent',
        color: fg,
        fontSize,
        fontWeight: '500',
        fontFamily,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'background-color 0.15s',
      }, {
        type: 'button',
        [NATIVE_BTN_ATTR]: '1',
        'aria-label': T.shareImgAria,
      }, [
        createShareIconSvg(16),
        el('span', {}, { text: T.shareImg }),
      ]);

      shareBtn.addEventListener('mouseenter', () => {
        shareBtn.style.backgroundColor = 'rgba(128, 128, 128, 0.14)';
      });
      shareBtn.addEventListener('mouseleave', () => {
        shareBtn.style.backgroundColor = 'transparent';
      });

      shareBtn.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const selData = captureCurrentSelection();
        if (selData) openShareModal(selData);
      });

      menuEl.appendChild(divider);
      menuEl.appendChild(shareBtn);
      hideSelectionPopover();
    });
  }

  // ===== 備援浮動按鈕（僅在無原生選單的區域反白時顯示） =====
  let pendingSelectionData = null;
  let fallbackTimer = null;

  function hideSelectionPopover() {
    clearTimeout(fallbackTimer);
    document.getElementById(SEL_BTN_ID)?.remove();
    pendingSelectionData = null;
  }

  function showSelectionPopover(rect, selData) {
    hideSelectionPopover();
    pendingSelectionData = selData;

    const top = Math.max(12, rect.top - 44);
    const left = Math.min(window.innerWidth - 150, Math.max(12, rect.left + rect.width / 2 - 64));

    const pop = el('button', {
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      zIndex: '2147483645',
      padding: '7px 13px',
      borderRadius: '999px',
      border: '1px solid rgba(255,255,255,0.16)',
      background: '#1e1f20',
      color: '#e3e3e3',
      fontSize: '12.5px',
      fontWeight: '600',
      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    }, { id: SEL_BTN_ID, type: 'button' }, [
      createShareIconSvg(14),
      el('span', {}, { text: T.shareImg }),
    ]);

    pop.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const captured = pendingSelectionData;
      openShareModal(captured);
    });

    document.body.appendChild(pop);
  }

  document.addEventListener('mouseup', (e) => {
    if (
      e.target?.closest?.(
        `#${SEL_BTN_ID}, #${MODAL_ID}, #${BTN_ID}, #${HIDE_PROMPT_ID}, highlight-to-ask-menu`
      )
    ) {
      return;
    }

    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(() => {
      const nativeMenu = document.querySelector('highlight-to-ask-menu');
      if (nativeMenu) {
        injectIntoNativeHighlightMenu(nativeMenu);
        return;
      }

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.toString().trim() || !isSelectionInConversation(sel)) {
        hideSelectionPopover();
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        hideSelectionPopover();
        return;
      }
      const selData = captureCurrentSelection();
      if (selData) showSelectionPopover(rect, selData);
    }, 160);
  });

  document.addEventListener('mousedown', (e) => {
    if (!e.target?.closest?.(`#${SEL_BTN_ID}, [${NATIVE_BTN_ATTR}]`)) {
      hideSelectionPopover();
    }
  });

  // ===== Tampermonkey 右鍵選單與隱藏懸浮按鈕提示 =====
  let menuCmdShareId = null;
  let menuCmdToggleFabId = null;
  let syncFabThemeButtonUI = null;

  function refreshMenuCommands() {
    if (typeof GM_registerMenuCommand !== 'function') return;
    if (typeof GM_unregisterMenuCommand === 'function') {
      if (menuCmdShareId !== null) {
        try { GM_unregisterMenuCommand(menuCmdShareId); } catch {}
      }
      if (menuCmdToggleFabId !== null) {
        try { GM_unregisterMenuCommand(menuCmdToggleFabId); } catch {}
      }
    }

    const prefs = loadPrefs();
    menuCmdShareId = GM_registerMenuCommand(T.menuCreateShare, () => {
      openShareModal(captureCurrentSelection());
    });

    const toggleLabel = prefs.fabHidden ? T.menuShowFab : T.menuHideFab;
    menuCmdToggleFabId = GM_registerMenuCommand(toggleLabel, () => {
      const latest = loadPrefs();
      latest.fabHidden = !latest.fabHidden;
      savePrefsImmediate(latest);
      if (latest.fabHidden) {
        document.getElementById(BTN_ID)?.remove();
        showToast(T.fabHiddenToast);
      } else {
        ensureFab();
        showToast(T.fabShownToast);
      }
      refreshMenuCommands();
    });
  }

  function openHideFabPrompt() {
    document.getElementById(HIDE_PROMPT_ID)?.remove();

    const overlay = el('div', {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483647',
      background: 'rgba(0,0,0,0.68)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }, { id: HIDE_PROMPT_ID });

    function closePrompt() {
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') closePrompt();
    }
    document.addEventListener('keydown', onKeyDown);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePrompt();
    });

    const cancelBtn = el('button', {
      padding: '8px 14px',
      borderRadius: '8px',
      border: '1px solid #3b3e47',
      background: '#24262c',
      color: '#e5e7eb',
      fontSize: '13px',
      fontWeight: '500',
      cursor: 'pointer',
    }, { type: 'button', text: T.hidePromptCancel, onClick: closePrompt });

    const confirmBtn = el('button', {
      padding: '8px 14px',
      borderRadius: '8px',
      border: 'none',
      background: ACCENT_COLOR,
      color: '#ffffff',
      fontSize: '13px',
      fontWeight: '600',
      cursor: 'pointer',
    }, {
      type: 'button',
      text: T.hidePromptConfirm,
      onClick: () => {
        const prefs = loadPrefs();
        prefs.fabHidden = true;
        savePrefsImmediate(prefs);
        document.getElementById(BTN_ID)?.remove();
        refreshMenuCommands();
        closePrompt();
        showToast(T.fabHiddenToast);
      },
    });

    const card = el('div', {
      width: 'min(380px, 92vw)',
      background: '#18191c',
      color: '#e5e7eb',
      borderRadius: '14px',
      border: '1px solid #2e3036',
      padding: '20px 22px',
      boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }, {}, [
      el('div', { fontSize: '15.5px', fontWeight: '700', color: '#ffffff' }, { text: T.hidePromptTitle }),
      el('div', { fontSize: '13.5px', lineHeight: '1.6', color: '#d1d5db' }, { text: T.hidePromptBody }),
      el('div', { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }, {}, [
        cancelBtn,
        confirmBtn,
      ]),
    ]);

    overlay.appendChild(card);
    document.body.appendChild(overlay);
  }

  // ===== 右下角圓形懸浮按鈕（懸停往上延伸出單圖示深淺主題切換與 × 隱藏鈕） =====
  function ensureFab() {
    const prefs = loadPrefs();
    if (prefs.fabHidden) {
      document.getElementById(BTN_ID)?.remove();
      return;
    }
    if (document.getElementById(BTN_ID)) return;

    let collapseTimer = null;

    const capsule = el('div', {
      position: 'fixed',
      right: '24px',
      bottom: '24px',
      zIndex: '2147483640',
      width: '44px',
      borderRadius: '999px',
      border: '1px solid rgba(255,255,255,0.14)',
      background: '#1e1f20',
      boxShadow: '0 6px 20px rgba(0,0,0,0.38)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      overflow: 'hidden',
      transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
    }, { id: BTN_ID });

    const extraTray = el('div', {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px',
      width: '100%',
      maxHeight: '0px',
      opacity: '0',
      paddingTop: '0px',
      pointerEvents: 'none',
      transform: 'translateY(8px)',
      transition:
        'max-height 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.18s ease, padding-top 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
    });

    const hideBtn = el('button', {
      width: '26px',
      height: '26px',
      padding: '0',
      borderRadius: '50%',
      border: 'none',
      background: 'transparent',
      color: '#9ca3af',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.15s, color 0.15s',
    }, {
      type: 'button',
      title: T.fabHideAria,
      'aria-label': T.fabHideAria,
    }, [createCloseIconSvg(12)]);

    hideBtn.addEventListener('mouseenter', () => {
      hideBtn.style.background = 'rgba(239, 68, 68, 0.18)';
      hideBtn.style.color = '#fca5a5';
    });
    hideBtn.addEventListener('mouseleave', () => {
      hideBtn.style.background = 'transparent';
      hideBtn.style.color = '#9ca3af';
    });
    hideBtn.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      setExpanded(false);
      openHideFabPrompt();
    });

    const themeBtn = el('button', {
      width: '34px',
      height: '34px',
      padding: '0',
      borderRadius: '50%',
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.15s, color 0.15s, transform 0.15s',
    }, { type: 'button' });

    function renderThemeBtnState() {
      const cur = loadPrefs().themeKey;
      const isDark = cur !== 'light';
      const label = isDark ? T.themeToggleDarkAria : T.themeToggleLightAria;
      themeBtn.setAttribute('title', label);
      themeBtn.setAttribute('aria-label', label);
      themeBtn.style.color = isDark ? '#93c5fd' : '#fbbf24';
      themeBtn.textContent = '';
      themeBtn.appendChild(isDark ? createMoonIconSvg(16) : createSunIconSvg(17));
    }
    syncFabThemeButtonUI = renderThemeBtnState;
    renderThemeBtnState();

    themeBtn.addEventListener('mouseenter', () => {
      themeBtn.style.background = 'rgba(255,255,255,0.1)';
    });
    themeBtn.addEventListener('mouseleave', () => {
      themeBtn.style.background = 'transparent';
    });
    themeBtn.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const curPrefs = loadPrefs();
      curPrefs.themeKey = curPrefs.themeKey === 'light' ? 'dark' : 'light';
      savePrefsImmediate(curPrefs);
      renderThemeBtnState();
      showToast(curPrefs.themeKey === 'dark' ? T.themeSwitchedDark : T.themeSwitchedLight);
    });

    const trayDivider = el('div', {
      width: '22px',
      height: '1px',
      background: 'rgba(255,255,255,0.12)',
      marginTop: '2px',
    });

    extraTray.appendChild(hideBtn);
    extraTray.appendChild(themeBtn);
    extraTray.appendChild(trayDivider);

    const mainBtn = el('button', {
      width: '44px',
      height: '44px',
      flexShrink: '0',
      padding: '0',
      borderRadius: '50%',
      border: 'none',
      background: 'transparent',
      color: '#e3e3e3',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.15s, color 0.15s',
    }, {
      type: 'button',
      title: T.fabAria,
      'aria-label': T.fabAria,
    }, [createShareIconSvg(20)]);

    mainBtn.addEventListener('mouseenter', () => {
      mainBtn.style.background = 'rgba(255,255,255,0.08)';
      mainBtn.style.color = '#ffffff';
    });
    mainBtn.addEventListener('mouseleave', () => {
      mainBtn.style.background = 'transparent';
      mainBtn.style.color = '#e3e3e3';
    });
    mainBtn.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      openShareModal(captureCurrentSelection());
    });

    function setExpanded(expanded) {
      if (expanded) {
        renderThemeBtnState();
        extraTray.style.maxHeight = '84px';
        extraTray.style.opacity = '1';
        extraTray.style.paddingTop = '6px';
        extraTray.style.pointerEvents = 'auto';
        extraTray.style.transform = 'translateY(0)';
        capsule.style.borderColor = 'rgba(255,255,255,0.24)';
        capsule.style.boxShadow = '0 10px 28px rgba(0,0,0,0.48)';
      } else {
        extraTray.style.maxHeight = '0px';
        extraTray.style.opacity = '0';
        extraTray.style.paddingTop = '0px';
        extraTray.style.pointerEvents = 'none';
        extraTray.style.transform = 'translateY(8px)';
        capsule.style.borderColor = 'rgba(255,255,255,0.14)';
        capsule.style.boxShadow = '0 6px 20px rgba(0,0,0,0.38)';
      }
    }

    capsule.addEventListener('mouseenter', () => {
      clearTimeout(collapseTimer);
      setExpanded(true);
    });
    capsule.addEventListener('mouseleave', () => {
      clearTimeout(collapseTimer);
      collapseTimer = setTimeout(() => setExpanded(false), 90);
    });

    capsule.appendChild(extraTray);
    capsule.appendChild(mainBtn);
    document.body.appendChild(capsule);
  }

  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    ensureFab();
    syncFabThemeButtonUI?.();
    refreshMenuCommands();
  });

  // ===== 精準監聽 .cdk-overlay-container（串流與長對話零效能負擔） =====
  let overlayObserver = null;
  let observedOverlayEl = null;

  function attachOverlayObserver() {
    const container = document.querySelector('.cdk-overlay-container');
    if (!container || container === observedOverlayEl) return;

    overlayObserver?.disconnect();
    observedOverlayEl = container;

    const existing = container.querySelector('highlight-to-ask-menu');
    if (existing) injectIntoNativeHighlightMenu(existing);

    overlayObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (node.tagName === 'HIGHLIGHT-TO-ASK-MENU') {
            injectIntoNativeHighlightMenu(node);
          } else if (node.querySelector) {
            const menu = node.querySelector('highlight-to-ask-menu');
            if (menu) injectIntoNativeHighlightMenu(menu);
          }
        }
      }
    });
    overlayObserver.observe(container, { childList: true, subtree: true });
  }

  refreshMenuCommands();
  ensureFab();
  attachOverlayObserver();

  const bodyObserver = new MutationObserver(() => {
    ensureFab();
    attachOverlayObserver();
  });
  bodyObserver.observe(document.body, { childList: true, subtree: false });
})();
