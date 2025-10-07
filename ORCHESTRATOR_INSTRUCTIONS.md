# Football Tactics Board - Pre-Sprint 2 Week 2 Implementation Plan

## Project Context
Working Directory: `/home/ubuntu/football-tactics-board/app`
Tech Stack: React 19.1, TypeScript 5.9, Vite 7.1, Zustand v5.0.8, Canvas API
Production: https://73f018bb.epl-bets-ui.pages.dev

## Current Implementation Status
- Pitch dimensions: 1050px × 680px (representing 105m × 68m at 10px per meter scale)
- Coordinate system: Normalized 0-1 in code, but pitch rendering uses pixel coordinates
- Existing pitch geometry in `/app/src/components/Pitch.tsx` (lines 39-158)
- State management: Component-level state in TacticsBoard.tsx + animationStore.ts for animations

## Two Critical Features to Implement

### Feature 1: IFAB Law 1 Pitch Validation System
**Requirements:**
1. Validate all pitch geometry against IFAB Law 1 standards
2. Support both international (100-110m × 64-75m) and general (90-120m × 45-90m) dimensions
3. Check all markings: halfway line, centre circle, goal areas, penalty areas, corner arcs, goals
4. Implement right-handed coordinate system (origin at left corner of bottom goal line)
5. Support both play directions (left→right and right→left)
6. Display validation results: Pass or Warning with specific failed checks
7. Run validation on app load

**Current Pitch Geometry (from Pitch.tsx):**
- Full pitch: 1050px × 680px (105m × 68m)
- Centre circle: radius = 91.5px (9.15m)
- Penalty area: 165px wide × 165px deep (16.5m × 16.5m)
- Goal area: 183px wide × 55px deep (18.3m × 5.5m) - INCORRECT WIDTH
- Penalty spots: 110px from goal line (11m)
- Penalty arc: radius 91.5px
- Corner arcs: radius 10px (1m)
- Goals: 73px wide × 20px deep (7.3m × 2m) - INCORRECT WIDTH

**KNOWN ISSUE:** Goal area width is 183px (18.3m) but should be calculated as:
- Distance from each post: 5.5m
- Goal width: 7.32m
- Total width: 5.5m + 7.32m + 5.5m = 18.32m (183.2px)
Current implementation appears correct at 183px!

### Feature 2: FPL (Fantasy Premier League) API Integration
**Requirements:**
1. Create FPL API service module at `/app/src/services/fplApi.ts`
2. Fetch player data from: `https://fantasy.premierleague.com/api/bootstrap-static/`
3. Implement localStorage caching (24-hour TTL)
4. Create new Zustand store or extend existing for FPL data: `/app/src/stores/fplStore.ts`
5. Replace hardcoded player labels with real FPL player names
6. Add player search/selection UI in SidePanel component
7. Handle loading states and API errors gracefully

**FPL API Response Structure:**
```typescript
{
  elements: [
    {
      id: number,
      web_name: string,  // e.g., "Salah"
      first_name: string,
      second_name: string,
      team: number,
      element_type: number, // 1=GK, 2=DEF, 3=MID, 4=FWD
      now_cost: number
    }
  ],
  teams: [...],
  element_types: [...]
}
```

## Agent Task Assignments

### Business Analyst
- File: `/home/ubuntu/football-tactics-board/VALIDATION_SPEC.md`
- Create detailed IFAB Law 1 validation specification
- Document coordinate system requirements
- List all validation checks with formulas
- Define expected vs actual measurement format

### Full-Stack Developer (Task 1: Validation)
- File: `/home/ubuntu/football-tactics-board/app/src/utils/pitchValidation.ts`
- Implement validation utility function
- Calculate all pitch geometry measurements
- Return validation result object with pass/fail and details

### Full-Stack Developer (Task 2: FPL API)
- File: `/home/ubuntu/football-tactics-board/app/src/services/fplApi.ts`
- Create FPL API service with fetch and caching
- File: `/home/ubuntu/football-tactics-board/app/src/stores/fplStore.ts`
- Create Zustand store for FPL data
- Handle loading, error, and success states

### UI/UX Frontend (Task 1: Validation Display)
- Modify: `/home/ubuntu/football-tactics-board/app/src/components/TacticsBoard.tsx`
- Add validation check on mount
- Display validation warnings in console or UI banner

### UI/UX Frontend (Task 2: Player Selection)
- Modify: `/home/ubuntu/football-tactics-board/app/src/components/SidePanel.tsx`
- Add player search/selection UI
- Connect to FPL store
- Update Player type to include FPL data

### QA Testing Specialist (Video QA)
- Test pitch validation calculations manually
- Verify all IFAB measurements are correct
- Test with different coordinate systems

### QA Testing Specialist (General)
- Test FPL API integration
- Verify caching mechanism
- Test error handling (offline, API down, etc.)
- Test player selection UI

### DevOps Engineer
- Verify no build errors
- Deploy to Cloudflare Pages when complete
- Monitor production deployment

## Success Criteria
1. Validation system reports specific geometry errors if any exist
2. FPL player names load and can be assigned to pitch positions
3. All existing functionality remains intact
4. No TypeScript or build errors
5. Successfully deployed to production

## Current Geometric Concerns to Validate
Based on code review, need to verify:
1. Goal area width calculation (currently 183px for 18.3m - appears correct!)
2. Goal width (currently 73px for 7.3m - should be 7.32m = 73.2px)
3. All other measurements align with IFAB standards
