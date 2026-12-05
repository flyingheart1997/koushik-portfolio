# Cinematic AI-Builder Portfolio — Concept & Architecture

## 1. Core Vision & Goal
Ek aisa interactive portfolio website banana jahan visitor ko real-time mein ek portfolio website *from scratch* build hote hue dikhe — unhurried, deliberate website-builder pacing ke saath (sabhi speeds & timings centrally `src/config/animationConstants.ts` mein defined):

1. **Landing Screen + Animated Cursor Click:**
   - Interactive spiderweb/constellation canvas background (`SpiderWebBackground`) across the entire viewport.
   - Prompt auto-type hota hai, Submit button enable hota hai, aur ek **animated mouse cursor** bahar se smoothly button par aakar click karta hai.
2. **Orbital Environment Setup Stage:**
   - Larger `440px` orbital radial ring (`0% → 100% BUILDING`) with animated flowing radial SVG connectors (zero floating dots) connecting center to all 8 nodes (`01 SPEC` → `08 READY`).
   - Right side par `"Agents are working..."` checklist card jisme **saare 8 tasks upfront** dikhte hain aur ek-ek tick hote hain.
3. **Clean Borderless Split-Screen Builder (1-to-1 Synced Real-Time Build):**
   - **Left Panel (AI Architect):** Prompt types → cursor clicks Send → user prompt lands → brief pause → AI checklist steps card appears. Har checklist step **real-time sync** mein chalta hai (Step 0 = Book opens/turns; Step 1 = Left Page builds; Step 2 = Right Page diagram boxes one-by-one appear & type text inside; Step 3 = Connection bezier lines draw) → saare steps complete hone ke baad unboxed structured AI response render hota hai.
   - **Right Panel (Interactive 3D Draggable Book):**
     - Shuru mein **Book close** rehti hai (**Front Cover**), fir khulkar **Open Two-Page Spread** (Desktop) aur **Single-Page Flip** (Mobile) mein chalti hai.
     - Opaque pages, page number only footer, DOM-measured handle-to-handle bezier React-Flow diagrams (zero arrowheads), `4+ Years` & Senior Software Engineer / Frontend Architect framing, aur **Antaris Cloud Platform (Design Studio • TrueTwin™ • Command Center)** case study.
     - Real mouse grab-and-drag 3D page turning.
4. **Grand Finale & 5 Floating Hover-Pause Pills:**
   - Poori book ready hone ke baad left AI panel exit hota hai aur Book centered full-screen ho jati hai (SpiderWeb background ke saath).
   - Book ke outer perimeter par **5 roaming floating pills** (3 Themes: `Obsidian`, `Graphite`, `Zinc Glass` + `Replay` + `Download Resume`) drift karti rehti hain — hover karne par wo pill pause hoti hai aur tooltip dikhati hai.

---

## 2. Defined Folder Architecture

```text
src/
├── app/                      # Next.js App Router (layout, page, globals.css)
├── config/                   # Central animationConstants.ts
├── components/
│   ├── common/               # Reusable UI primitives (Badge, FloatingPill, SocialIcon, SpiderWebBackground)
│   ├── builder/              # LandingPromptScreen, AnimatedCursor, EnvironmentSetupScreen, PromptChatPanel, ThinkingChecklistCard, PortfolioStudio
│   └── book/                 # BookStage, BookCover, BookPage, FloatingActionPills, LiveWrittenLine, ReactFlowDiagram, pages/
├── hooks/                    # Custom React hooks (useBuildSequence, useBookDragFlip, useMediaQuery, useThemeSync)
├── store/                    # Zustand stores (useBuilderStore, useThemeStore)
├── utils/                    # Pure helper functions (sequenceTiming, buildSequenceRunner, themeUtils, cn)
├── styles/                   # Reusable style classes (uiClasses.ts), theme tokens (themes.ts)
├── data/                     # resumeData.ts, builderSteps.ts
└── types/                    # Shared TypeScript interfaces & types
```
