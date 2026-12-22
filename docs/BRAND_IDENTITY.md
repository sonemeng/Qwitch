# AI Nexus 品牌定位与命名规范

## 品牌名称

- **唯一主品牌：AI Nexus**（AI + Nexus；本仓库是基于上游 Qwitch（MIT）二次开发的个人 fork）
- **中文产品描述：本地 AI 工具账号与额度工作台**
- **英文产品描述：Local-first AI account & quota gateway**

名称 **AI Nexus** 取「AI 账号连接中枢（Nexus）」之意：把多平台账号、额度、签到与本地多协议网关汇聚到一个入口。

### 名称使用规范

- 中文界面与中文文档直接写作 **AI Nexus**；首次需要解释定位时，可搭配「AI Nexus · 本地 AI 工具账号与额度工作台」。
- 英文界面与英文文档统一写作 **AI Nexus**。
- 避免使用「快切」「助手」「神器」等冗余后缀。

> 注：品牌显示名改为 AI Nexus 后，为兼容已有安装与账号数据，工程包名 / 数据目录（`qwitch`）、数据库（`qwitch.db`）、Tauri 标识符（`dev.qwitch.app`）、IPC 事件前缀（`qwitch://`）与 Agent 配置写入标记（`qwitch:*`）保持不变。

## 品牌气质

**AI Nexus** 应传达：**克制、精准、本地可控（Local-First）、安全可信**。它是一个专注多账号会话收纳、额度水位监控与桌面端一键冷切换的工程化工作台。

## 图标设计状态

- **主视觉规范（Paper & Clay / Big-A Slash，右倾 4.6°）**：暖米白纸感圆角底座（`#FAF9F5 → #F0EBE2`）；墨黑（`#1B1815`）大 A 的左腿 + 缩短到约 70% 的横画；A 的右腿改为赭橙（`#D97757`），与同色斜体 I（与 A 左腿平行）同属暖色，右腿不再与左腿糊成一整块黑 A。整组右倾 4.6°（`k=0.08`）。正视读右倾的「AI」，笔画 `/`（左腿黑）、`\`（右腿橙）、`/`（I 橙）构成斜体 N 的骨架，横画收短不再封口成完整 A，N 的走势更明显。
- **多端同源资产**：
  - `docs/assets/qwitch-icon.svg` / `qwitch-icon.png`：macOS HIG 安全区版（`864×864 @ 1024×1024`），用于 Dock、README 与全平台打包源（文件名沿用历史路径，内容已更新为 AI Nexus）；
  - `public/icons/nexus.svg` 与 `src/components/ToolBrandIcon.tsx`（`NexusLogo`）：满幅矢量版，用于浏览器 Favicon、侧栏与托盘顶部；
  - `docs/assets/qwitch-tray-template.svg` / `src-tauri/icons/tray-template.png`：同源 `16×16–24×24` 单色菜单栏/托盘模板图标；
  - `src-tauri/icons/` 下的 PNG / ICO / ICNS / Windows Square & Store 图标均由同一 1024 主源生成。
