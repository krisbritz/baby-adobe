---
name: Baby Adobe Implementation
overview: Build a web-based image editor (Baby Adobe) with core editing features and AI-powered Generative Fill 2.0, using React + TypeScript and Canvas API for image manipulation.
todos:
  - id: setup
    content: Set up project structure with Vite, React, TypeScript, and Tailwind CSS
    status: completed
  - id: canvas-engine
    content: Implement core canvas rendering engine with layer support
    status: completed
    dependencies:
      - setup
  - id: layer-system
    content: Build layer management system (create, delete, reorder, blend modes)
    status: completed
    dependencies:
      - canvas-engine
  - id: basic-tools
    content: Implement basic tools (brush, selection, move) with properties panel
    status: completed
    dependencies:
      - layer-system
  - id: selection-masking
    content: Build selection and masking system for Generative Fill
    status: completed
    dependencies:
      - basic-tools
  - id: ai-service
    content: Create AI service architecture with mock implementation and context analyzer
    status: completed
    dependencies:
      - selection-masking
  - id: generative-fill-ui
    content: Build Generative Fill UI (dialog, prompt input, variation selector)
    status: completed
    dependencies:
      - ai-service
  - id: post-processing
    content: Implement color harmonization and seamless blending for AI results
    status: completed
    dependencies:
      - generative-fill-ui
  - id: history-system
    content: Implement undo/redo system for all operations
    status: completed
    dependencies:
      - post-processing
  - id: ui-polish
    content: Polish UI layout, add keyboard shortcuts, and integrate all components
    status: completed
    dependencies:
      - history-system
---

# Baby Adobe - Implementation Plan

## Overview

Build a simplified, web-based image editor inspired by Adobe Photoshop with core editing capabilities and AI-powered Generative Fill. The application will run entirely in the browser using React + TypeScript and Canvas API for image manipulation.

## Architecture

### Technology Stack

- **Frontend Framework:** React 18+ with TypeScript
- **Build Tool:** Vite
- **Canvas Rendering:** HTML5 Canvas API with OffscreenCanvas for performance
- **State Management:** Zustand or React Context API
- **UI Components:** Custom components with Tailwind CSS
- **Image Processing:** Canvas API + Web Workers for heavy operations
- **AI Integration:** Mock API service (can be swapped for real Firefly API)
- **File Handling:** FileReader API for local files, IndexedDB for caching

### Project Structure

```
baby-adobe/
├── src/
│   ├── components/          # React components
│   │   ├── Canvas/          # Main canvas component
│   │   ├── Toolbar/         # Tool selection UI
│   │   ├── LayersPanel/     # Layer management UI
│   │   ├── PropertiesPanel/ # Tool properties
│   │   └── GenerativeFill/  # AI fill dialog & UI
│   ├── core/                # Core engine
│   │   ├── canvas/          # Canvas rendering engine
│   │   ├── layers/          # Layer system
│   │   ├── tools/           # Tool implementations
│   │   ├── selection/       # Selection & masking
│   │   └── history/          # Undo/redo system
│   ├── services/            # Business logic
│   │   ├── ai/              # AI Generative Fill service
│   │   ├── image/           # Image processing utilities
│   │   └── storage/         # Local storage & caching
│   ├── types/               # TypeScript definitions
│   ├── utils/               # Helper functions
│   └── App.tsx              # Main application
├── public/                  # Static assets
└── package.json
```

## Implementation Phases

### Phase 1: Project Setup & Core Infrastructure

**Files to create:**

- `package.json` - Dependencies (React, TypeScript, Vite, Tailwind)
- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite build configuration
- `tailwind.config.js` - Tailwind CSS setup
- `src/main.tsx` - Application entry point
- `src/App.tsx` - Root component with layout

**Key dependencies:**

- react, react-dom
- typescript
- vite
- tailwindcss
- zustand (state management)

### Phase 2: Canvas Engine & Layer System

**Files to create:**

- `src/core/canvas/CanvasEngine.ts` - Main canvas rendering engine
- `src/core/layers/Layer.ts` - Layer data model
- `src/core/layers/LayerManager.ts` - Layer operations (add, remove, reorder, blend modes)
- `src/components/Canvas/CanvasComponent.tsx` - React wrapper for canvas
- `src/components/LayersPanel/LayersPanel.tsx` - Layer list UI
- `src/types/layer.types.ts` - TypeScript interfaces for layers

**Features:**

- Basic layer creation and management
- Layer visibility toggle
- Layer opacity control
- Basic blend modes (Normal, Multiply, Screen, Overlay)
- Layer reordering (drag & drop)

### Phase 3: Basic Tools Implementation

**Files to create:**

- `src/core/tools/Tool.ts` - Base tool interface
- `src/core/tools/BrushTool.ts` - Brush painting tool
- `src/core/tools/SelectionTool.ts` - Selection tools (marquee, lasso)
- `src/core/tools/MoveTool.ts` - Layer movement tool
- `src/components/Toolbar/Toolbar.tsx` - Tool selection UI
- `src/components/PropertiesPanel/PropertiesPanel.tsx` - Tool-specific properties

**Features:**

- Brush tool with size, opacity, hardness controls
- Basic selection tools (rectangular, elliptical marquee)
- Move tool for repositioning layers
- Tool state management

### Phase 4: Selection & Masking System

**Files to create:**

- `src/core/selection/Selection.ts` - Selection data model
- `src/core/selection/SelectionManager.ts` - Selection operations
- `src/core/selection/Mask.ts` - Mask creation and editing
- `src/components/Canvas/SelectionOverlay.tsx` - Visual selection feedback

**Features:**

- Selection creation and modification
- Selection to mask conversion
- Mask editing (brush-based)
- Selection visualization (marching ants)

### Phase 5: AI Generative Fill Implementation

**Files to create:**

- `src/services/ai/GenerativeFillService.ts` - AI service interface
- `src/services/ai/MockAIService.ts` - Mock implementation (for development)
- `src/services/ai/FireflyService.ts` - Real Firefly API integration (future)
- `src/core/generative-fill/ContextAnalyzer.ts` - Image context analysis
- `src/core/generative-fill/PostProcessor.ts` - Color harmonization & blending
- `src/components/GenerativeFill/GenerativeFillDialog.tsx` - Main UI component
- `src/components/GenerativeFill/PromptInput.tsx` - Prompt entry with suggestions
- `src/components/GenerativeFill/VariationSelector.tsx` - 4-variation display
- `src/types/ai.types.ts` - AI-related types

**Features:**

- Context analysis (lighting, scene type, style extraction)
- Prompt input with AI suggestions
- 4-variation generation display
- Color harmonization
- Seamless blending with Poisson editing
- Local caching system (IndexedDB)

### Phase 6: Image Processing & Utilities

**Files to create:**

- `src/services/image/ImageProcessor.ts` - Image manipulation utilities
- `src/services/image/ColorUtils.ts` - Color space conversions (RGB, LAB)
- `src/services/image/BlendModes.ts` - Blend mode calculations
- `src/utils/canvasUtils.ts` - Canvas helper functions
- `src/utils/fileUtils.ts` - File import/export

**Features:**

- Image import (PNG, JPEG, PSD-like format)
- Image export (PNG, JPEG)
- Color space conversions
- Blend mode implementations

### Phase 7: History System (Undo/Redo)

**Files to create:**

- `src/core/history/HistoryManager.ts` - Undo/redo system
- `src/core/history/Action.ts` - Action data model
- `src/types/history.types.ts` - History types

**Features:**

- Command pattern for actions
- Undo/redo stack (50 operations)
- History state serialization

### Phase 8: UI Polish & Integration

**Files to create:**

- `src/components/Layout/MainLayout.tsx` - Application layout
- `src/components/Layout/Sidebar.tsx` - Collapsible sidebars
- `src/styles/globals.css` - Global styles
- `src/hooks/useCanvas.ts` - Canvas React hook
- `src/hooks/useKeyboardShortcuts.ts` - Keyboard shortcuts

**Features:**

- Professional UI layout (toolbar, panels, canvas)
- Keyboard shortcuts (Ctrl+Z, Ctrl+C, etc.)
- Responsive design
- Loading states and error handling

## Key Technical Decisions

### Canvas Rendering Strategy

- Use OffscreenCanvas in Web Workers for heavy operations
- Main canvas for display, offscreen for processing
- Double-buffering for smooth updates

### State Management

- Zustand stores for:
  - Canvas state (current tool, selection)
  - Layer state (all layers, active layer)
  - UI state (panels visibility, dialogs)
  - History state (undo/redo stack)

### AI Service Architecture

- Abstract service interface for easy swapping
- Mock service for development/testing
- Real Firefly service for production (requires API key)
- Context analysis runs locally (no API call needed)
- Post-processing runs locally after receiving AI results

### Performance Optimizations

- Web Workers for image processing
- RequestAnimationFrame for smooth rendering
- Debouncing for expensive operations
- Lazy loading of heavy components
- IndexedDB for AI result caching

## Data Flow: Generative Fill

```mermaid
flowchart TD
    User[User Creates Selection] --> Mask[Mask Created]
    Mask --> Context[Context Analyzer]
    Context --> Analysis[Lighting/Scene/Style Data]
    Analysis --> Prompt[User Enters Prompt]
    Prompt --> AIService[AI Service]
    AIService --> Variations[4 Variations Generated]
    Variations --> PostProcess[Post Processor]
    PostProcess --> Harmonize[Color Harmonization]
    Harmonize --> Blend[Seamless Blending]
    Blend --> Apply[Apply to Canvas]
    Apply --> Cache[Cache Result]
```

## Testing Strategy

- Unit tests for core utilities (Jest + React Testing Library)
- Integration tests for tool workflows
- Visual regression tests for canvas rendering
- Manual testing for AI Generative Fill (requires real API or mock)

## Future Enhancements (Out of Scope)

- Real-time collaboration
- Advanced brush engine with GPU acceleration
- 3D features
- Video timeline
- Plugin system

## Success Criteria

- [ ] User can open an image and see it in canvas
- [ ] User can create and manage multiple layers
- [ ] User can paint with brush tool
- [ ] User can create selections
- [ ] User can use Generative Fill to add/remove content
- [ ] AI results blend seamlessly with original image
- [ ] Undo/redo works for all operations
- [ ] Application runs smoothly at 60fps for basic operations