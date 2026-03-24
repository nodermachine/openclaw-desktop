<p align="center">
  <img src="build/icon.png" width="128" height="128" alt="OpenClaw Desktop">
</p>

<h1 align="center">OpenClaw Desktop</h1>

<p align="center">
  <strong>A desktop client for <a href="https://docs.openclaw.ai">OpenClaw</a> — your self-hosted AI gateway</strong>
</p>

<p align="center">
  English | <a href="README_zh.md">中文</a>
</p>

<p align="center">
  <a href="#download">Download</a> ·
  <a href="#features">Features</a> ·
  <a href="#development">Development</a> ·
  <a href="#license">License</a>
</p>

---

## What is OpenClaw Desktop?

OpenClaw Desktop is an Electron-based GUI wrapper for [OpenClaw](https://docs.openclaw.ai), a self-hosted AI gateway that connects your favorite chat apps (Telegram, Discord, WhatsApp, Slack) to AI coding agents.

With this app, you can:

- **One-click install** OpenClaw without touching the terminal
- **Configure AI models** through an intuitive graphical interface
- **Chat with AI** directly in the embedded Control UI
- **Manage channels** (Telegram, Discord, WhatsApp, Slack) visually
- **Edit config** via form or raw JSON editor

## Download

Download the latest version from [GitHub Releases](../../releases/latest).

| Platform | Architecture | File |
|----------|-------------|------|
| macOS | Apple Silicon (arm64) | `OpenClaw Desktop-1.0.0-arm64-mac.zip` |

> **macOS Note:** After extracting, if macOS shows "unverified developer", right-click the app → **Open** to launch.

## Features

### Setup Wizard

First-run wizard with three entry points:

- **Guided Setup** — step-by-step provider/model/API key configuration
- **Advanced JSON** — paste or edit openclaw config directly
- **Skip** — configure later in Settings

### Model Configuration

- **18 providers** supported out of the box:
  Anthropic, OpenAI, Google Gemini, DeepSeek, xAI (Grok), Mistral, Groq, Together AI, OpenRouter, Ollama, Amazon Bedrock, Qwen, Volcengine, Moonshot, MiniMax, Perplexity, NVIDIA, Venice
- **Form mode** with searchable dropdowns for provider, model, fallbacks, API key
- **JSON editor mode** for direct config file editing (JSON5 compatible)

### Chat Interface

Embeds OpenClaw's native Control UI via webview — full chat experience with token-based authentication.

### Channel Management

Visual setup for chat platform integrations:

- **Telegram** — Bot Token + DM policy
- **Discord** — Bot Token + DM policy
- **WhatsApp** — QR pairing + allowlist
- **Slack** — Bot Token + App Token

### Internationalization (i18n)

Full Chinese/English interface switching, auto-detects browser language, configurable in Settings.

### Gateway Management

- Real-time status monitoring (Running/Stopped/Error)
- Start/Stop/Restart controls in status bar
- Uptime and port display
- Hot-reload on config changes

## Architecture

```
src/
├── main/                  # Electron main process
│   ├── index.ts           # App entry, window management
│   ├── gateway.ts         # OpenClaw gateway lifecycle (spawn/stop/restart)
│   ├── config.ts          # Config read/write (~/.openclaw/openclaw.json)
│   ├── setup.ts           # First-run setup & openclaw installation
│   └── ipc.ts             # IPC handler registration
├── preload/               # Context bridge (secure API exposure)
│   ├── index.ts
│   └── index.d.ts
└── renderer/              # React UI
    └── src/
        ├── i18n/              # Internationalization (en/zh)
        ├── hooks/             # useGateway, useConfig
        ├── components/        # Sidebar, StatusBar
        ├── pages/             # Setup, Chat, ModelConfig, ChannelConfig, Settings
        ├── App.tsx
        └── main.tsx
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Electron 39 |
| Frontend | React 19 + TypeScript |
| UI Library | Ant Design 5 |
| Build Tool | electron-vite + Vite 7 |
| Packaging | electron-builder |
| Config Format | JSON5 (via json5 lib) |
| Routing | React Router 7 |

## Development

### Prerequisites

- Node.js >= 18
- npm

### Install Dependencies

```bash
npm install
```

### Run in Development

```bash
npm run dev
```

Hot-reload is enabled — changes to renderer code reflect immediately.

### Type Check

```bash
npm run typecheck
```

### Build

```bash
# Build for macOS
npm run build:mac

# Build for Windows
npm run build:win

# Build for Linux
npm run build:linux
```

Build artifacts are output to the `dist/` directory.

### Generate App Icon

The lobster icon can be regenerated with:

```bash
python3 scripts/gen_icon.py
```

Requires Python 3 with Pillow (`pip3 install pillow`).

## Configuration

OpenClaw Desktop reads and writes `~/.openclaw/openclaw.json` (JSON5 format). You can edit this file:

- In-app via **Model > JSON Editor** tab
- During setup via **Advanced: Edit JSON**
- Manually with any text editor

The gateway watches for file changes and auto-reloads.

## License

MIT
