# Football Tactics Board - Project Brief

## Mission
Build and deploy a web-based football tactics board to Cloudflare Pages with full autonomous execution.

## Project Root
`/home/ubuntu/football-tactics-board`

## Target Users
- Head coaches
- Analysts
- PE teachers
- Streamers

## Core Features (MVP)

### 1. Pitch & Layout
- Regulation football pitch (105×68 ratio)
- Elements: touchlines, centre circle, halfway line, penalty areas, goals, corner arcs
- Full pitch / half pitch toggle
- Zoom & pan controls
- Attack direction toggle

### 2. Teams & Players
- Two teams (Home/Away) + ball
- Circle tokens with number and name
- 7 Formations: 4-3-3, 4-2-3-1, 4-4-2, 3-5-2, 5-3-2, 3-4-3, 4-1-4-1
- Drag & drop players anywhere on pitch
- Rename players, change jersey numbers
- Change team colours (jersey, outline, text)
- Position snapping to pitch bounds

### 3. Drawing Tools
- Freehand draw with variable thickness (S/M/L)
- Pass arrows (dashed straight lines with arrowheads)
- Run paths (curved Bezier arrows)
- 6+ preset colours
- Undo/redo (20 actions)
- Clear drawings with confirm

### 4. Save/Load/Share
- Local autosave (every 2 seconds)
- Manual save with name
- Export to JSON
- Import from JSON
- Export PNG image of board
- Restore last session on page load

### 5. UI/UX
- Top bar: formation selectors, pitch view toggle, draw tools, undo/redo, save/export
- Side panel: team settings, player list editor, colour pickers
- Keyboard shortcuts (V=Select, P=Pass, R=Run, D=Draw, Ctrl+Z=Undo)
- Context menu on right-click
- Keyboard navigation support (arrow keys to nudge)
- WCAG AA accessibility

## Technical Stack

### Frontend
- React 18+ with TypeScript
- Vite build tool
- Canvas for pitch rendering (performance)
- Tailwind CSS for UI components
- React DnD or native for drag/drop
- Local storage for persistence

### Deployment
- Cloudflare Pages for frontend hosting
- GitHub repository with CI/CD
- GitHub Actions for automated deployment

### Testing
- Playwright MCP for E2E testing
- Unit tests for formations, data model
- Accessibility testing

## Data Models

### Board
```typescript
{
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
  pitch: {
    mode: 'full' | 'half'
    orientation: 'left' | 'right'
    zoom: number
    pan: { x: number, y: number }
  }
  teams: [Team, Team]
  ball: { x: number, y: number }
  drawings: Drawing[]
}
```

### Team
```typescript
{
  id: string
  name: string
  colors: { fill: string, stroke: string, text: string }
  formationCode: string
  players: Player[]
}
```

### Player
```typescript
{
  id: string
  number: number
  label: string
  role?: string
  x: number
  y: number
  isSub: boolean
}
```

### Drawing
```typescript
{
  id: string
  type: 'freehand' | 'pass' | 'run' | 'shape'
  points: Array<{x: number, y: number}>
  style: {
    width: number
    colour: string
    dashed: boolean
    arrowHead: boolean
    opacity: number
  }
}
```

## Formation Templates (Normalized 0-1 coordinates)

Required formations with default positions:
- 4-3-3 (GK, RB, CB, CB, LB, DM, CM, CM, RW, ST, LW)
- 4-2-3-1 (GK, RB, CB, CB, LB, CDM, CDM, CAM, RW, LW, ST)
- 4-4-2 (GK, RB, CB, CB, LB, RM, CM, CM, LM, ST, ST)
- 3-5-2 (GK, CB, CB, CB, RWB, CM, CM, CM, LWB, ST, ST)
- 5-3-2 (GK, RWB, CB, CB, CB, LWB, CM, CM, CM, ST, ST)
- 3-4-3 (GK, CB, CB, CB, RM, CM, CM, LM, RW, ST, LW)
- 4-1-4-1 (GK, RB, CB, CB, LB, CDM, RM, CM, CM, LM, ST)

## Non-Functional Requirements

- Performance: 60fps drag/draw, handle 30+ tokens + 200 drawing segments
- Persistence: Autosave every 2 seconds
- Accessibility: Keyboard navigation, ARIA labels, WCAG AA contrast
- Security: Sanitize imported JSON, validate bounds
- Privacy: All local by default, no tracking

## Acceptance Criteria

- Can set formations for both teams and see players spawn correctly
- Drag players smoothly within pitch bounds
- Draw arrows, lines with undo/redo working
- Save board → reload page → state persists identically
- Export JSON → Import JSON → identical reproduction
- Export PNG produces matching image
- Keyboard navigation works for all tokens
- Works on desktop, tablet, mobile browsers
- Deployed to Cloudflare and accessible via URL

## Success Criteria

DO NOT REPORT COMPLETION UNTIL:
- All code written and committed to GitHub
- ALL tests passing (100% success rate)
- Successfully deployed to Cloudflare Pages
- Live URL accessible and verified working
- All acceptance criteria validated on production
- No critical bugs or broken features
- Accessibility requirements met
- Performance targets achieved (60fps)
