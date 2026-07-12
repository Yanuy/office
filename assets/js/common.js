/* ============================================================
   AIOffice — common.js  图标库 / 主题 / 通用工具
   ============================================================ */
(function () {
  "use strict";

  /* ---------- SVG 图标库（stroke 风格，24 viewBox） ---------- */
  const P = {
    sparkle: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    slides: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8"/><path d="M7 8h7M7 11.5h4.5"/>',
    docs: '<path d="M6 2.5h8L19 8v13.5H6z"/><path d="M14 2.5V8h5"/><path d="M9 12.5h6.5M9 16h6.5"/>',
    sheets: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9h17M3.5 14.5h17M9.5 3.5v17M15 3.5v17"/>',
    sites: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5s1.3-6.2 3.8-8.5z"/>',
    template: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    folder: '<path d="M3 6.5c0-1.1.9-2 2-2h4l2 2.5h8c1.1 0 2 .9 2 2v9.5c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>',
    moon: '<path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z"/>',
    menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    back: '<path d="m14 6-6 6 6 6"/>',
    chevR: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
    chevD: '<path d="m6 9.5 6 6 6-6"/>',
    grip: '<circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6V4.5h5V6M6.5 6.5l.8 13c0 .8.7 1.5 1.5 1.5h6.4c.8 0 1.5-.7 1.5-1.5l.8-13"/><path d="M10 10.5v7M14 10.5v7"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
    refresh: '<path d="M20 11.5A8 8 0 1 0 18.5 16"/><path d="M20 5v6.5h-6.5"/>',
    send: '<path d="M21 3.5 10.5 14M21 3.5l-6.8 17-3.7-6.5L4 10.3z"/>',
    share: '<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="M8.4 10.8 15.2 6.8M8.4 13.2l6.8 4"/>',
    more: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    wand: '<path d="m15 5 4 4M6.5 21.5 2.5 17.5 14 6l4 4z"/><path d="M19 2.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z"/>',
    text: '<path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m5 18 5-5 3.5 3.5L16 14l4.5 4.5"/>',
    shape: '<circle cx="8.5" cy="8.5" r="5"/><rect x="10.5" y="10.5" width="10" height="10" rx="1.5"/>',
    palette: '<path d="M12 21.5a9.5 9.5 0 1 1 9.5-9.5c0 2-1.5 3.2-3.2 3.2h-2.1c-1.4 0-2.4 1.2-1.9 2.5.5 1.4-.4 3.8-2.3 3.8z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2a2 2 0 1 1-4.1 0V21a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H2.5a2 2 0 1 1 0-4.1H3a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V2.5a2 2 0 1 1 4.1 0V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9V9c.3.6.9 1 1.6 1h.2a2 2 0 1 1 0 4.1H21a1.7 1.7 0 0 0-1.6 1z"/>',
    check: '<path d="m4.5 12.5 5 5L19.5 7"/>',
    bold: '<path d="M7 4.5h6a3.5 3.5 0 0 1 0 7H7zM7 11.5h7a3.5 3.5 0 0 1 0 7H7z"/>',
    italic: '<path d="M10 4.5h9M5 19.5h9M14.5 4.5l-5 15"/>',
    alignL: '<path d="M4 6h16M4 10.5h10M4 15h16M4 19.5h10"/>',
    alignC: '<path d="M4 6h16M7 10.5h10M4 15h16M7 19.5h10"/>',
    alignR: '<path d="M4 6h16M10 10.5h10M4 15h16M10 19.5h10"/>',
    play: '<path d="M7 4.5 19 12 7 19.5z"/>',
    download: '<path d="M12 3.5v12M7 11l5 5 5-5"/><path d="M4.5 20.5h15"/>',
    outline: '<path d="M8.5 5.5H21M8.5 12H21M8.5 18.5H21"/><rect x="3" y="4" width="3" height="3" rx=".8"/><rect x="3" y="10.5" width="3" height="3" rx=".8"/><rect x="3" y="17" width="3" height="3" rx=".8"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5"/>',
    heading: '<path d="M5 5v14M15 5v14M5 12h10"/><path d="M19.5 13.5V19M18 14.8l1.5-1.3"/>',
    undo: '<path d="M8 6.5 3.5 11 8 15.5"/><path d="M3.5 11h11a5 5 0 0 1 0 10H10"/>',
    redo: '<path d="M16 6.5 20.5 11 16 15.5"/><path d="M20.5 11h-11a5 5 0 0 0 0 10H14"/>',
    zap: '<path d="M13 2.5 4.5 13.5H11l-1 8L19.5 10.5H13z"/>'
  };

  function icon(name, cls) {
    return `<svg class="icon ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.sparkle}</svg>`;
  }

  /* [data-icon] 占位符自动替换 */
  function mountIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach((n) => {
      n.innerHTML = icon(n.dataset.icon, n.dataset.iconClass);
      n.removeAttribute("data-icon");
    });
  }

  /* ---------- 主题 ---------- */
  const THEME_KEY = "aioffice.theme";
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
      b.innerHTML = icon(t === "dark" ? "sun" : "moon");
      b.title = t === "dark" ? "切换到浅色模式" : "切换到深色模式";
    });
  }
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const t = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(t);
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-theme-toggle]");
      if (!b) return;
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(msg, ic) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = (ic ? icon(ic, "icon-sm") : icon("sparkle", "icon-sm")) + `<span>${msg}</span>`;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ---------- 小工具 ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const qs = (k) => new URLSearchParams(location.search).get(k);

  /* 模板缩略图 HTML（纯 CSS mockup） */
  function thumbHTML(tpl) {
    const v = `--tpl-a:${tpl.colors[0]};--tpl-b:${tpl.colors[1]};--tpl-bg:${tpl.colors[2]};--tpl-ink:${tpl.colors[3]};--tpl-ink-soft:${tpl.colors[3]}55`;
    if (tpl.type === "slides") {
      return `<div class="thumb t-slides ${tpl.variant || ""}" style="${v}">
        <span class="tl-shape"></span><span class="tl-shape s2"></span>
        <span class="tl-kicker"></span><span class="tl-title"></span><span class="tl-title short"></span>
        <span class="tl-line"></span><span class="tl-line" style="width:46%"></span></div>`;
    }
    if (tpl.type === "docs") {
      return `<div class="thumb t-docs" style="${v}"><div class="page">
        <i class="h"></i><i class="w95"></i><i class="w80"></i><i class="w95"></i><i class="w70"></i><i class="w80"></i></div></div>`;
    }
    if (tpl.type === "sheets") {
      let rows = `<div class="row head"><i></i><i></i><i></i><i></i></div>`;
      for (let r = 0; r < 4; r++) rows += `<div class="row"><i></i><i class="${r === 1 ? "hi" : ""}"></i><i></i><i class="${r === 3 ? "hi" : ""}"></i></div>`;
      return `<div class="thumb t-sheets" style="${v}">${rows}</div>`;
    }
    return `<div class="thumb t-sites" style="${v}">
      <div class="browser-bar"><i></i><i></i><i></i></div>
      <div class="hero"><i></i><i></i></div>
      <div class="cards"><i></i><i></i><i></i></div></div>`;
  }

  /* 相对时间 */
  function timeAgo(mins) {
    if (mins < 60) return `${mins} 分钟前`;
    if (mins < 60 * 24) return `${Math.floor(mins / 60)} 小时前`;
    const d = Math.floor(mins / 60 / 24);
    return d < 7 ? `${d} 天前` : `${Math.floor(d / 7)} 周前`;
  }

  window.AIO = { icon, mountIcons, initTheme, toast, $, $$, esc, qs, thumbHTML, timeAgo };
  initTheme();
  document.addEventListener("DOMContentLoaded", () => mountIcons());
})();
