# Agent Task Queue

## Task 1: Business Analyst - IFAB Validation Specification
**Status:** READY FOR EXECUTION
**Agent:** business-analyst
**Priority:** HIGH (Blocking other tasks)
**Output File:** `/home/ubuntu/football-tactics-board/VALIDATION_SPEC.md`

**Instructions:**
Create a comprehensive IFAB Law 1 validation specification document covering:

1. **Coordinate System Definition**
   - Right-handed field coordinate system
   - Origin at left corner of bottom goal line
   - X-axis: grows left→right
   - Y-axis: grows bottom→top
   - Current implementation: 10px = 1 meter scale (1050px = 105m, 680px = 68m)

2. **Validation Checks (List all with formulas)**
   For each check, document:
   - IFAB Law 1 requirement
   - Formula to calculate from pitch dimensions
   - Tolerance (if applicable)
   - How to measure in code

3. **Checks Required:**
   - Pitch rectangle dimensions (touchlines > goal lines, within ranges)
   - Halfway line position
   - Centre mark position
   - Centre circle radius and position
   - Goal area dimensions and position (5.5m from posts, 5.5m depth)
   - Penalty area dimensions and position (16.5m from posts, 16.5m depth)
   - Penalty mark position (11m from goal line center)
   - Penalty arc radius (9.15m) and position
   - Corner arc radius (1m)
   - Goal dimensions (7.32m × 2.44m, centered on goal line)
   - Goal/line width consistency (≤12cm)

4. **Play Direction Support**
   - How to handle left→right vs right→left orientations
   - Coordinate transformations needed

5. **Output Format**
   Define the validation result object structure:
   ```typescript
   interface ValidationResult {
     isValid: boolean;
     checks: ValidationCheck[];
     warnings: string[];
   }

   interface ValidationCheck {
     name: string;
     passed: boolean;
     measured: number | string;
     expected: number | string;
     message?: string;
   }
   ```

**Deliverable:** Complete specification document that developers can implement from.

---

## Task 2: Full-Stack Developer - Pitch Validation Implementation
**Status:** BLOCKED (Waiting for Task 1)
**Agent:** fullstack-developer
**Priority:** HIGH
**Files to Create:**
- `/home/ubuntu/football-tactics-board/app/src/utils/pitchValidation.ts`
- `/home/ubuntu/football-tactics-board/app/src/types/validation.ts` (if needed)

**Instructions:**
Implement the IFAB Law 1 pitch validation system based on VALIDATION_SPEC.md.

**Key Requirements:**
1. Create validation utility function that accepts pitch dimensions
2. Perform all checks from specification
3. Return detailed ValidationResult object
4. Support both international and general pitch size standards
5. Handle coordinate system transformations
6. Add comprehensive comments explaining calculations

**Current Pitch Constants (from code):**
```typescript
PITCH_DIMENSIONS.WIDTH = 1050 (105m)
PITCH_DIMENSIONS.HEIGHT = 680 (68m)
Scale: 10px = 1m

Current measurements in Pitch.tsx:
- centerX = WIDTH / 2 = 525px (52.5m)
- centerY = HEIGHT / 2 = 340px (34m)
- circleRadius = 91.5px (9.15m) ✓
- penaltyAreaWidth = 165px (16.5m) ✓
- penaltyAreaDepth = 165px (16.5m) ✓
- goalAreaWidth = 183px (18.3m) - VALIDATE THIS
- goalAreaDepth = 55px (5.5m) ✓
- penaltySpotY = 110px (11m) ✓
- penaltyArcRadius = 91.5px (9.15m) ✓
- cornerRadius = 10px (1m) ✓
- goalWidth = 73px (7.3m) - SHOULD BE 7.32m = 73.2px
- goalDepth = 20px (2m) - SHOULD BE 2.44m = 24.4px
```

**Integration Point:**
Export function: `validatePitch(dimensions: PitchDimensions): ValidationResult`

---

## Task 3: Full-Stack Developer - FPL API Service
**Status:** READY FOR EXECUTION (Can run in parallel with Tasks 1-2)
**Agent:** fullstack-developer
**Priority:** HIGH
**Files to Create:**
- `/home/ubuntu/football-tactics-board/app/src/services/fplApi.ts`
- `/home/ubuntu/football-tactics-board/app/src/stores/fplStore.ts`
- `/home/ubuntu/football-tactics-board/app/src/types/fpl.ts`

**Instructions:**

**Part A: FPL API Service (`fplApi.ts`)**
1. Create service to fetch from `https://fantasy.premierleague.com/api/bootstrap-static/`
2. Implement localStorage caching:
   - Cache key: `fpl_data_cache`
   - Store: { data, timestamp }
   - TTL: 24 hours (86400000ms)
   - Check timestamp on load, refetch if expired
3. Handle errors gracefully (return cached data if available, otherwise throw)
4. Parse response and extract players, teams, positions

**Part B: FPL Types (`fpl.ts`)**
```typescript
export interface FPLPlayer {
  id: number;
  web_name: string;
  first_name: string;
  second_name: string;
  team: number;
  element_type: number; // 1=GK, 2=DEF, 3=MID, 4=FWD
  now_cost: number;
  points_per_game: string;
}

export interface FPLTeam {
  id: number;
  name: string;
  short_name: string;
}

export interface FPLPosition {
  id: number;
  singular_name: string;
  plural_name: string;
}

export interface FPLData {
  players: FPLPlayer[];
  teams: FPLTeam[];
  positions: FPLPosition[];
}
```

**Part C: FPL Zustand Store (`fplStore.ts`)**
```typescript
interface FPLState {
  data: FPLData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;

  // Actions
  fetchFPLData: () => Promise<void>;
  searchPlayers: (query: string) => FPLPlayer[];
  getPlayersByPosition: (positionId: number) => FPLPlayer[];
  getPlayersByTeam: (teamId: number) => FPLPlayer[];
}
```

**Implementation Notes:**
- Use Zustand's create() like animationStore.ts
- Call fetchFPLData on store initialization
- Provide selector hooks for components

---

## Task 4: UI/UX Frontend - Validation Display Integration
**Status:** BLOCKED (Waiting for Task 2)
**Agent:** ui-ux-frontend
**Priority:** MEDIUM
**Files to Modify:**
- `/home/ubuntu/football-tactics-board/app/src/components/TacticsBoard.tsx`

**Instructions:**
Integrate pitch validation into the main app component.

1. Import validation utility
2. Run validation in useEffect on component mount
3. Log results to console for now (dev mode check)
4. If validation fails, display warning banner at top of screen:
   - Warning icon + "Pitch geometry issues detected"
   - Expandable section showing failed checks
   - Style with Tailwind (yellow/orange warning colors)

**UI Mockup:**
```
┌────────────────────────────────────────────────────────┐
│ ⚠️  Pitch Geometry Warning                        [×]  │
│ The goal and/or white lines are in the wrong place    │
│                                                        │
│ Failed Checks:                                         │
│ • Goal width: Expected 7.32m, got 7.30m               │
│ • Goal height: Expected 2.44m, got 2.00m              │
└────────────────────────────────────────────────────────┘
```

**Code Location:**
Add validation check around line 34 in TacticsBoard.tsx, after auto-save effect.

---

## Task 5: UI/UX Frontend - FPL Player Selection UI
**Status:** BLOCKED (Waiting for Task 3)
**Agent:** ui-ux-frontend
**Priority:** MEDIUM
**Files to Modify:**
- `/home/ubuntu/football-tactics-board/app/src/components/SidePanel.tsx`
- `/home/ubuntu/football-tactics-board/app/src/types/index.ts` (extend Player type)

**Instructions:**

**Part A: Extend Player Type**
Add FPL data to Player interface:
```typescript
export interface Player {
  id: string;
  number: number;
  label: string;
  role?: string;
  x: number;
  y: number;
  isSub: boolean;
  fplPlayerId?: number;  // NEW
  fplPlayerName?: string; // NEW
}
```

**Part B: Player Selection UI in SidePanel**
Add new section in SidePanel for each team:
1. "Assign Players" button/section
2. Click to open player search modal
3. Search input with real-time filtering
4. List of FPL players filtered by:
   - Search query (name matching)
   - Position type (map formation role to FPL position)
   - Team (optional filter)
5. Click player to assign to selected position
6. Update player.label to use fplPlayerName

**UI Components:**
- Search input with magnifying glass icon
- Scrollable player list (max-height with overflow)
- Player card showing: Name, Team, Position, Cost
- Loading spinner while fetching FPL data
- Error message if API fails

**Integration:**
- Use useFPLStore() hook to access data
- Call searchPlayers(query) for filtering
- Update board state when player assigned

---

## Task 6: QA Testing - Pitch Validation Accuracy
**Status:** BLOCKED (Waiting for Task 2)
**Agent:** qa-testing-specialist
**Priority:** HIGH

**Test Cases:**
1. Verify current pitch (105m × 68m) validation results
2. Manually calculate all measurements and compare with validation output
3. Test with international dimensions (100m × 64m, 110m × 75m)
4. Test with general dimensions (90m × 45m, 120m × 90m)
5. Test edge cases (minimum and maximum allowed dimensions)
6. Verify error messages are accurate and helpful

**Expected Issues to Find:**
- Goal width: Should be 7.32m (currently 7.3m in code)
- Goal height: Should be 2.44m (currently 2m in code)

**Deliverable:**
Test report documenting:
- All measurements with actual vs expected values
- Any discrepancies found
- Recommendations for fixes

---

## Task 7: QA Testing - FPL API Integration Testing
**Status:** BLOCKED (Waiting for Task 3, 5)
**Agent:** qa-testing-specialist
**Priority:** MEDIUM

**Test Cases:**
1. **API Fetching:**
   - Verify data loads on first app load
   - Check localStorage cache is created
   - Verify cache TTL (manually set old timestamp)
   - Test with API down (offline mode)

2. **Player Search:**
   - Search by full name
   - Search by partial name
   - Search by team
   - Filter by position
   - Empty search results

3. **Player Assignment:**
   - Assign FPL player to pitch position
   - Verify label updates on pitch
   - Reassign different player
   - Remove player assignment

4. **Error Handling:**
   - Simulate API failure
   - Test with invalid API response
   - Test with network timeout

5. **Performance:**
   - Measure initial load time with FPL data
   - Test search responsiveness with large player list
   - Verify no memory leaks

**Deliverable:**
- Test report with pass/fail status
- Screenshots of UI states
- Performance metrics
- Bug reports if issues found

---

## Task 8: DevOps - Build and Deployment
**Status:** BLOCKED (Waiting for all previous tasks)
**Agent:** devops-engineer
**Priority:** HIGH

**Instructions:**
1. Run build locally: `cd /home/ubuntu/football-tactics-board/app && npm run build`
2. Check for TypeScript errors or warnings
3. Verify bundle size hasn't increased significantly
4. Test production build locally: `npm run preview`
5. Deploy to Cloudflare Pages (existing pipeline or manual)
6. Verify production URL: https://73f018bb.epl-bets-ui.pages.dev
7. Test all features on production:
   - Pitch validation warnings display correctly
   - FPL data loads
   - Player search works
   - Existing features still work

**Environment Variables (if needed):**
- FPL API is public, no auth required
- No additional env vars needed

**Rollback Plan:**
If issues found in production:
1. Identify breaking changes
2. Revert to previous commit
3. Redeploy
4. Report issues to relevant agent

**Deliverable:**
- Production deployment confirmation
- Production test results
- Performance metrics (Lighthouse scores)

---

## Execution Order

**Parallel Track 1: Validation (Sequential)**
1. Business Analyst → Task 1 (Spec)
2. Full-Stack Developer → Task 2 (Implementation)
3. UI/UX Frontend → Task 4 (Integration)
4. QA Testing → Task 6 (Testing)

**Parallel Track 2: FPL Integration (Sequential)**
1. Full-Stack Developer → Task 3 (API + Store)
2. UI/UX Frontend → Task 5 (UI)
3. QA Testing → Task 7 (Testing)

**Final: Deployment**
1. DevOps Engineer → Task 8 (Build + Deploy)

**Total Estimated Time:**
- Track 1: 8-12 hours
- Track 2: 10-14 hours
- Track 3: 2-3 hours
- **Total: 2-3 days with parallel execution**
