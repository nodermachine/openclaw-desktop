<p align="center">
  <img src="build/icon.png" width="128" height="128" alt="OpenClaw Desktop">
</p>

<h1 align="center">OpenClaw Desktop</h1>

<p align="center">
  <strong><a href="https://docs.openclaw.ai">OpenClaw</a> 的桌面客户端 — 你的自托管 AI 网关</strong>
</p>

<p align="center">
  <a href="README.md">English</a> | 中文
</p>

<p align="center">
  <a href="#下载">下载</a> ·
  <a href="#功能特性">功能特性</a> ·
  <a href="#开发指南">开发指南</a> ·
  <a href="#许可证">许可证</a>
</p>

---

## 什么是 OpenClaw Desktop？

OpenClaw Desktop 是 [OpenClaw](https://docs.openclaw.ai) 的 Electron 桌面客户端。OpenClaw 是一个自托管的 AI 网关，可以将你常用的聊天应用（Telegram、Discord、WhatsApp、Slack）连接到 AI 编程智能体。

通过这个应用，你可以：

- **一键安装** OpenClaw，无需使用终端命令行
- **图形化配置** AI 模型（提供商、模型、API Key）
- **内嵌聊天** 直接在应用内与 AI 对话
- **可视化管理** 渠道集成（Telegram、Discord、WhatsApp、Slack）
- **编辑配置** 支持表单模式和 JSON 直接编辑

## 下载

从 [GitHub Releases](../../releases/latest) 下载最新版本。

| 平台 | 架构 | 文件 |
|------|------|------|
| macOS | Apple Silicon (arm64) | `OpenClaw Desktop-1.0.0-arm64-mac.zip` |

> **macOS 提示：** 解压后如果提示“未验证的开发者”，请右键点击应用 → **打开** 即可启动。

## 功能特性

### 引导向导

首次运行时提供三种入口：

- **引导配置** — 逐步选择提供商、模型、填写 API Key
- **高级 JSON** — 直接粘贴或编辑 OpenClaw 配置文件
- **跳过** — 稍后在设置中配置

### 模型配置

- **内置 18 个提供商**：
  Anthropic、OpenAI、Google Gemini、DeepSeek、xAI (Grok)、Mistral、Groq、Together AI、OpenRouter、Ollama、Amazon Bedrock、通义千问、火山引擎、Moonshot、MiniMax、Perplexity、NVIDIA、Venice
- **表单模式** 支持搜索下拉选择提供商、模型、备用模型、API Key
- **JSON 编辑模式** 直接编辑配置文件（兼容 JSON5 格式）

### 聊天界面

通过 webview 嵌入 OpenClaw 原生控制界面，支持 Token 认证的完整聊天体验。

### 渠道管理

可视化配置聊天平台集成：

- **Telegram** — Bot Token + 私聊策略
- **Discord** — Bot Token + 私聊策略
- **WhatsApp** — 二维码配对 + 白名单
- **Slack** — Bot Token + App Token

### 中英文切换（i18n）

界面支持中文/英文完整切换，自动检测浏览器语言，可在设置中手动切换。

### 网关管理

- 实时状态监控（运行中/已停止/错误）
- 状态栏中的 启动/停止/重启 控制按钮
- 运行时间和端口显示
- 配置变更后自动热重载

## 项目架构

```
src/
├── main/                  # Electron 主进程
│   ├── index.ts           # 应用入口、窗口管理
│   ├── gateway.ts         # OpenClaw 网关生命周期（启动/停止/重启）
│   ├── config.ts          # 配置读写（~/.openclaw/openclaw.json）
│   ├── setup.ts           # 首次运行引导 & openclaw 安装
│   └── ipc.ts             # IPC 处理器注册
├── preload/               # 上下文桥接（安全 API 暴露）
│   ├── index.ts
│   └── index.d.ts
└── renderer/              # React 渲染进程
    └── src/
        ├── i18n/              # 国际化（中文/英文）
        ├── hooks/             # useGateway, useConfig
        ├── components/        # 侧边栏、状态栏
        ├── pages/             # 引导、聊天、模型配置、渠道配置、设置
        ├── App.tsx
        └── main.tsx
```

## 技术栈

| 层面 | 技术 |
|------|------|
| 框架 | Electron 39 |
| 前端 | React 19 + TypeScript |
| UI 组件库 | Ant Design 5 |
| 构建工具 | electron-vite + Vite 7 |
| 打包工具 | electron-builder |
| 配置格式 | JSON5（json5 库）|
| 路由 | React Router 7 |

## 开发指南

### 环境要求

- Node.js >= 18
- npm

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
npm run dev
```

支持热重载 — 修改渲染进程代码后自动刷新。

### 类型检查

```bash
npm run typecheck
```

### 构建

```bash
# 构建 macOS 版本
npm run build:mac

# 构建 Windows 版本
npm run build:win

# 构建 Linux 版本
npm run build:linux
```

构建产物输出到 `dist/` 目录。

### 生成应用图标

龙虾图标可通过以下命令重新生成：

```bash
python3 scripts/gen_icon.py
```

需要 Python 3 和 Pillow（`pip3 install pillow`）。

## 配置说明

OpenClaw Desktop 读写 `~/.openclaw/openclaw.json`（JSON5 格式）。你可以通过以下方式编辑：

- 应用内 **模型配置 > JSON 编辑器** 标签页
- 引导向导中的 **高级：编辑 JSON**
- 使用任意文本编辑器手动编辑

网关会监听配置文件变更并自动重载。

## 许可证

MIT
