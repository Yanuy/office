/* ============================================================
   AIOffice — create.js  创建向导（描述 → 大纲 → 模板 → 生成）
   ============================================================ */
(function () {
  "use strict";
  const { $, $$, esc, icon, mountIcons, toast, thumbHTML, qs } = window.AIO;
  const { TYPES, TEMPLATES, EXAMPLE_PROMPTS, SAMPLE_OUTLINES, THEMES } = window.AIO_DATA;

  const state = {
    step: 1,
    type: qs("type") && TYPES[qs("type")] ? qs("type") : "slides",
    prompt: qs("prompt") || "",
    outline: [],           // [{title, points:[]}]
    tpl: qs("tpl") || null,
    scheme: 0,
    generating: false
  };

  /* ============ 步骤切换 ============ */
  function renderStep() {
    $$(".wstep").forEach((s) => s.classList.toggle("active", +s.dataset.step === state.step));
    $$("#stepper .step").forEach((s) => {
      const n = +s.dataset.step;
      s.classList.toggle("active", n === state.step);
      s.classList.toggle("done", n < state.step);
      if (n < state.step) s.querySelector("i").innerHTML = icon("check", "icon-sm");
      else s.querySelector("i").textContent = n;
    });
    $$("#stepper .step-line").forEach((l, i) => l.classList.toggle("done", i + 1 < state.step));

    const next = $("#btnNext"), prev = $("#btnPrev"), hint = $("#footHint");
    prev.style.visibility = state.step === 1 ? "hidden" : "visible";
    if (state.step === 1) {
      next.innerHTML = `${icon("sparkle")}生成大纲`;
      hint.textContent = "AI 将根据描述生成可编辑的大纲";
    } else if (state.step === 2) {
      next.innerHTML = `选择模板 ${icon("chevR")}`;
      hint.textContent = "大纲随时可以回来修改";
    } else if (state.step === 3) {
      next.innerHTML = `${icon("zap")}开始生成`;
      hint.textContent = "生成过程约需十几秒";
    } else {
      next.innerHTML = `${icon("play")}打开编辑器`;
      hint.textContent = "";
    }
    next.disabled = state.step === 4 && state.generating;
    window.scrollTo({ top: 0 });
  }

  $("#btnPrev").addEventListener("click", () => {
    if (state.step > 1) { state.step--; renderStep(); }
  });
  $("#btnNext").addEventListener("click", () => {
    if (state.step === 1) {
      if (!$("#promptInput").value.trim()) { toast("先描述一下你的想法吧", "wand"); $("#promptInput").focus(); return; }
      state.prompt = $("#promptInput").value.trim();
      state.step = 2; renderStep(); genOutline();
    } else if (state.step === 2) {
      if (!state.outline.length) { toast("大纲还没生成好", "clock"); return; }
      state.step = 3; renderStep(); renderTpls();
    } else if (state.step === 3) {
      if (!state.tpl) { toast("请先选择一个模板", "template"); return; }
      state.step = 4; renderStep(); runGenerate();
    } else {
      openEditor();
    }
  });

  function openEditor() {
    const name = state.outline[0]?.title?.replace(/^封面\s*·\s*/, "") || "AI 生成的" + TYPES[state.type].short;
    location.href = `editor.html?type=${state.type}&tpl=${state.tpl}&name=${encodeURIComponent(name)}`;
  }

  /* ============ Step 1 ============ */
  function renderTypePicker() {
    $("#typePicker").innerHTML = Object.entries(TYPES).map(([k, t]) => `
      <button class="type-pick ${k === state.type ? "active" : ""}" data-type="${k}" style="--pc:${t.hex}">
        <span class="app-dot ${k}" style="width:40px;height:40px;border-radius:12px">${icon(t.icon)}</span>${t.name}
      </button>`).join("");
    $("#exampleList").innerHTML = EXAMPLE_PROMPTS[state.type].map((p) =>
      `<button class="ex">${esc(p)}</button>`).join("");
    $(".w-title-text").textContent = "AI 新建 · " + TYPES[state.type].name;
  }
  $("#typePicker").addEventListener("click", (e) => {
    const b = e.target.closest(".type-pick");
    if (!b) return;
    state.type = b.dataset.type;
    state.tpl = null;
    renderTypePicker();
  });
  $("#exampleList").addEventListener("click", (e) => {
    const b = e.target.closest(".ex");
    if (b) { $("#promptInput").value = b.textContent; updateCount(); $("#promptInput").focus(); }
  });
  const promptInput = $("#promptInput");
  function updateCount() {
    if (promptInput.value.length > 800) promptInput.value = promptInput.value.slice(0, 800);
    $("#promptCount").textContent = `${promptInput.value.length} / 800`;
  }
  promptInput.addEventListener("input", updateCount);
  promptInput.value = state.prompt; updateCount();

  /* ============ Step 2 大纲 ============ */
  function genOutline(fresh) {
    const area = $("#outlineArea");
    $("#outlineMeta").textContent = "";
    area.innerHTML = `
      <div class="gen-hint"><span class="spinner"></span>AI 正在梳理结构，请稍候…</div>
      <div class="skeleton-list">${"<div class='skeleton'></div>".repeat(4)}</div>`;
    state.outline = [];
    setTimeout(() => {
      const base = JSON.parse(JSON.stringify(SAMPLE_OUTLINES[state.type]));
      /* “重新生成”时打乱要点顺序，模拟出不同的结果 */
      state.outline = fresh ? base.map((s) => ({ ...s, points: [...s.points].reverse() })) : base;
      renderOutline();
    }, 1100);
  }

  function renderOutline() {
    const unit = TYPES[state.type].unit;
    $("#outlineMeta").textContent = `共 ${state.outline.length} 个${unit} · 基于「${state.prompt.slice(0, 24)}${state.prompt.length > 24 ? "…" : ""}」`;
    $("#outlineArea").innerHTML = `<div class="outline-list" id="olList">
      ${state.outline.map((sec, i) => `
      <div class="ol-item" draggable="true" data-i="${i}">
        <span class="ol-grip" title="拖拽排序">${icon("grip")}</span>
        <span class="ol-index">${i + 1}</span>
        <div class="ol-main">
          <div class="ol-title" contenteditable="true" spellcheck="false" data-field="title" data-i="${i}">${esc(sec.title)}</div>
          <div class="ol-points">
            ${sec.points.map((p, j) => `<div class="ol-point" contenteditable="true" spellcheck="false" data-field="point" data-i="${i}" data-j="${j}">${esc(p)}</div>`).join("")}
            <button class="ol-add-point" data-addpoint="${i}">${icon("plus", "icon-sm")}添加要点</button>
          </div>
        </div>
        <div class="ol-actions">
          <button class="icon-btn" title="AI 改写本节" data-act="ai" data-i="${i}">${icon("wand")}</button>
          <button class="icon-btn" title="复制" data-act="dup" data-i="${i}">${icon("copy")}</button>
          <button class="icon-btn" title="删除" data-act="del" data-i="${i}">${icon("trash")}</button>
        </div>
      </div>`).join("")}
    </div>`;
    bindDrag();
  }

  $("#outlineArea").addEventListener("click", (e) => {
    const add = e.target.closest("[data-addpoint]");
    if (add) {
      state.outline[+add.dataset.addpoint].points.push("新的要点，点击编辑");
      renderOutline(); return;
    }
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const i = +act.dataset.i;
    if (act.dataset.act === "del") {
      if (state.outline.length <= 1) { toast("至少保留一个章节", "trash"); return; }
      state.outline.splice(i, 1); renderOutline();
    } else if (act.dataset.act === "dup") {
      state.outline.splice(i + 1, 0, JSON.parse(JSON.stringify(state.outline[i])));
      renderOutline();
    } else if (act.dataset.act === "ai") {
      const item = $(`.ol-item[data-i="${i}"]`);
      item.style.opacity = ".5";
      setTimeout(() => {
        state.outline[i].points = state.outline[i].points.map((p) => p.replace(/^√ /, ""));
        state.outline[i].title = state.outline[i].title.replace(/ ✦$/, "") + " ✦";
        renderOutline();
        toast("已用 AI 润色本节标题", "wand");
      }, 700);
    }
  });

  /* contenteditable 同步 */
  $("#outlineArea").addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.field === "title") state.outline[+t.dataset.i].title = t.textContent;
    if (t.dataset.field === "point") state.outline[+t.dataset.i].points[+t.dataset.j] = t.textContent;
  });
  $("#outlineArea").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.isContentEditable) { e.preventDefault(); e.target.blur(); }
  });

  $("#addSection").addEventListener("click", () => {
    if (!state.outline.length) return;
    state.outline.push({ title: "新章节标题", points: ["点击编辑要点"] });
    renderOutline();
    $("#olList")?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $("#aiRegen").addEventListener("click", () => genOutline(true));
  $("#aiRefine").addEventListener("click", () => {
    const btn = $("#aiRefine");
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" style="width:14px;height:14px;border-width:2px"></span>优化中…`;
    setTimeout(() => {
      state.outline.forEach((s) => { if (s.points.length < 3) s.points.push("补充：AI 建议的支撑论据"); });
      renderOutline();
      btn.disabled = false;
      btn.innerHTML = `${icon("wand")}AI 优化大纲`;
      mountIcons(btn);
      toast("已为较薄弱的章节补充要点", "sparkle");
    }, 900);
  });

  /* 拖拽排序 */
  let dragIdx = null;
  function bindDrag() {
    $$("#olList .ol-item").forEach((item) => {
      item.addEventListener("dragstart", (e) => {
        dragIdx = +item.dataset.i;
        item.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });
      item.addEventListener("dragend", () => { item.classList.remove("dragging"); $$("#olList .drag-over").forEach((x) => x.classList.remove("drag-over")); });
      item.addEventListener("dragover", (e) => { e.preventDefault(); item.classList.add("drag-over"); });
      item.addEventListener("dragleave", () => item.classList.remove("drag-over"));
      item.addEventListener("drop", (e) => {
        e.preventDefault();
        const to = +item.dataset.i;
        if (dragIdx === null || dragIdx === to) return;
        const [moved] = state.outline.splice(dragIdx, 1);
        state.outline.splice(to, 0, moved);
        dragIdx = null;
        renderOutline();
      });
    });
  }

  /* ============ Step 3 模板 ============ */
  function renderTpls() {
    const list = TEMPLATES.filter((t) => t.type === state.type);
    if (!state.tpl || !list.some((t) => t.id === state.tpl)) state.tpl = list[0].id;
    $("#tplPickGrid").innerHTML = list.map((t) => `
      <div class="tpl-card ${t.id === state.tpl ? "selected" : ""}" data-pick="${t.id}" role="button" tabindex="0">
        ${thumbHTML(t)}
        <div class="tpl-meta">
          <div style="min-width:0"><div class="tpl-name">${esc(t.name)}</div><div class="tpl-cat">${esc(t.cat)}</div></div>
        </div>
      </div>`).join("");
    $("#schemeRow").innerHTML = `<h4>配色方案</h4>` + THEMES.map((s, i) => `
      <button class="scheme ${i === state.scheme ? "active" : ""}" data-scheme="${i}" title="${s.name}">
        <i style="background:${s.colors[0]}"></i><i style="background:${s.colors[1]}"></i>
      </button>`).join("");
  }
  $("#tplPickGrid").addEventListener("click", (e) => {
    const c = e.target.closest("[data-pick]");
    if (!c) return;
    state.tpl = c.dataset.pick;
    $$("#tplPickGrid .tpl-card").forEach((x) => x.classList.toggle("selected", x.dataset.pick === state.tpl));
  });
  $("#schemeRow").addEventListener("click", (e) => {
    const s = e.target.closest("[data-scheme]");
    if (!s) return;
    state.scheme = +s.dataset.scheme;
    $$("#schemeRow .scheme").forEach((x) => x.classList.toggle("active", +x.dataset.scheme === state.scheme));
  });

  /* ============ Step 4 生成动画 ============ */
  const GEN_STEPS = ["解析大纲结构…", "应用模板与配色…", "撰写与排版内容…", "优化细节与配图占位…"];
  function runGenerate() {
    state.generating = true;
    renderStep();
    const tpl = TEMPLATES.find((t) => t.id === state.tpl) || TEMPLATES[0];
    $("#genTitle").textContent = "正在为你生成…";
    $("#genSub").textContent = `《${state.outline[0]?.title || TYPES[state.type].short}》 · ${tpl.name}模板`;
    $("#genStage").innerHTML = `
      <div class="gen-visual" style="--tpl-a:${tpl.colors[0]};--tpl-b:${tpl.colors[1]}">
        <div class="gv-bar" style="top:18%;width:46%;height:9%;background:${tpl.colors[0]}33"></div>
        <div class="gv-bar" style="top:36%;width:70%;height:5%;animation-delay:.2s"></div>
        <div class="gv-bar" style="top:47%;width:62%;height:5%;animation-delay:.4s"></div>
        <div class="gv-bar" style="top:58%;width:66%;height:5%;animation-delay:.6s"></div>
        <div class="gv-glow"></div>
      </div>
      <div class="gen-progress"><i id="genBar"></i></div>
      <div class="gen-status" id="genStatus"></div>`;
    let p = 0, si = 0;
    $("#genStatus").textContent = GEN_STEPS[0];
    const timer = setInterval(() => {
      p = Math.min(100, p + 8 + Math.random() * 10);
      $("#genBar").style.width = p + "%";
      const ni = Math.min(GEN_STEPS.length - 1, Math.floor(p / 26));
      if (ni !== si) { si = ni; $("#genStatus").textContent = GEN_STEPS[si]; }
      if (p >= 100) { clearInterval(timer); genDone(); }
    }, 320);
  }
  function genDone() {
    state.generating = false;
    $("#genTitle").textContent = "生成完成 🎉";
    $("#genSub").textContent = "已按大纲生成初稿，去编辑器里继续精修吧";
    $("#genStage").innerHTML = `
      <div class="gen-done-icon">${icon("check", "icon-lg")}</div>
      <div class="gen-actions">
        <button class="btn btn-primary btn-lg" id="goEditor">${icon("play")}打开编辑器</button>
        <button class="btn btn-outline btn-lg" id="backOutline">${icon("back")}调整大纲</button>
      </div>
      <p class="gen-note">演示版本：内容生成能力即将上线，当前将打开带示例内容的编辑器。</p>`;
    $("#goEditor").addEventListener("click", openEditor);
    $("#backOutline").addEventListener("click", () => { state.step = 2; renderStep(); });
    renderStep();
  }

  /* ============ 初始化 ============ */
  renderTypePicker();
  renderStep();
  if (qs("tpl")) {
    /* 从模板入口进入：预填提示词占位，方便直接走流程 */
    const tpl = TEMPLATES.find((t) => t.id === qs("tpl"));
    if (tpl && !promptInput.value) promptInput.value = `使用「${tpl.name}」模板，`;
    updateCount();
  }
  promptInput.focus();
})();
