/* ============================================================
   AIOffice — editor.js  编辑器（画布 / 大纲 / AI 助手 / 属性 / 设计）
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, esc, icon, mountIcons, toast, qs } = window.AIO;
  const { TYPES, TEMPLATES, SAMPLE_OUTLINES, THEMES, FONT_PAIRS } = window.AIO_DATA;

  const state = {
    type: qs("type") && TYPES[qs("type")] ? qs("type") : "slides",
    name: qs("name") || "未命名文件",
    tpl: TEMPLATES.find((t) => t.id === qs("tpl")) || null,
    outline: JSON.parse(JSON.stringify(SAMPLE_OUTLINES[qs("type") && TYPES[qs("type")] ? qs("type") : "slides"])),
    page: 0,               // 当前页 / 章节索引
    selected: null,        // {kind, label} 当前选中元素
    theme: 0,
    font: 0,
    layout: 0,
    zoom: 100
  };
  if (state.tpl) {
    const ti = THEMES.findIndex((t) => t.colors[0].toLowerCase() === state.tpl.colors[0].toLowerCase());
    if (ti >= 0) state.theme = ti;
  } else {
    /* 未指定模板时按应用类型给默认主题（表格偏绿、文档偏蓝等） */
    state.theme = { slides: 1, docs: 2, sheets: 3, sites: 2 }[state.type] ?? 0;
  }
  const T = () => TYPES[state.type];
  /* 从模板进入时优先用模板配色；用户在设计面板选主题后（tpl 置空）改用主题色 */
  const themeColors = () => (state.tpl ? state.tpl.colors : THEMES[state.theme].colors);

  /* ============ 顶栏 ============ */
  const dot = $("#edAppDot");
  dot.classList.add(state.type);
  dot.innerHTML = icon(T().icon);
  $("#edTitle").textContent = state.name;
  document.title = `${state.name} · AIOffice`;
  $("#edTitle").addEventListener("blur", () => {
    state.name = $("#edTitle").textContent.trim() || "未命名文件";
    document.title = `${state.name} · AIOffice`;
  });
  $("#edTitle").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
  $(".btn-share").addEventListener("click", () => toast("分享链接已复制（演示）", "share"));

  /* ============ 面板 tab 切换 ============ */
  function switchTab(group, val) {
    $$(`[data-${group}tab]`).forEach((b) => b.classList.toggle("active", b.dataset[group + "tab"] === val));
    $$(`[data-${group}view]`).forEach((v) => v.classList.toggle("active", v.dataset[group + "view"] === val));
  }
  $("#leftTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ltab]");
    if (b) switchTab("l", b.dataset.ltab);
  });
  $("#rightTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rtab]");
    if (b) switchTab("r", b.dataset.rtab);
  });

  /* ============ 移动端抽屉 ============ */
  const scrim = $("#edScrim");
  function closePanels() {
    $("#panelLeft").classList.remove("open");
    $("#panelRight").classList.remove("open");
    scrim.classList.remove("show");
    $$(".ed-mobilebar button").forEach((b) => b.classList.remove("active"));
  }
  scrim.addEventListener("click", closePanels);
  $$("[data-close-panel]").forEach((b) => b.addEventListener("click", closePanels));
  $(".ed-mobilebar").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mopen]");
    if (!b) return;
    const k = b.dataset.mopen;
    closePanels();
    b.classList.add("active");
    if (k === "left") $("#panelLeft").classList.add("open");
    else { $("#panelRight").classList.add("open"); switchTab("r", k === "ai" ? "ai" : k); }
    scrim.classList.add("show");
  });

  /* ============ 左侧：大纲树 ============ */
  function renderOutlineTree() {
    $("#outlineTree").innerHTML = `<div class="otree">
      ${state.outline.map((s, i) => `
        <button class="otree-item ${i === state.page ? "active" : ""}" data-page="${i}">
          ${icon("heading")}<span>${esc(s.title)}</span>
        </button>
        ${s.points.slice(0, 2).map((p) => `
        <button class="otree-item lv2" data-page="${i}">${icon("text")}<span>${esc(p)}</span></button>`).join("")}
      `).join("")}
    </div>`;
  }
  $("#outlineTree").addEventListener("click", (e) => {
    const b = e.target.closest("[data-page]");
    if (!b) return;
    state.page = +b.dataset.page;
    state.selected = null;
    renderAll();
    if (innerWidth <= 960) closePanels();
  });

  /* ============ 左侧：页面缩略图 ============ */
  function renderPageList() {
    const [a] = themeColors();
    if (state.type === "slides") {
      $("#pageList").innerHTML = `<div class="thumb-list">
        ${state.outline.map((s, i) => `
        <div class="slide-thumb ${i === state.page ? "active" : ""}" data-page="${i}" title="${esc(s.title)}">
          <span class="num">${i + 1}</span>
          <div class="mini" style="--tpl-a:${a}">
            <span class="m-accent"></span><span class="m-title"></span>
            <span class="m-line" style="top:48%"></span><span class="m-line" style="top:62%;width:56%"></span>
          </div>
        </div>`).join("")}
        <button class="add-slide-btn" id="addPage">${icon("plus", "icon-sm")}新增${T().unit}</button>
      </div>`;
    } else {
      $("#pageList").innerHTML = `<div class="otree">
        ${state.outline.map((s, i) => `
        <button class="otree-item ${i === state.page ? "active" : ""}" data-page="${i}">
          ${icon("layers")}<span>${i + 1} · ${esc(s.title)}</span>
        </button>`).join("")}
      </div>
      <button class="add-slide-btn" id="addPage" style="margin:10px 2px 0">${icon("plus", "icon-sm")}新增${T().unit}</button>`;
    }
  }
  $("#pageList").addEventListener("click", (e) => {
    if (e.target.closest("#addPage")) {
      state.outline.push({ title: `新${T().unit}`, points: ["点击编辑内容"] });
      state.page = state.outline.length - 1;
      renderAll();
      return;
    }
    const b = e.target.closest("[data-page]");
    if (b) { state.page = +b.dataset.page; state.selected = null; renderAll(); if (innerWidth <= 960) closePanels(); }
  });

  /* ============ 中央画布 ============ */
  function renderStage() {
    const [a, b] = themeColors();
    const sec = state.outline[state.page] || state.outline[0];
    const center = $("#stageCenter");
    const fontStack = FONT_PAIRS[state.font].stack;
    center.style.setProperty("--tpl-a", a);
    center.style.setProperty("--tpl-b", b);
    center.style.transform = `scale(${state.zoom / 100})`;
    center.style.transformOrigin = "center top";

    if (state.type === "slides") {
      center.innerHTML = `
      <div class="slide-canvas" id="canvas" style="font-family:${fontStack}">
        <div class="sc-band"></div>
        <div class="el el-title" data-el="标题" style="left:7%;top:20%;width:70%">${esc(sec.title)}</div>
        <div class="el el-text" data-el="正文列表" style="left:7%;top:42%;width:52%">
          <ul>${sec.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        </div>
        <div class="el el-img" data-el="图片占位" style="right:6%;top:40%;width:30%;height:44%;left:auto">${icon("image")}</div>
        <div class="el el-shape" data-el="装饰形状" style="left:7%;bottom:9%;width:13%;height:5%;background:linear-gradient(90deg,${a},${b})"></div>
      </div>`;
      $("#stageInfo").textContent = `第 ${state.page + 1} / ${state.outline.length} 页 · 16:9`;
    } else if (state.type === "docs") {
      center.innerHTML = `
      <div class="doc-canvas" id="canvas" style="font-family:${fontStack};--tpl-a:${a}">
        <h1 class="d-el el-like" data-el="文档标题">${esc(state.name)}</h1>
        <div class="d-meta">作者：宇文 · ${new Date().getFullYear()} 年 · AI 生成初稿</div>
        ${state.outline.map((s, i) => `
          <h2 class="d-el" data-el="标题 ${i + 1}" data-sec="${i}">${esc(s.title)}</h2>
          ${s.points.map((p) => `<p class="d-el" data-el="段落">${esc(p)}。这里是根据大纲生成的正文占位内容，用于展示排版效果与段落节奏，实际生成时将由 AI 填充完整论述。</p>`).join("")}
          ${i === 1 ? `<div class="d-quote d-el" data-el="引用">“好的工具会消失在创作过程里——你只需专注于想法本身。”</div>` : ""}
        `).join("")}
      </div>`;
      $("#stageInfo").textContent = `约 ${state.outline.length} 个章节 · A4`;
    } else if (state.type === "sheets") {
      renderSheet(center, a);
    } else {
      center.innerHTML = `
      <div class="site-canvas" id="canvas" style="font-family:${fontStack};--tpl-a:${a};--tpl-b:${b}">
        <div class="site-chrome"><i></i><i></i><i></i><span class="url">aioffice.site/preview</span></div>
        <div class="site-body">
          <div class="s-section" data-el="导航栏" data-sec="0"><span class="s-tag">导航栏</span>
            <div class="s-nav"><b>${esc(state.name)}</b><span>特性</span><span>定价</span><span>关于</span><span class="s-cta">立即体验</span></div>
          </div>
          <div class="s-section" data-el="Hero 首屏" data-sec="1"><span class="s-tag">Hero 首屏</span>
            <div class="s-hero"><h1>${esc(state.outline[1]?.points[0] || state.name)}</h1>
              <p>一句话描述你的产品价值 —— 由 AI 根据大纲自动撰写，可随时改写。</p>
              <span class="s-btn">开始使用</span></div>
          </div>
          <div class="s-section" data-el="核心特性" data-sec="2"><span class="s-tag">核心特性</span>
            <div style="text-align:center;padding-top:36px"><span class="s-feats-title">核心特性</span></div>
            <div class="s-feats">
              ${["AI 生成", "实时协作", "模板库"].map((f) => `<div class="s-feat"><i></i><b>${f}</b><p>两行简短描述，说明该特性给用户带来的价值。</p></div>`).join("")}
            </div>
          </div>
          <div class="s-section" data-el="定价方案" data-sec="3"><span class="s-tag">定价方案</span>
            <div class="s-price"><h2>定价方案</h2>
              <div class="cols">
                <div class="col"><b>免费版</b><div class="p">¥0</div><p>基础功能 · 个人使用</p></div>
                <div class="col hot"><b>专业版</b><div class="p">¥39</div><p>每月 · 全部 AI 能力</p></div>
                <div class="col"><b>企业版</b><div class="p">定制</div><p>私有部署 · 专属支持</p></div>
              </div>
            </div>
          </div>
          <div class="s-section" data-el="页脚" data-sec="4"><span class="s-tag">页脚</span>
            <div class="s-footer"><span>© 2026 ${esc(state.name)}</span><span>由 AIOffice 生成</span></div>
          </div>
        </div>
      </div>`;
      $("#stageInfo").textContent = `${state.outline.length} 个区块 · 响应式`;
    }
    mountIcons(center);
  }

  /* 表格画布（含公式栏与工作表标签） */
  const SHEET_DATA = [
    ["任务", "负责人", "状态", "开始", "结束", "进度"],
    ["需求梳理", "林晓", "已完成", "07-01", "07-04", "100%"],
    ["视觉设计", "苏芮", "进行中", "07-03", "07-15", "60%"],
    ["前端开发", "宇文", "进行中", "07-08", "07-28", "35%"],
    ["模型接入", "陈屿", "未开始", "07-20", "08-10", "0%"],
    ["联调测试", "全员", "未开始", "08-08", "08-20", "0%"],
    ["发布上线", "宇文", "未开始", "08-22", "08-25", "0%"]
  ];
  let selCell = { r: 1, c: 1 };
  function renderSheet(center, a) {
    center.style.transform = "";
    const cols = "ABCDEFGH".split("");
    center.innerHTML = `
    <div class="sheet-wrap" style="--tpl-a:${a}">
      <div class="formula-bar">
        <span class="cell-ref" id="cellRef">${cols[selCell.c - 1]}${selCell.r}</span>
        <span class="fx">fx</span>
        <input id="fxInput" value="${esc(SHEET_DATA[selCell.r - 1]?.[selCell.c - 1] ?? "")}" placeholder="输入值或公式…" />
      </div>
      <div class="sheet-scroll">
        <table class="sheet-table">
          <thead><tr><th></th>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
          <tbody>
            ${Array.from({ length: 14 }, (_, r) => `
            <tr><td>${r + 1}</td>
              ${cols.map((_, c) => {
                const v = SHEET_DATA[r]?.[c] ?? "";
                const head = r === 0 && c < 6;
                const num = /%$/.test(v);
                const sel = selCell.r === r + 1 && selCell.c === c + 1;
                return `<td class="${head ? "head-cell" : ""} ${num ? "num" : ""} ${sel ? "sel" : ""}" data-r="${r + 1}" data-c="${c + 1}">${esc(v)}</td>`;
              }).join("")}
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="sheet-tabs">
        ${state.outline.map((s, i) => `<button class="${i === state.page ? "active" : ""}" data-page="${i}">${esc(s.title.replace(/^工作表：/, ""))}</button>`).join("")}
        <button title="新增工作表" id="addSheet">＋</button>
      </div>
    </div>`;
    $("#stageInfo").textContent = `${state.outline.length} 张工作表`;
    $(".sheet-scroll").addEventListener("click", (e) => {
      const td = e.target.closest("td[data-r]");
      if (!td) return;
      selCell = { r: +td.dataset.r, c: +td.dataset.c };
      state.selected = { kind: "cell", label: `单元格 ${"ABCDEFGH"[selCell.c - 1]}${selCell.r}` };
      renderStage(); renderProps();
      switchTab("r", "props");
    });
    $(".sheet-tabs").addEventListener("click", (e) => {
      if (e.target.closest("#addSheet")) {
        state.outline.push({ title: `工作表：Sheet${state.outline.length + 1}`, points: [] });
        state.page = state.outline.length - 1; renderAll(); return;
      }
      const b = e.target.closest("[data-page]");
      if (b) { state.page = +b.dataset.page; renderAll(); }
    });
  }

  /* 画布元素选择 */
  $("#stageScroll").addEventListener("click", (e) => {
    const el = e.target.closest("[data-el]");
    const canvas = e.target.closest("#canvas");
    if (!el) {
      if (canvas || e.target.id === "stageScroll" || e.target.id === "stageCenter") {
        state.selected = null;
        $$(".el.selected, .d-el.selected, .s-section.selected").forEach((x) => x.classList.remove("selected"));
        renderProps();
      }
      return;
    }
    $$(".el.selected, .d-el.selected, .s-section.selected").forEach((x) => x.classList.remove("selected"));
    el.classList.add("selected");
    if (el.classList.contains("el") && !el.querySelector(".handle")) {
      el.insertAdjacentHTML("beforeend", ["tl", "tr", "bl", "br", "tm", "bm"].map((h) => `<span class="handle ${h}"></span>`).join(""));
    }
    state.selected = { kind: el.dataset.el, label: el.dataset.el };
    renderProps();
    if (innerWidth > 960) switchTab("r", "props");
  });

  /* 缩放 */
  $("#zoomRange").addEventListener("input", (e) => {
    state.zoom = +e.target.value;
    $("#zoomVal").textContent = state.zoom + "%";
    if (state.type !== "sheets") $("#stageCenter").style.transform = `scale(${state.zoom / 100})`;
  });

  /* ============ 右侧：AI 助手 ============ */
  const SUGGESTS = {
    slides: ["润色本页文案", "为本页推荐配图", "把要点改成图表", "精简为 3 个要点"],
    docs: ["润色选中段落", "扩写本章节", "生成摘要", "调整为正式语气"],
    sheets: ["生成汇总公式", "按状态设置条件格式", "插入数据图表", "检查数据异常"],
    sites: ["改写 Hero 标语", "调整配色更活泼", "增加客户评价区块", "生成 SEO 描述"]
  };
  const AI_REPLIES = [
    { text: "好的！我分析了当前内容，给你两个改进方向：", card: "① 把长句拆成短要点，信息密度更友好；② 首页标题可以更聚焦行动号召。", acts: ["应用建议 ①", "应用建议 ②"] },
    { text: "已根据上下文生成了一版更精炼的表述，你可以直接替换或继续调整。", card: "「用一句话，生成一份成稿」—— 比原句缩短 40%，保留核心信息。", acts: ["替换原文", "再来一版"] },
    { text: "没问题，这个改动我可以帮你完成。要注意的是当前处于演示版本，完整生成能力即将上线。", card: null, acts: ["知道了"] }
  ];
  let replyIdx = 0;
  function aiMsg(role, html) {
    const wrap = document.createElement("div");
    wrap.className = "msg " + role;
    wrap.innerHTML = `<span class="m-avatar">${role === "ai" ? icon("sparkle") : "宇"}</span><div class="m-bubble">${html}</div>`;
    $("#aiMsgs").appendChild(wrap);
    $("#aiMsgs").scrollTop = $("#aiMsgs").scrollHeight;
    return wrap;
  }
  function aiGreet() {
    aiMsg("ai", `你好！我是你的 AI 创作助手 ✨<br>我能帮你改写文案、调整结构、推荐设计。选中画布中的元素后，还可以针对性地优化它。`);
    renderSuggests();
  }
  function renderSuggests() {
    $("#aiSuggests").innerHTML = SUGGESTS[state.type].map((s) => `<button>${s}</button>`).join("");
  }
  function sendAI(text) {
    if (!text.trim()) return;
    aiMsg("user", esc(text));
    $("#aiInput").value = "";
    const typing = aiMsg("ai", `<span class="typing"><i></i><i></i><i></i></span>`);
    setTimeout(() => {
      const r = AI_REPLIES[replyIdx++ % AI_REPLIES.length];
      typing.querySelector(".m-bubble").innerHTML =
        esc(r.text) +
        (r.card ? `<div class="m-card">${esc(r.card)}</div>` : "") +
        (r.acts ? `<div class="m-acts">${r.acts.map((a) => `<button>${esc(a)}</button>`).join("")}</div>` : "");
      $("#aiMsgs").scrollTop = $("#aiMsgs").scrollHeight;
    }, 900);
  }
  $("#aiSend").addEventListener("click", () => sendAI($("#aiInput").value));
  $("#aiInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAI(e.target.value); }
  });
  $("#aiSuggests").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) sendAI(b.textContent);
  });
  $("#aiMsgs").addEventListener("click", (e) => {
    const b = e.target.closest(".m-acts button");
    if (b) toast(`「${b.textContent}」已记录（演示）`, "sparkle");
  });

  /* ============ 右侧：属性 ============ */
  const SWATCHES = ["#c43e1c", "#185abd", "#107c41", "#6d5ae6", "#e05c8a", "#f0b429", "#17181c", "#ffffff"];
  function renderProps() {
    const body = $("#propsBody");
    if (!state.selected) {
      body.innerHTML = `
      <div class="prop-empty">${icon("shape")}<p>在画布中点击任意元素<br>即可编辑它的属性</p></div>
      <div class="prop-group"><h4>${icon("layers", "icon-sm")} 当前${state.type === "slides" ? "页面" : T().unit}</h4>
        <div class="prop-row"><label>背景</label>
          <div class="swatches">${SWATCHES.slice(0, 6).map((c, i) => `<span class="swatch ${i === 7 ? "active" : ""}" style="background:${c}" data-c="${c}"></span>`).join("")}</div>
        </div>
        ${state.type === "slides" ? `
        <div class="prop-row"><label>切换</label>
          <div class="seg"><button class="active">无</button><button>淡入</button><button>推入</button></div>
        </div>` : ""}
        <button class="ai-mini-btn">${icon("sparkle", "icon-sm")}AI 重新设计本${state.type === "slides" ? "页" : T().unit}</button>
      </div>`;
      mountIcons(body);
      return;
    }
    const isText = /标题|正文|段落|文案|引用/.test(state.selected.kind);
    const isCell = state.selected.kind === "cell";
    body.innerHTML = `
      <div class="prop-group">
        <span class="prop-sel-tag">${icon(isText ? "text" : isCell ? "sheets" : "shape", "icon-sm")}${esc(state.selected.label)}</span>
      </div>
      ${!isCell ? `
      <div class="prop-group"><h4>${icon("shape", "icon-sm")} 位置与大小</h4>
        <div class="prop-row"><label>X</label><input class="prop-num" value="96" /><label style="width:20px;text-align:right">Y</label><input class="prop-num" value="128" /></div>
        <div class="prop-row"><label>宽</label><input class="prop-num" value="640" /><label style="width:20px;text-align:right">高</label><input class="prop-num" value="120" /></div>
        <div class="prop-row"><label>旋转</label><input type="range" class="prop-slider" min="0" max="360" value="0" /><input class="prop-num" style="flex:0 0 54px" value="0°" /></div>
      </div>` : `
      <div class="prop-group"><h4>${icon("sheets", "icon-sm")} 单元格格式</h4>
        <div class="prop-row"><label>格式</label>
          <div class="seg"><button class="active">常规</button><button>数字</button><button>百分比</button><button>日期</button></div>
        </div>
      </div>`}
      ${isText || isCell ? `
      <div class="prop-group"><h4>${icon("text", "icon-sm")} 文本</h4>
        <div class="prop-row">
          <select class="select" style="flex:1;height:34px;font-size:13px">
            <option>思源黑体</option><option>思源宋体</option><option>Segoe UI</option>
          </select>
          <input class="prop-num" style="flex:0 0 58px" value="18" />
        </div>
        <div class="prop-row">
          <div class="seg"><button class="active" title="加粗">${icon("bold")}</button><button title="斜体">${icon("italic")}</button></div>
          <div class="seg"><button class="active">${icon("alignL")}</button><button>${icon("alignC")}</button><button>${icon("alignR")}</button></div>
        </div>
        <div class="prop-row"><label>颜色</label>
          <div class="swatches">${SWATCHES.map((c, i) => `<span class="swatch ${i === 6 ? "active" : ""}" style="background:${c}" data-c="${c}"></span>`).join("")}</div>
        </div>
      </div>` : `
      <div class="prop-group"><h4>${icon("palette", "icon-sm")} 填充与描边</h4>
        <div class="prop-row"><label>填充</label>
          <div class="swatches">${SWATCHES.map((c, i) => `<span class="swatch ${i === 3 ? "active" : ""}" style="background:${c}" data-c="${c}"></span>`).join("")}</div>
        </div>
        <div class="prop-row"><label>圆角</label><input type="range" class="prop-slider" min="0" max="40" value="12" /></div>
        <div class="prop-row"><label>透明</label><input type="range" class="prop-slider" min="0" max="100" value="100" /></div>
      </div>`}
      <div class="prop-group">
        <button class="ai-mini-btn">${icon("wand", "icon-sm")}用 AI 改写 / 美化此元素</button>
      </div>`;
    mountIcons(body);
  }
  $("#propsBody").addEventListener("click", (e) => {
    const sw = e.target.closest(".swatch");
    if (sw) {
      sw.parentElement.querySelectorAll(".swatch").forEach((x) => x.classList.remove("active"));
      sw.classList.add("active");
      toast("颜色已应用（演示）", "palette");
      return;
    }
    const segBtn = e.target.closest(".seg button");
    if (segBtn) {
      segBtn.parentElement.querySelectorAll("button").forEach((x) => x.classList.remove("active"));
      segBtn.classList.add("active");
      return;
    }
    if (e.target.closest(".ai-mini-btn")) {
      switchTab("r", "ai");
      sendAI(state.selected ? `帮我优化「${state.selected.label}」` : "帮我重新设计当前页面");
    }
  });

  /* ============ 右侧：设计 ============ */
  function renderDesign() {
    const body = $("#designBody");
    body.innerHTML = `
      <div class="prop-group"><h4>${icon("palette", "icon-sm")} 主题配色</h4>
        <div class="theme-grid">
          ${THEMES.map((t, i) => `
          <button class="theme-card ${i === state.theme ? "active" : ""}" data-theme-i="${i}">
            <span class="tc-preview"><i style="background:${t.colors[0]}"></i><i style="background:${t.colors[1]}"></i><i style="background:${t.colors[0]}22"></i></span>
            <span>${t.name}</span>
          </button>`).join("")}
        </div>
      </div>
      <div class="prop-group"><h4>${icon("text", "icon-sm")} 字体组合</h4>
        ${FONT_PAIRS.map((f, i) => `
        <button class="font-item ${i === state.font ? "active" : ""}" data-font-i="${i}">
          <span><b>${f.name}</b><span>${f.sub}</span></span>
          <span class="check">${icon("check")}</span>
        </button>`).join("")}
      </div>
      ${state.type === "slides" ? `
      <div class="prop-group"><h4>${icon("layers", "icon-sm")} 本页版式</h4>
        <div class="layout-grid">
          ${[
            `<i style="left:12%;top:18%;width:50%;height:14%"></i><i style="left:12%;top:44%;width:70%;height:8%"></i><i style="left:12%;top:58%;width:60%;height:8%"></i>`,
            `<i style="left:12%;top:18%;width:40%;height:14%"></i><i style="left:12%;top:44%;width:34%;height:36%"></i><i style="left:54%;top:44%;width:34%;height:36%"></i>`,
            `<i style="left:25%;top:32%;width:50%;height:16%"></i><i style="left:32%;top:56%;width:36%;height:8%"></i>`,
            `<i style="left:8%;top:14%;width:36%;height:70%"></i><i style="left:52%;top:22%;width:40%;height:10%"></i><i style="left:52%;top:42%;width:36%;height:8%"></i>`,
            `<i style="left:12%;top:20%;width:24%;height:52%"></i><i style="left:40%;top:20%;width:24%;height:52%"></i><i style="left:68%;top:20%;width:24%;height:52%"></i>`,
            `<i style="left:12%;top:64%;width:76%;height:18%"></i><i style="left:12%;top:22%;width:56%;height:14%"></i>`
          ].map((inner, i) => `<button class="layout-item ${i === state.layout ? "active" : ""}" data-layout-i="${i}">${inner}</button>`).join("")}
        </div>
      </div>` : ""}
      <div class="prop-group">
        <button class="ai-mini-btn">${icon("sparkle", "icon-sm")}让 AI 推荐一套完整主题</button>
      </div>`;
    mountIcons(body);
  }
  $("#designBody").addEventListener("click", (e) => {
    const th = e.target.closest("[data-theme-i]");
    if (th) { state.theme = +th.dataset.themeI; state.tpl = null; renderAll(); toast(`已应用「${THEMES[state.theme].name}」主题`, "palette"); return; }
    const f = e.target.closest("[data-font-i]");
    if (f) { state.font = +f.dataset.fontI; renderStage(); renderDesign(); toast(`字体已切换为「${FONT_PAIRS[state.font].name}」`, "text"); return; }
    const l = e.target.closest("[data-layout-i]");
    if (l) { state.layout = +l.dataset.layoutI; renderDesign(); toast("版式已应用（演示）", "layers"); return; }
    if (e.target.closest(".ai-mini-btn")) { switchTab("r", "ai"); sendAI("帮我推荐一套适合当前内容的完整主题"); }
  });

  /* ============ 渲染入口 ============ */
  function renderAll() {
    renderOutlineTree();
    renderPageList();
    renderStage();
    renderProps();
    renderDesign();
  }
  /* 幻灯片类型默认显示“页面”标签更直观 */
  if (state.type === "slides") switchTab("l", "pages");
  if (state.type === "sheets") $("#pagesTabBtn").innerHTML = `${icon("layers")}工作表`;
  renderAll();
  aiGreet();
  mountIcons();
})();
