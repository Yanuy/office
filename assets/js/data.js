/* ============================================================
   AIOffice — data.js  模拟数据（模板 / 最近文件 / 大纲样例 / 主题）
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 应用类型定义 ---------- */
  const TYPES = {
    slides: { name: "AI 演示", short: "演示", unit: "页", icon: "slides", color: "var(--c-slides)", hex: "#c43e1c", desc: "从一句话生成结构完整、设计精美的演示文稿" },
    docs:   { name: "AI 文档", short: "文档", unit: "章节", icon: "docs", color: "var(--c-docs)", hex: "#185abd", desc: "生成报告、方案、文章等长文档，结构清晰、语言专业" },
    sheets: { name: "AI 表格", short: "表格", unit: "工作表", icon: "sheets", color: "var(--c-sheets)", hex: "#107c41", desc: "描述数据需求，自动搭建表格结构、公式与图表" },
    sites:  { name: "AI 网站", short: "网站", unit: "区块", icon: "sites", color: "var(--c-sites)", hex: "#036c70", desc: "生成落地页与展示网站，自适应各种屏幕尺寸" }
  };

  /* ---------- 模板库 colors: [主色, 辅色, 背景, 墨色] ---------- */
  const TEMPLATES = [
    { id: "sl-aurora",  type: "slides", name: "极光渐变", cat: "商务汇报", variant: "",     colors: ["#6d5ae6", "#38c6d9", "#f6f5ff", "#2a2450"] },
    { id: "sl-ember",   type: "slides", name: "琥珀提案", cat: "商务汇报", variant: "geo",  colors: ["#e8734f", "#f0b429", "#fffaf5", "#4a2c1d"] },
    { id: "sl-mono",    type: "slides", name: "极简黑白", cat: "创意设计", variant: "bar",  colors: ["#17181c", "#8a8f9c", "#ffffff", "#17181c"] },
    { id: "sl-forest",  type: "slides", name: "松林学术", cat: "教育培训", variant: "side", colors: ["#1d6b47", "#8fc7a6", "#f4faf6", "#173b2a"] },
    { id: "sl-coral",   type: "slides", name: "珊瑚发布会", cat: "产品发布", variant: "geo", colors: ["#e05c8a", "#f39c6b", "#fff6f8", "#4d1f33"] },
    { id: "sl-ocean",   type: "slides", name: "深海科技", cat: "科技互联网", variant: "",   colors: ["#1256a3", "#25c2e0", "#f2f8ff", "#0d2c4d"] },
    { id: "sl-sand",    type: "slides", name: "暖沙人文", cat: "教育培训", variant: "bar",  colors: ["#b98a5e", "#e3c9a8", "#fcf8f2", "#4a3828"] },
    { id: "sl-violet",  type: "slides", name: "紫罗兰季报", cat: "商务汇报", variant: "side", colors: ["#7048c8", "#c9b3f0", "#faf7ff", "#2e1d52"] },
    { id: "dc-classic", type: "docs", name: "经典公文", cat: "商务汇报", colors: ["#185abd", "#dfe8f6", "#ffffff", "#2b3242"] },
    { id: "dc-warm",    type: "docs", name: "暖调随笔", cat: "创意设计", colors: ["#c96a3b", "#f6e7db", "#fffdf9", "#43301f"] },
    { id: "dc-slate",   type: "docs", name: "石板研究", cat: "教育培训", colors: ["#3d4657", "#e2e6ee", "#ffffff", "#2a2f3a"] },
    { id: "dc-mint",    type: "docs", name: "薄荷简报", cat: "科技互联网", colors: ["#0f9d77", "#d9f2ea", "#ffffff", "#1e3d33"] },
    { id: "sh-ledger",  type: "sheets", name: "翡翠台账", cat: "财务金融", colors: ["#107c41", "#9fd6b6", "#ffffff", "#26543a"] },
    { id: "sh-project", type: "sheets", name: "项目排期", cat: "项目管理", colors: ["#4364d8", "#a9bbf2", "#ffffff", "#28325c"] },
    { id: "sh-sales",   type: "sheets", name: "销售看板", cat: "商务汇报", colors: ["#d8763d", "#f2c6a3", "#fffdf9", "#553420"] },
    { id: "sh-hr",      type: "sheets", name: "人事花名册", cat: "行政人事", colors: ["#7a52c7", "#cdb9ee", "#ffffff", "#392460"] },
    { id: "st-launch",  type: "sites", name: "产品发布页", cat: "产品发布", colors: ["#036c70", "#12a3a8", "#ffffff", "#1c2b2d"] },
    { id: "st-studio",  type: "sites", name: "工作室主页", cat: "创意设计", colors: ["#e05c8a", "#f0a25f", "#ffffff", "#33202a"] },
    { id: "st-saas",    type: "sites", name: "SaaS 官网", cat: "科技互联网", colors: ["#4f46e5", "#818cf8", "#ffffff", "#23223f"] },
    { id: "st-event",   type: "sites", name: "活动报名页", cat: "活动策划", colors: ["#0e8f4d", "#7ed6a5", "#ffffff", "#1c3a2a"] }
  ];

  const TPL_CATS = ["全部", "商务汇报", "科技互联网", "教育培训", "创意设计", "产品发布", "财务金融", "项目管理"];

  /* ---------- 最近文件 mins = 距今分钟数 ---------- */
  const RECENTS = [
    { id: "f1", type: "slides", name: "2026 Q3 产品路线图汇报", owner: "我", mins: 18, starred: true,  tpl: "sl-aurora" },
    { id: "f2", type: "docs",   name: "智能办公白皮书 · 初稿",   owner: "我", mins: 55, starred: false, tpl: "dc-classic" },
    { id: "f3", type: "sheets", name: "市场投放预算 2026H2",     owner: "林晓", mins: 130, starred: true, tpl: "sh-ledger" },
    { id: "f4", type: "sites",  name: "Nova 发布会落地页",       owner: "我", mins: 460, starred: false, tpl: "st-launch" },
    { id: "f5", type: "slides", name: "新员工入职培训课件",       owner: "陈屿", mins: 1500, starred: false, tpl: "sl-forest" },
    { id: "f6", type: "docs",   name: "客户访谈纪要 · 华东区",   owner: "我", mins: 2900, starred: false, tpl: "dc-slate" },
    { id: "f7", type: "sheets", name: "OKR 追踪表 · 研发部",     owner: "我", mins: 4300, starred: true,  tpl: "sh-project" },
    { id: "f8", type: "slides", name: "品牌升级提案 V2",         owner: "苏芮", mins: 7300, starred: false, tpl: "sl-coral" },
    { id: "f9", type: "sites",  name: "设计团队作品集站点",       owner: "我", mins: 10200, starred: false, tpl: "st-studio" },
    { id: "f10", type: "docs",  name: "年度技术复盘报告",         owner: "我", mins: 14700, starred: false, tpl: "dc-mint" }
  ];

  /* ---------- 示例提示词 ---------- */
  const EXAMPLE_PROMPTS = {
    slides: ["为新能源汽车品牌做一份 10 页的融资路演 PPT", "小学五年级《太阳系》科普课件", "SaaS 产品季度经营分析汇报"],
    docs:   ["写一份远程办公制度的公司规章", "AI 行业发展趋势研究报告（约 3000 字）", "新产品上市的公关新闻稿"],
    sheets: ["搭建一个含公式的项目甘特图排期表", "电商店铺月度销售统计与利润分析表", "团队 OKR 目标追踪表"],
    sites:  ["为咖啡店做一个带菜单和预约的官网", "个人摄影作品集单页网站", "开发者工具的产品发布落地页"]
  };

  /* ---------- 大纲样例（按类型） ---------- */
  const SAMPLE_OUTLINES = {
    slides: [
      { title: "封面 · 智领未来：AI 驱动的产品战略", points: ["副标题：2026 年度产品路线图", "汇报人 / 日期占位"] },
      { title: "市场洞察：行业正在发生什么", points: ["生成式 AI 渗透率三年增长 6 倍", "客户预算从「工具」转向「产能」", "竞品动作与窗口期判断"] },
      { title: "用户痛点与机会点", points: ["内容生产效率瓶颈", "多工具切换的协作成本", "机会：一站式 AI 创作平台"] },
      { title: "产品战略与定位", points: ["一句话定位", "三层产品架构图", "差异化壁垒"] },
      { title: "路线图：三个阶段的关键里程碑", points: ["Q3 基础能力夯实", "Q4 智能化升级", "明年 H1 生态开放"] },
      { title: "商业模式与定价", points: ["免费层 / 专业版 / 企业版", "ARR 目标与关键假设"] },
      { title: "团队与资源需求", points: ["核心团队介绍", "关键岗位缺口", "预算分配"] },
      { title: "总结与行动呼吁", points: ["三个关键结论", "下一步安排"] }
    ],
    docs: [
      { title: "摘要", points: ["研究背景与核心结论", "关键数据一览"] },
      { title: "一、行业背景", points: ["市场规模与增速", "政策与技术双轮驱动"] },
      { title: "二、现状分析", points: ["主要玩家格局", "典型应用场景拆解", "用户调研发现"] },
      { title: "三、趋势研判", points: ["多模态成为标配", "从助手到代理（Agent）", "行业纵深加速"] },
      { title: "四、建议与展望", points: ["对企业的三条建议", "风险提示"] },
      { title: "附录与参考", points: ["数据来源", "术语表"] }
    ],
    sheets: [
      { title: "工作表：项目总览", points: ["列：任务 / 负责人 / 状态 / 起止日期 / 进度", "条件格式：按状态着色"] },
      { title: "工作表：甘特视图", points: ["按周展开的时间轴", "公式：根据起止日期自动填充"] },
      { title: "工作表：资源分配", points: ["人员 × 项目投入度矩阵", "汇总行：负载率预警"] },
      { title: "工作表：数据看板", points: ["完成率 / 延期数 / 里程碑统计", "图表：燃尽图与饼图占位"] }
    ],
    sites: [
      { title: "导航栏", points: ["Logo + 四个锚点链接", "主行动按钮：立即体验"] },
      { title: "Hero 首屏", points: ["主标题 + 副标题", "产品截图 / 插画位", "双按钮：开始使用 / 观看演示"] },
      { title: "核心特性（3 列）", points: ["AI 生成 / 协作 / 模板库", "每项配图标与两行描述"] },
      { title: "定价方案", points: ["免费版 / 专业版 / 企业版三栏", "高亮推荐档位"] },
      { title: "页脚", points: ["版权信息 + 社交链接", "订阅邮件输入框"] }
    ]
  };

  /* ---------- 编辑器主题方案 ---------- */
  const THEMES = [
    { id: "aurora", name: "极光", colors: ["#6d5ae6", "#38c6d9"] },
    { id: "ember",  name: "琥珀", colors: ["#e8734f", "#f0b429"] },
    { id: "ocean",  name: "深海", colors: ["#1256a3", "#25c2e0"] },
    { id: "forest", name: "松林", colors: ["#1d6b47", "#8fc7a6"] },
    { id: "coral",  name: "珊瑚", colors: ["#e05c8a", "#f39c6b"] },
    { id: "mono",   name: "石墨", colors: ["#17181c", "#8a8f9c"] }
  ];
  const FONT_PAIRS = [
    { id: "modern",  name: "现代无衬线", sub: "思源黑体 · 标题粗体", stack: "'PingFang SC','Microsoft YaHei',sans-serif" },
    { id: "elegant", name: "优雅衬线",   sub: "思源宋体 · 适合长文", stack: "'Songti SC','SimSun',serif" },
    { id: "tech",    name: "科技等宽点缀", sub: "黑体 + Mono 数字", stack: "'Segoe UI','PingFang SC',sans-serif" }
  ];

  window.AIO_DATA = { TYPES, TEMPLATES, TPL_CATS, RECENTS, EXAMPLE_PROMPTS, SAMPLE_OUTLINES, THEMES, FONT_PAIRS };
})();
