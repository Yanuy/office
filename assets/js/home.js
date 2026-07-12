/* ============================================================
   AIOffice — home.js  门户逻辑（视图路由 / 首页 / 专页 / 模板 / 最近）
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, esc, icon, mountIcons, toast, thumbHTML, timeAgo } = window.AIO;
  const { TYPES, TEMPLATES, TPL_CATS, RECENTS, EXAMPLE_PROMPTS } = window.AIO_DATA;

  const state = {
    heroType: "slides",
    recentFilter: "all",
    recentView: "list",
    tplType: "all",
    tplCat: "全部",
    search: ""
  };

  /* ============ 视图路由（hash） ============ */
  const VIEWS = ["home", "recent", "templates", "slides", "docs", "sheets", "sites"];
  function go(view) {
    if (!VIEWS.includes(view)) view = "home";
    $$(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
    $$(".nav-item[data-view]").forEach((n) => n.classList.toggle("active", n.dataset.view === view));
    $$("#tabbar button[data-view]").forEach((n) => n.classList.toggle("active", n.dataset.view === view));
    if (location.hash !== "#" + view) history.replaceState(null, "", "#" + view);
    closeNav();
    window.scrollTo({ top: 0 });
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-view],[data-goto]");
    if (!t) return;
    const v = t.dataset.goto || t.dataset.view;
    if (v && VIEWS.includes(v)) go(v);
  });
  window.addEventListener("hashchange", () => go(location.hash.slice(1)));

  /* ============ 移动端抽屉导航 ============ */
  const nav = $("#sideNav"), scrim = $("#navScrim");
  function closeNav() { nav.classList.remove("open"); scrim.classList.remove("show"); }
  $("#menuBtn").addEventListener("click", () => { nav.classList.add("open"); scrim.classList.add("show"); });
  scrim.addEventListener("click", closeNav);

  /* ============ 首页 Hero ============ */
  function renderHeroTypes() {
    $("#heroTypes").innerHTML = Object.entries(TYPES).map(([k, t]) =>
      `<button class="hero-type ${k === state.heroType ? "active" : ""}" data-type="${k}">${icon(t.icon)}${t.name}</button>`
    ).join("");
    $("#heroExamples").innerHTML = EXAMPLE_PROMPTS[state.heroType].map((p) =>
      `<button class="ex">${esc(p)}</button>`
    ).join("");
  }
  $("#heroTypes").addEventListener("click", (e) => {
    const b = e.target.closest(".hero-type");
    if (!b) return;
    state.heroType = b.dataset.type;
    renderHeroTypes();
  });
  $("#heroExamples").addEventListener("click", (e) => {
    const b = e.target.closest(".ex");
    if (b) { $("#heroPrompt").value = b.textContent; $("#heroPrompt").focus(); }
  });
  const heroTa = $("#heroPrompt");
  heroTa.addEventListener("input", () => { heroTa.style.height = "auto"; heroTa.style.height = heroTa.scrollHeight + "px"; });
  heroTa.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); startCreate(); } });
  $("#heroGo").addEventListener("click", startCreate);
  function startCreate() {
    const p = heroTa.value.trim();
    location.href = `create.html?type=${state.heroType}${p ? "&prompt=" + encodeURIComponent(p) : ""}`;
  }

  /* ============ 快速创建卡片 ============ */
  $("#appCards").innerHTML = Object.entries(TYPES).map(([k, t]) => `
    <div class="app-card" style="--ac:${t.hex}" data-app="${k}" role="button" tabindex="0">
      <span class="go">${icon("chevR")}</span>
      <div class="row"><span class="app-dot ${k}">${icon(t.icon)}</span><b>${t.name}</b></div>
      <p>${t.desc}</p>
    </div>`).join("");
  $("#appCards").addEventListener("click", (e) => {
    const c = e.target.closest(".app-card");
    if (c) go(c.dataset.app);
  });

  /* ============ 模板卡片渲染 ============ */
  function tplCard(t, opts = {}) {
    const ty = TYPES[t.type];
    return `
    <div class="tpl-card" data-tpl="${t.id}" data-type="${t.type}" role="button" tabindex="0">
      ${thumbHTML(t)}
      <div class="tpl-hover">
        <button class="btn btn-sm btn-primary" data-use>${icon("sparkle", "icon-sm")}使用模板</button>
      </div>
      <div class="tpl-meta">
        <div style="min-width:0"><div class="tpl-name">${esc(t.name)}</div><div class="tpl-cat">${esc(t.cat)}</div></div>
        <span class="type-badge ${t.type}">${icon(ty.icon)}${ty.short}</span>
      </div>
    </div>`;
  }
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".tpl-card[data-tpl]");
    if (!card) return;
    location.href = `create.html?type=${card.dataset.type}&tpl=${card.dataset.tpl}`;
  });

  $("#homeTpls").innerHTML = TEMPLATES.slice(0, 8).map((t) => tplCard(t)).join("");

  /* ============ 最近文件 ============ */
  function fileRow(f) {
    const ty = TYPES[f.type];
    return `
    <div class="file-row" data-open="${f.type}" data-name="${esc(f.name)}">
      <span class="app-dot ${f.type}" style="width:36px;height:36px">${icon(ty.icon)}</span>
      <div style="min-width:0">
        <div class="f-name">${esc(f.name)}</div>
        <div class="f-sub">${ty.name} · ${esc(f.owner)}</div>
      </div>
      <span class="f-col">${timeAgo(f.mins)}</span>
      <span class="f-col f-owner">${esc(f.owner)}</span>
      <div class="f-actions">
        <button class="icon-btn star ${f.starred ? "on" : ""}" title="收藏" data-star>${icon("star", "icon-sm")}</button>
        <button class="icon-btn" title="更多" data-more>${icon("more", "icon-sm")}</button>
      </div>
    </div>`;
  }
  function fileCard(f) {
    const ty = TYPES[f.type];
    const tpl = TEMPLATES.find((t) => t.id === f.tpl) || TEMPLATES[0];
    return `
    <div class="file-card" data-open="${f.type}" data-name="${esc(f.name)}">
      ${thumbHTML({ ...tpl, type: f.type })}
      <div class="fc-meta">
        <span class="app-dot ${f.type}">${icon(ty.icon)}</span>
        <div style="min-width:0"><b>${esc(f.name)}</b><span>${timeAgo(f.mins)}</span></div>
      </div>
    </div>`;
  }

  $("#homeRecents").innerHTML = RECENTS.slice(0, 5).map(fileRow).join("");

  function filteredRecents(type) {
    let list = RECENTS;
    if (type && type !== "all") list = list.filter((f) => (type === "starred" ? f.starred : f.type === type));
    if (state.search) list = list.filter((f) => f.name.toLowerCase().includes(state.search));
    return list;
  }
  function renderRecentFilter() {
    const chips = [["all", "全部"], ["starred", "已收藏"], ...Object.entries(TYPES).map(([k, t]) => [k, t.short])];
    $("#recentFilter").innerHTML = chips.map(([k, label]) =>
      `<button class="chip ${state.recentFilter === k ? "active" : ""}" data-f="${k}">${label}</button>`).join("");
  }
  function renderRecents() {
    renderRecentFilter();
    const list = filteredRecents(state.recentFilter);
    const box = $("#recentContainer");
    if (!list.length) {
      box.innerHTML = `<div class="empty-state">${icon("folder")}<p>没有符合条件的文件</p></div>`;
    } else if (state.recentView === "grid") {
      box.innerHTML = `<div class="file-grid">${list.map(fileCard).join("")}</div>`;
    } else {
      box.innerHTML = `<div class="file-table">${list.map(fileRow).join("")}</div>`;
    }
    $("#viewList").classList.toggle("active", state.recentView === "list");
    $("#viewGrid").classList.toggle("active", state.recentView === "grid");
    mountIcons(box);
  }
  $("#recentFilter").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) { state.recentFilter = c.dataset.f; renderRecents(); }
  });
  $("#viewList").addEventListener("click", () => { state.recentView = "list"; renderRecents(); });
  $("#viewGrid").addEventListener("click", () => { state.recentView = "grid"; renderRecents(); });

  /* 打开文件 → 编辑器；收藏切换 */
  document.addEventListener("click", (e) => {
    const star = e.target.closest("[data-star]");
    if (star) {
      e.stopPropagation();
      star.classList.toggle("on");
      const row = star.closest("[data-name]");
      const f = RECENTS.find((x) => x.name === row?.dataset.name);
      if (f) f.starred = !f.starred;
      toast(star.classList.contains("on") ? "已加入收藏" : "已取消收藏", "star");
      return;
    }
    if (e.target.closest("[data-more]")) { e.stopPropagation(); toast("更多操作即将上线", "more"); return; }
    const row = e.target.closest("[data-open]");
    if (row) location.href = `editor.html?type=${row.dataset.open}&name=${encodeURIComponent(row.dataset.name)}`;
  });

  /* ============ 模板中心 ============ */
  function renderTplFilter() {
    const chips = [["all", "全部"], ...Object.entries(TYPES).map(([k, t]) => [k, t.name])];
    $("#tplTypeFilter").innerHTML = chips.map(([k, label]) =>
      `<button class="chip ${state.tplType === k ? "active" : ""}" data-f="${k}">${label}</button>`).join("");
    $("#tplCatFilter").innerHTML = TPL_CATS.map((c) =>
      `<option ${c === state.tplCat ? "selected" : ""}>${c}</option>`).join("");
  }
  function renderTplGrid() {
    renderTplFilter();
    let list = TEMPLATES;
    if (state.tplType !== "all") list = list.filter((t) => t.type === state.tplType);
    if (state.tplCat !== "全部") list = list.filter((t) => t.cat === state.tplCat);
    if (state.search) list = list.filter((t) => (t.name + t.cat).toLowerCase().includes(state.search));
    $("#tplGrid").innerHTML = list.length
      ? list.map((t) => tplCard(t)).join("")
      : `<div class="empty-state" style="grid-column:1/-1">${icon("template")}<p>没有找到匹配的模板</p></div>`;
    mountIcons($("#tplGrid"));
  }
  $("#tplTypeFilter").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) { state.tplType = c.dataset.f; renderTplGrid(); }
  });
  $("#tplCatFilter").addEventListener("change", (e) => { state.tplCat = e.target.value; renderTplGrid(); });

  /* ============ 应用专页（slides/docs/sheets/sites） ============ */
  function renderAppView(key) {
    const t = TYPES[key];
    const tpls = TEMPLATES.filter((x) => x.type === key);
    const files = RECENTS.filter((x) => x.type === key);
    $(`.view[data-view="${key}"]`).innerHTML = `
      <div class="app-hero ${key}" style="--ah:${t.hex}">
        <h1><span class="app-dot ${key}" style="width:42px;height:42px;border-radius:12px">${icon(t.icon)}</span>${t.name}</h1>
        <p>${t.desc}。支持 AI 大纲、精选模板与实时协作编辑。</p>
        <div class="hero-actions">
          <a class="btn btn-lg btn-white" href="create.html?type=${key}">${icon("sparkle")}AI 生成${t.short}</a>
          <a class="btn btn-lg btn-glass" href="editor.html?type=${key}&name=${encodeURIComponent("未命名" + t.short)}">${icon("plus")}空白新建</a>
        </div>
      </div>

      <div class="section-head"><h2>开始方式</h2></div>
      <div class="start-row">
        <button class="start-card" onclick="location.href='create.html?type=${key}'">
          <span class="app-dot ai">${icon("sparkle")}</span><b>从一句话生成</b><span>描述想法，AI 生成大纲与内容</span>
        </button>
        <button class="start-card" onclick="location.href='editor.html?type=${key}&name=${encodeURIComponent("未命名" + t.short)}'">
          <span class="app-dot ${key}">${icon("plus")}</span><b>空白${t.short}</b><span>从零开始自由创作</span>
        </button>
        <button class="start-card" data-goto="templates">
          <span class="app-dot ${key}" style="opacity:.85">${icon("template")}</span><b>浏览模板</b><span>${tpls.length} 套精选设计</span>
        </button>
        <button class="start-card" onclick="AIO.toast('导入功能即将上线','download')">
          <span class="app-dot ${key}" style="opacity:.7">${icon("download")}</span><b>导入文件</b><span>从本地或云端导入</span>
        </button>
      </div>

      <div class="section-head"><h2>精选模板</h2><span class="spacer"></span>
        <button class="link-btn" data-goto="templates">更多${icon("chevR", "icon-sm")}</button></div>
      <div class="tpl-scroller">${tpls.map((x) => tplCard(x)).join("")}</div>

      <div class="section-head"><h2>最近的${t.short}</h2></div>
      ${files.length ? `<div class="file-table">${files.map(fileRow).join("")}</div>`
        : `<div class="empty-state">${icon(t.icon)}<p>还没有${t.short}，点击上方开始创建</p></div>`}
    `;
  }

  /* ============ 全局搜索 ============ */
  const searchInput = $("#globalSearch");
  searchInput.addEventListener("input", () => {
    state.search = searchInput.value.trim().toLowerCase();
    renderRecents(); renderTplGrid();
  });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchInput.focus(); }
  });

  /* ============ 初始化 ============ */
  renderHeroTypes();
  renderRecents();
  renderTplGrid();
  ["slides", "docs", "sheets", "sites"].forEach(renderAppView);
  mountIcons();
  go(location.hash.slice(1) || "home");
})();
