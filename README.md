# Football Tactics Board

A web-based football (soccer) tactics board for coaches to create, adjust, and share tactics using draggable players, drawing tools, and preset formations.

## Features

- **Interactive Pitch**: Full-size regulation football pitch with accurate markings
- **Team Management**: Two teams (Home/Away) with customizable colors
- **7 Formation Presets**: 4-3-3, 4-2-3-1, 4-4-2, 3-5-2, 5-3-2, 3-4-3, 4-1-4-1
- **Drag & Drop**: Move players anywhere on the pitch
- **Drawing Tools**:
  - Freehand drawing
  - Pass arrows (dashed lines with arrowheads)
  - Run paths (curved arrows)
  - Multiple colors and line widths
  - Undo/Redo support (20 actions)
- **Save/Load/Export**:
  - Auto-save every 2 seconds to localStorage
  - Export to JSON
  - Import from JSON
  - Export to PNG image
- **Keyboard Shortcuts**:
  - `V` - Select tool
  - `D` - Draw tool
  - `P` - Pass arrow tool
  - `R` - Run path tool
  - `Ctrl+Z` - Undo
  - `Ctrl+Y` - Redo
- **Accessibility**: WCAG AA compliant with keyboard navigation

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Rendering**: HTML5 Canvas
- **State Management**: React Hooks
- **Storage**: LocalStorage API
- **Deployment**: Cloudflare Pages

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
cd app
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

The built files will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## Usage

1. **Select Formation**: Use the dropdown menus in the side panel to choose formations for each team
2. **Move Players**: Click and drag player tokens to reposition them
3. **Draw**: Select a drawing tool (Draw/Pass/Run) and draw on the pitch
4. **Customize**: Change drawing colors and line widths in the side panel
5. **Save**: Your work auto-saves every 2 seconds to your browser
6. **Export**: Export your tactics as JSON (data) or PNG (image)

## Deployment

This application is deployed on Cloudflare Pages with automatic builds from the main branch.

### Manual Deployment to Cloudflare

1. Build the project:
```bash
cd app
npm run build
```

2. Deploy to Cloudflare Pages:
   - Connect your GitHub repository
   - Set build command: `cd app && npm install && npm run build`
   - Set build output directory: `app/dist`
   - Deploy!

## Project Structure

```
football-tactics-board/
├── app/                      # React application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── TacticsBoard.tsx
│   │   │   ├── Pitch.tsx
│   │   │   ├── PlayerToken.tsx
│   │   │   ├── DrawingLayer.tsx
│   │   │   ├── TopBar.tsx
│   │   │   └── SidePanel.tsx
│   │   ├── data/            # Formation templates
│   │   │   └── formations.ts
│   │   ├── types/           # TypeScript type definitions
│   │   │   └── index.ts
│   │   ├── utils/           # Utility functions
│   │   │   ├── board.ts
│   │   │   └── storage.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
├── README.md
└── PROJECT_BRIEF.md
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Performance

- Smooth 60fps drag and draw operations
- Handles 30+ player tokens
- Supports 200+ drawing segments

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on GitHub.

---

**Built with Claude Code** 🤖
