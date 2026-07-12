# AIOffice · AI 智能创作平台（UI 原型）

一个类 Office 365 的 **AI 生成办公内容** 通用应用界面原型：支持 AI 生成 **演示文稿（PPT）/ 文档（Word）/ 表格（Excel）/ 网站**，包含大纲编辑、模板选择与完整编辑器 UI。

> 当前版本聚焦 **完整而美观的 UI**，AI 生成能力为演示占位，后续接入模型即可。
> 纯原生 HTML / CSS / JavaScript，零依赖、零构建。

## 快速开始

```bash
# 任意静态服务器即可，例如：
npx serve .
# 或
python3 -m http.server 8000
```

直接双击打开 `index.html` 也可以运行（无任何外部请求）。

## 页面地图

| 页面 | 说明 |
| --- | --- |
| `index.html` | 统一门户：首页（AI 提示输入 + 快速创建 + 推荐模板 + 最近文件）、**四个应用专页**（AI 演示 / 文档 / 表格 / 网站，各有品牌色 Hero 与专属模板）、模板中心（类型 + 分类筛选）、我的内容（列表/网格切换、收藏、搜索） |
| `create.html` | AI 创建向导四步流程：**① 描述想法**（类型选择、篇幅/语气/语言、灵感示例）→ **② 编辑大纲**（行内编辑、拖拽排序、增删复制、AI 优化/重新生成）→ **③ 选择模板**（纯 CSS 缩略图 + 配色方案）→ **④ 生成**（进度动画 → 进入编辑器） |
| `editor.html` | 编辑器（无 ribbon）：左侧 **大纲树 / 页面缩略图**，中央 **画布**（幻灯片 16:9 可选中元素、文档 A4 排版、表格含公式栏与工作表标签、网站带浏览器框预览），右侧 **AI 助手**（对话 + 快捷建议）/ **属性**(位置大小、填充、文本样式) / **设计**（主题配色、字体组合、版式） |

编辑器通过 URL 参数区分类型：`editor.html?type=slides|docs|sheets|sites&name=...&tpl=...`

## 特性

- **响应式**：桌面三栏布局；移动端侧栏变抽屉、底部标签栏 / 工具栏，支持安全区。
- **深浅色主题**：跟随系统 + 手动切换（localStorage 记忆）。
- **纯 CSS 模板缩略图**：模板预览是按调色板实时绘制的微缩 mockup，无需图片资源。
- **统一设计系统**：`assets/css/base.css` 中的设计令牌（色彩 / 圆角 / 阴影 / 动效），四个应用沿用 Office 家族品牌色。

## 目录结构

```
├── index.html            # 门户（hash 路由切换视图）
├── create.html           # AI 创建向导
├── editor.html           # 编辑器
└── assets/
    ├── css/  base.css / home.css / create.css / editor.css
    └── js/   common.js（图标库/主题/工具） data.js（模拟数据） home.js / create.js / editor.js
```

## 接入真实生成能力（预留）

- `create.js` 的 `genOutline()` / `runGenerate()`：替换 `setTimeout` 模拟为对生成 API 的调用。
- `editor.js` 的 `sendAI()`：替换固定回复为流式模型响应。
- `data.js`：`RECENTS` / `TEMPLATES` 替换为后端数据。
