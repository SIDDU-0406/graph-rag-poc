# Agentic Workspace UI

A world-class React/Next.js frontend for the Agentic AI platform. Features a 3-pane collaborative interface with real-time streaming, conversation history, and markdown rendering.

## 🏗️ Architecture Overview

```
ui-agent/
├── src/
│   ├── app/
│   │   ├── globals.css      # Global styles + Tailwind directives
│   │   ├── layout.tsx       # Root layout (dark mode, fonts)
│   │   └── page.tsx         # Main 3-pane workspace
│   ├── components/
│   │   ├── artifacts/
│   │   │   ├── canvas-shell.tsx   # Right pane container
│   │   │   ├── code-viewer.tsx    # Code artifact display
│   │   │   └── report-view.tsx    # Report/markdown display
│   │   └── chat/
│   │       ├── chat-input.tsx     # Auto-resize textarea + send
│   │       ├── message-list.tsx   # Messages with markdown
│   │       └── thought-chain.tsx  # Collapsible reasoning
│   ├── hooks/
│   │   └── use-agent-chat.ts      # Chat state + streaming logic
│   └── lib/
│       └── utils.ts               # cn() utility for Tailwind
├── tailwind.config.ts     # Zinc palette + animations
├── postcss.config.mjs     # PostCSS for Tailwind
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies
```

## ✨ Features

| Feature | Description |
|---------|-------------|
| **3-Pane Layout** | Sidebar + Chat Stream + Artifact Canvas |
| **Real-time Streaming** | Token-by-token response rendering |
| **Markdown Rendering** | Full GFM support (tables, code, lists) |
| **Conversation History** | LocalStorage persistence with sidebar navigation |
| **New Chat** | Start fresh conversations anytime |
| **Export History** | Download all chats as JSON |
| **Dark Theme** | Professional zinc color palette |
| **Responsive** | Mobile-friendly collapsible sidebar |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Backend server running on `localhost:8000`

### Installation

1. **Clone and navigate to UI directory**
   ```bash
   git clone <your-repo-url>
   cd graph-rag-poc/ui-agent
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   
   The app will start at `http://localhost:3000`

4. **Ensure backend is running**
   ```bash
   # In another terminal, from graph-rag-poc directory:
   source ../poc_env/bin/activate
   python api/server.py
   ```

## 🎨 Design System

### Color Palette (Zinc Dark Theme)
| Token | Hex | Usage |
|-------|-----|-------|
| `zinc-950` | `#09090b` | Main background |
| `zinc-900` | `#18181b` | Secondary background |
| `zinc-800` | `#27272a` | Borders, cards |
| `zinc-700` | `#3f3f46` | Hover states |
| `zinc-500` | `#71717a` | Muted text |
| `blue-600` | `#2563eb` | Primary actions |
| `blue-500` | `#3b82f6` | Highlights |

### Typography
- **Font**: Inter (Google Fonts)
- **Sizes**: xs (10px), sm (14px), base (16px), lg (18px), xl (20px)

## 📁 Key Components

### `page.tsx` - Main Workspace
The orchestrator component featuring:
- 3-pane responsive layout
- State management for artifacts visibility
- Integration with `useAgentChat` hook

### `use-agent-chat.ts` - Chat Logic
Custom hook managing:
- Message state array
- Streaming SSE consumption
- Conversation CRUD operations
- LocalStorage persistence
- Export functionality

### `message-list.tsx` - Message Display
Renders conversations with:
- User/Agent message differentiation
- Full markdown support (react-markdown + remark-gfm)
- Custom styled components for dark theme
- Thought chain (reasoning) display

### `chat-input.tsx` - Input Field
Features:
- Auto-resizing textarea
- Enter to send (Shift+Enter for newline)
- Attach button (extensible)
- Disabled state during streaming

## 🔧 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 📦 Dependencies

### Core
| Package | Version | Purpose |
|---------|---------|---------|
| `next` | 15.x | React framework |
| `react` | 19.x | UI library |
| `tailwindcss` | 3.x | Utility CSS |

### UI
| Package | Purpose |
|---------|---------|
| `lucide-react` | Icons |
| `react-markdown` | Markdown rendering |
| `remark-gfm` | GitHub Flavored Markdown |
| `clsx` | Conditional classes |
| `tailwind-merge` | Class conflict resolution |

## 🛣️ Next Steps & Potential Integrations

### 1. **Artifact System Enhancement**
   - Add code execution in artifacts
   - Image/chart rendering
   - Interactive data tables
   - File upload/download

### 2. **Authentication**
   - Add NextAuth.js integration
   - User profiles & settings
   - Sync history across devices

### 3. **Advanced UI Features**
   - Keyboard shortcuts (Cmd+K, etc.)
   - Message editing & regeneration
   - Copy code blocks
   - Syntax highlighting (Prism/Shiki)

### 4. **Collaboration**
   - Share conversations via link
   - Team workspaces
   - Real-time multiplayer editing

### 5. **Voice & Multimodal**
   - Voice input (Web Speech API)
   - Image upload to chat
   - Audio responses (TTS)

### 6. **Performance**
   - Virtual scrolling for long chats
   - Service worker for offline
   - Response caching

### 7. **Analytics & Feedback**
   - Message ratings (thumbs up/down)
   - Usage analytics
   - Error tracking (Sentry)

## 🧪 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📝 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:8000` | Backend API URL |

## 🔍 Troubleshooting

### Styles not loading?
1. Ensure `postcss.config.mjs` exists
2. Clear `.next` cache: `rm -rf .next && npm run dev`
3. Hard refresh browser: `Cmd+Shift+R`

### Chat not connecting?
1. Verify backend is running on port 8000
2. Check browser console for CORS errors
3. Ensure `api/server.py` has CORS middleware

### Markdown not rendering?
1. Verify `react-markdown` is installed
2. Check `message-list.tsx` imports

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

---

Built with ❤️ using Next.js 15, React 19, and Tailwind CSS
