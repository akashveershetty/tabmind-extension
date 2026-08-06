# Wren AI: AI Context Recovery Engine
> **The AI-native context recovery layer for your browser.**
> *Organize tabs by intent (why you opened them), not topic (what they are about).*

![Wren AI Demo](assets/screenshot_mockup.png)

## 🧠 Product Vision
**Problem:** Traditional tab managers sort by static topics like "Work", leaving users with generic folders that make context recovery painful after weekend breaks or context switching.
**Solution:** **Wren AI** is an intelligent context recovery engine for Chrome. It infers the active task intent behind your open tabs and dynamically clusters them into active execution workflows.

**Core Differentiators (v1.1):**
- **Intent-Based Task Grouping**: Clusters tabs by execution goal (e.g., "Debugging Vite Build Error").
- **On-Device & BYO API Keys**: Powered by 100% on-device local WebGPU (Gemma 2B) or private API keys (OpenAI, Claude, Gemini).
- **Session Restoration**: One-click session restoration without creating duplicate tabs.
- **In-Context New Tab Prompt**: Discreet bottom-right goal capture toast on new tabs.

---

## ✨ Features
*   **🤖 Intent Recognition**: Uses Gemini Flash to categorize tabs by *goal* (Learning, Work, Shopping), not just domain.
*   **⚡ Zero-Latency UI**: Optimistic local caching ensures immediate feedback (<100ms), lazy-loading AI only when necessary.
*   **🔒 Privacy First**: 
    *   **Local Processing**: Categorization rules run on-device first.
    *   **Ephemeral AI**: URLs sent to LLMs are stateless and never trained on.
    *   **Local Storage**: All project data lives in `IndexedDB`.
*   **🛡️ Resilient Fallback**: A "Circuit Breaker" engine that instantly switches to heuristic rules if the AI API fails or rate-limits (429s).
*   **🔄 Smart Re-Analysis**: "Memory" features that learn from your corrections.

---

## 📋 Prerequisites
Before you begin, you'll need:
1.  **Google Chrome** (Version 114+)
2.  **Gemini API Key** (Free tier is sufficient)
    *   *Note: OpenAI keys are also supported but Gemini is optimized for this architecture.*
3.  **Node.js 18+** (For building from source)

---

## 🚀 Quick Setup

### Option 1: Load Unpacked (Developer Mode)
1.  Clone this repository:
    ```bash
    git clone https://github.com/yourusername/tabmind-extension.git
    ```
2.  Install dependencies and build:
    ```bash
    npm install
    npm run build
    ```
3.  Open Chrome and go to `chrome://extensions/`.
4.  Enable **Developer mode** (top right).
5.  Click **Load unpacked** and select the `dist/` folder.

---

## 💡 How It Works (The Architecture)
To achieve "Privacy + Speed," TabMind uses a 4-stage decision waterfall:

1.  **Cache Hit (0ms)**: 
    *   *Check*: "Have we seen `github.com` before?"
    *   *Action*: Return stored category immediately.
2.  **Heuristic Engine (10ms)**: 
    *   *Check*: Does URL match regex patterns (e.g., `/product/`, `docs.google.com`)?
    *   *Action*: Assign category locally (e.g., "Shopping", "Work").
3.  **AI Analysis (Async)**: 
    *   *Action*: Send batch of *unknown* title/URL pairs to Gemini Flash.
    *   *Prompt*: "Analyze user intent based on page title. Group 'React Docs' and 'YouTube Tutorial' under 'Learning'."
4.  **Fallback (Circuit Breaker)**: 
    *   *Trigger*: API Timeout (>5s) or Rate Limit (429).
    *   *Action*: Degrade gracefully to domain-based grouping so the user is never blocked.

### 🎯 Confidence Score (% Sure) Calculation
Each group card displays a calculated confidence score (e.g. `94% sure`, `88% sure`) evaluating the quality and cohesion of the tab group:

1. **AI Inference Confidence**: When processed via LLMs (Local WebGPU Gemma 2B, OpenAI, Claude, Gemini), models return confidence probabilities ($0.0 - 1.0$) based on intent clarity.
2. **Vector Embedding Cosine Similarity**: For embedding-based clustering (`embeddingEngine.js`), scores represent cosine similarity between tab vectors.
3. **Pattern Detector Structural Score**: Heuristic grouping (`patternDetector.js`) aggregates weighted signals:
   - **Domain Cohesion (+30%)**: Tabs sharing identical or related hostnames.
   - **Title Term Overlap (+40%)**: Shared keywords across tab titles.
   - **Temporal Clustering (+30%)**: Tabs opened within close temporal windows ($\le 15$ min).
   - **Search Query Origin (+20%)**: Tabs originating from a common search session.
4. **Dynamic Fallback**: If an explicit confidence probability is unavailable, `ProjectCard.js` dynamically computes domain cohesion and topic similarity across all tabs in the card to output a real, non-static percentage.

---

## 📄 Technical Details
*   **Frontend**: React 18, TailwindCSS, Framer Motion (Side Panel).
*   **State Management**: `useTabCategorization` hook with optimistic updates.
*   **Persistence**: `IndexedDB` (via `idb` wrapper) for handling 1000+ tab records.
*   **AI Model**: `gemini-1.5-flash` (Optimized for JSON output and low latency).
*   **Build System**: Webpack 5 with hot-reloading support.

## 🤝 Contributing
Contributions are welcome! This project demonstrates **AI Product Engineering**—balancing user needs, technical constraints, and business logic.

1.  Fork the repo.
2.  Create a feature branch (`git checkout -b feature/amazing-feature`).
3.  Commit your changes.
4.  Open a Pull Request.

---

## 🙏 Credits
Built by **[Akash Veershetty]** with unyielding heavy lifting from Gemini 3 Pro, Gemini 3 flash, and Claude Opus 4.6 
*   Icons by [Lucide](https://lucide.dev/)
*   LLM Power by [Google DeepMind](https://deepmind.google/technologies/gemini/)

---

## 📜 License
MIT License.
