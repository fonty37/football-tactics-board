# IFAB Law 1 Pitch Validation Specification

## Document Purpose
This specification defines the requirements and implementation details for validating football pitch geometry against IFAB (International Football Association Board) Law 1 - The Field of Play.

## 1. Coordinate System

### 1.1 Field Coordinate System
- **Type:** Right-handed Cartesian coordinate system
- **Origin:** Left corner of the bottom goal line
- **X-axis:** Grows left → right (0 to pitch width)
- **Y-axis:** Grows bottom → top (0 to pitch length)
- **Units:** Meters (m) for specifications, pixels (px) for implementation

### 1.2 Current Implementation Scale
- **Scale Factor:** 10 pixels = 1 meter
- **Reference Pitch:** 105m × 68m = 1050px × 680px
- **Conversion:** `pixels = meters × 10`, `meters = pixels / 10`

### 1.3 Play Direction Support
The pitch can be oriented for two play directions:
- **Left→Right:** Home team attacks from left (x=0) to right (x=width)
- **Right→Left:** Home team attacks from right (x=width) to left (x=0)

Validation must work for both orientations. Measurements are taken from the canonical coordinate system (origin at bottom-left).

## 2. IFAB Law 1 Requirements

### 2.1 Pitch Dimensions

#### General Requirements
- Touchlines (length) MUST be longer than goal lines (width)
- Dimensions: **90-120m × 45-90m**
- Touchlines > Goal lines

#### International Match Requirements
- Length: **100-110m**
- Width: **64-75m**
- Touchlines > Goal lines

#### Validation Formula
```
isValid = (length > width) &&
          (length >= minLength && length <= maxLength) &&
          (width >= minWidth && width <= maxWidth)
```

### 2.2 Pitch Rectangle
- Four lines forming a rectangle
- Lines must be continuous and clearly visible
- Line width: ≤ 12cm (0.12m)

### 2.3 Halfway Line
- Divides the pitch into two halves
- Drawn across the full width at the midpoint of the pitch length
- **Position:** y = length / 2

#### Validation Formula
```
halfwayLineY = pitchLength / 2
tolerance = 0.01m (1cm)
isValid = abs(actualHalfwayLineY - halfwayLineY) <= tolerance
```

### 2.4 Centre Mark
- Positioned at the midpoint of the halfway line
- **Position:** (width / 2, length / 2)

#### Validation Formula
```
centreMark = { x: pitchWidth / 2, y: pitchLength / 2 }
tolerance = 0.01m
isValid = (abs(actualX - centreMark.x) <= tolerance) &&
          (abs(actualY - centreMark.y) <= tolerance)
```

### 2.5 Centre Circle
- Drawn around the centre mark
- **Radius:** 9.15m (from centre mark to circle edge)

#### Validation Formula
```
expectedRadius = 9.15m
tolerance = 0.05m
isValid = abs(actualRadius - expectedRadius) <= tolerance

centrePosition = { x: pitchWidth / 2, y: pitchLength / 2 }
radiusCheck = actualRadius == 9.15m
positionCheck = centreCircle.center == centrePosition
```

### 2.6 Goal Area

#### Dimensions
- Two lines drawn at right angles to the goal line
- Start **5.5m** from the inside of each goalpost
- Extend **5.5m** into the pitch
- Joined by a line parallel to the goal line

#### Calculated Dimensions
```
Width (parallel to goal line):
  = (goalWidth / 2 - 5.5m) + goalWidth + (goalWidth / 2 - 5.5m)

Wait, that's incorrect. Let me recalculate:
  = 5.5m (from left post) + goalWidth (7.32m) + 5.5m (from right post)
  = 5.5 + 7.32 + 5.5 = 18.32m

Depth (perpendicular to goal line): 5.5m
```

#### Position (for bottom goal)
```
Bottom goal line: y = 0
Goal center: x = pitchWidth / 2

Goal area rectangle:
  Left edge: x = (pitchWidth / 2) - (18.32 / 2) = (pitchWidth / 2) - 9.16m
  Right edge: x = (pitchWidth / 2) + (18.32 / 2) = (pitchWidth / 2) + 9.16m
  Bottom edge: y = 0
  Top edge: y = 5.5m
```

#### Validation Formula
```
goalWidth = 7.32m
goalAreaWidth = 5.5 + goalWidth + 5.5 = 18.32m
goalAreaDepth = 5.5m
tolerance = 0.05m

isValid = (abs(actualWidth - goalAreaWidth) <= tolerance) &&
          (abs(actualDepth - goalAreaDepth) <= tolerance)
```

### 2.7 Penalty Area

#### Dimensions
- Two lines drawn at right angles to the goal line
- Start **16.5m** from the inside of each goalpost
- Extend **16.5m** into the pitch
- Joined by a line parallel to the goal line

#### Calculated Dimensions
```
Width (parallel to goal line):
  = 16.5m (from left post) + goalWidth (7.32m) + 16.5m (from right post)
  = 16.5 + 7.32 + 16.5 = 40.32m

Depth (perpendicular to goal line): 16.5m
```

#### Position (for bottom goal)
```
Penalty area rectangle:
  Left edge: x = (pitchWidth / 2) - (40.32 / 2) = (pitchWidth / 2) - 20.16m
  Right edge: x = (pitchWidth / 2) + (40.32 / 2) = (pitchWidth / 2) + 20.16m
  Bottom edge: y = 0
  Top edge: y = 16.5m
```

#### Validation Formula
```
goalWidth = 7.32m
penaltyAreaWidth = 16.5 + goalWidth + 16.5 = 40.32m
penaltyAreaDepth = 16.5m
tolerance = 0.05m

isValid = (abs(actualWidth - penaltyAreaWidth) <= tolerance) &&
          (abs(actualDepth - penaltyAreaDepth) <= tolerance)
```

### 2.8 Penalty Mark
- Positioned **11m** from the midpoint of the goal line
- Measured perpendicular to the goal line

#### Position (for bottom goal)
```
x = pitchWidth / 2
y = 11m (from bottom goal line, y = 0)
```

#### Validation Formula
```
expectedDistance = 11m
tolerance = 0.05m

penaltyMarkPosition = { x: pitchWidth / 2, y: 11m }
isValid = (abs(actualX - penaltyMarkPosition.x) <= tolerance) &&
          (abs(actualY - penaltyMarkPosition.y) <= tolerance)
```

### 2.9 Penalty Arc
- Arc of a circle with radius **9.15m**
- Center at the penalty mark
- Drawn outside the penalty area

#### Validation Formula
```
expectedRadius = 9.15m
centerPosition = { x: pitchWidth / 2, y: 11m }
tolerance = 0.05m

isValid = (abs(actualRadius - expectedRadius) <= tolerance) &&
          (arcCenter == centerPosition)
```

### 2.10 Corner Arcs
- Quarter circles with radius **1m**
- Drawn from each corner flag post
- Four corners: (0, 0), (width, 0), (0, length), (width, length)

#### Validation Formula
```
expectedRadius = 1m
tolerance = 0.05m

corners = [
  { x: 0, y: 0 },           // bottom-left
  { x: pitchWidth, y: 0 },  // bottom-right
  { x: 0, y: pitchLength }, // top-left
  { x: pitchWidth, y: pitchLength } // top-right
]

For each corner:
  isValid = (abs(actualRadius - expectedRadius) <= tolerance) &&
            (arcCenter == corner)
```

### 2.11 Goals

#### Dimensions
- Positioned at the center of each goal line
- Distance between inside of posts: **7.32m** (8 yards)
- Distance from lower edge of crossbar to ground: **2.44m** (8 feet)
- Goalposts and crossbar have same width/depth: ≤ **12cm** (0.12m)

#### Position (for bottom goal)
```
Goal line: y = 0
Goal center: x = pitchWidth / 2

Goal opening:
  Left post inner edge: x = (pitchWidth / 2) - (7.32 / 2) = (pitchWidth / 2) - 3.66m
  Right post inner edge: x = (pitchWidth / 2) + (7.32 / 2) = (pitchWidth / 2) + 3.66m
  Ground (goal line): y = 0
  Crossbar height: z = 2.44m (3D, not validated in 2D pitch)
```

#### Validation Formula
```
expectedGoalWidth = 7.32m
expectedGoalHeight = 2.44m
expectedLineWidth = 0.12m (max)
tolerance = 0.02m

isValid = (abs(actualGoalWidth - expectedGoalWidth) <= tolerance) &&
          (abs(actualGoalHeight - expectedGoalHeight) <= tolerance) &&
          (actualLineWidth <= expectedLineWidth)
```

## 3. Validation Implementation

### 3.1 Validation Result Structure

```typescript
interface ValidationResult {
  isValid: boolean;         // Overall pass/fail
  standard: 'general' | 'international';
  checks: ValidationCheck[];
  errors: string[];         // Critical failures
  warnings: string[];       // Non-critical issues
  summary: string;
}

interface ValidationCheck {
  id: string;              // Unique check identifier
  category: string;        // e.g., "dimensions", "markings", "goals"
  name: string;            // Human-readable name
  passed: boolean;         // Check result
  measured: number | string; // Actual value measured
  expected: number | string; // Expected value
  unit: string;            // "m", "px", "ratio"
  tolerance?: number;      // Allowed deviation
  message: string;         // Detailed message
}
```

### 3.2 Check Categories

1. **Pitch Dimensions**
   - Overall length and width
   - Length > Width constraint
   - Within allowed ranges (general or international)

2. **Centre Markings**
   - Halfway line position
   - Centre mark position
   - Centre circle radius and position

3. **Goal Areas**
   - Width (18.32m)
   - Depth (5.5m)
   - Position relative to goal line and pitch center
   - Symmetry (both goals)

4. **Penalty Areas**
   - Width (40.32m)
   - Depth (16.5m)
   - Position relative to goal line and pitch center
   - Symmetry (both goals)

5. **Penalty Marks**
   - Distance from goal line (11m)
   - Position at pitch center (x-axis)
   - Symmetry (both goals)

6. **Penalty Arcs**
   - Radius (9.15m)
   - Center at penalty mark
   - Symmetry (both goals)

7. **Corner Arcs**
   - Radius (1m)
   - Position at all four corners
   - Symmetry

8. **Goals**
   - Width (7.32m)
   - Height (2.44m in 3D, depth in 2D representation)
   - Centered on goal line
   - Line width (≤12cm)
   - Symmetry (both goals)

### 3.3 Tolerance Levels

Different measurements have different tolerance requirements:

- **Dimensions (length, width):** ±0.1m (acceptable construction variance)
- **Markings (lines, circles):** ±0.05m (tight tolerance for playing rules)
- **Small measurements (corner arcs):** ±0.02m (very tight)
- **Line widths:** ≤0.12m (strict maximum)

### 3.4 Current Implementation Analysis

Based on `/app/src/components/Pitch.tsx`:

| Element | Current Code | Expected | Status |
|---------|-------------|----------|--------|
| Pitch dimensions | 1050×680px (105×68m) | 100-110×64-75m | ✅ PASS (international) |
| Centre circle radius | 91.5px (9.15m) | 9.15m | ✅ PASS |
| Penalty area width | 165px (16.5m) | Should be calculated: 16.5+7.32+16.5=40.32m | ❌ **FAIL** - Only using depth value |
| Penalty area depth | 165px (16.5m) | 16.5m | ✅ PASS |
| Goal area width | 183px (18.3m) | Should be: 5.5+7.32+5.5=18.32m | ⚠️ CLOSE (18.30 vs 18.32) |
| Goal area depth | 55px (5.5m) | 5.5m | ✅ PASS |
| Penalty spot | 110px (11m) from goal | 11m | ✅ PASS |
| Penalty arc radius | 91.5px (9.15m) | 9.15m | ✅ PASS |
| Corner arc radius | 10px (1m) | 1m | ✅ PASS |
| Goal width | 73px (7.3m) | 7.32m | ❌ **FAIL** (7.30 vs 7.32) |
| Goal depth | 20px (2m) | 2.44m | ❌ **FAIL** (2.0 vs 2.44) |

### 3.5 Critical Issues Identified

**MAJOR ISSUE #1: Penalty Area Width**
Current code (line 77-78):
```typescript
const penaltyAreaWidth = 165; // 16.5m scaled
```
This uses the DEPTH value for the WIDTH. Incorrect!

Correct calculation:
```typescript
const penaltyAreaWidth = 403.2; // (16.5 + 7.32 + 16.5) * 10 = 40.32m * 10
const penaltyAreaDepth = 165;   // 16.5m * 10
```

**ISSUE #2: Goal Area Width**
Current code (line 88):
```typescript
const goalAreaWidth = 183; // 18.3m scaled
```
Should be:
```typescript
const goalAreaWidth = 183.2; // (5.5 + 7.32 + 5.5) * 10 = 18.32m * 10
```

**ISSUE #3: Goal Width**
Current code (line 144):
```typescript
const goalWidth = 73; // 7.3m scaled
```
Should be:
```typescript
const goalWidth = 73.2; // 7.32m * 10
```

**ISSUE #4: Goal Depth (Height)**
Current code (line 145):
```typescript
const goalDepth = 20; // 2m
```
Should be:
```typescript
const goalDepth = 24.4; // 2.44m * 10
```

## 4. Implementation Guidelines

### 4.1 Function Signature

```typescript
export function validatePitch(
  dimensions: {
    width: number;    // in meters
    height: number;   // in meters (length)
  },
  standard: 'general' | 'international' = 'international'
): ValidationResult {
  // Implementation
}
```

### 4.2 Validation Algorithm

1. **Initialize result object**
   ```typescript
   const result: ValidationResult = {
     isValid: true,
     standard,
     checks: [],
     errors: [],
     warnings: [],
     summary: ''
   };
   ```

2. **Check pitch dimensions**
   - Verify length > width
   - Verify within allowed ranges based on standard
   - Add check results to result.checks

3. **Validate centre markings**
   - Halfway line at length / 2
   - Centre mark at (width / 2, length / 2)
   - Centre circle radius 9.15m centered at centre mark

4. **Validate goal areas**
   - Width: 18.32m
   - Depth: 5.5m
   - Position: centered on goal line
   - Check both goals (y=0 and y=length)

5. **Validate penalty areas**
   - Width: 40.32m
   - Depth: 16.5m
   - Position: centered on goal line
   - Check both goals

6. **Validate penalty marks and arcs**
   - Marks at 11m from goal line, centered
   - Arcs with 9.15m radius centered on marks
   - Check both goals

7. **Validate corner arcs**
   - Radius: 1m
   - Position: all four corners
   - Check all corners

8. **Validate goals**
   - Width: 7.32m
   - Height/Depth: 2.44m
   - Centered on goal line
   - Check both goals

9. **Generate summary**
   ```typescript
   const failedChecks = result.checks.filter(c => !c.passed);
   if (failedChecks.length === 0) {
     result.summary = "✅ All pitch markings comply with IFAB Law 1";
   } else {
     result.isValid = false;
     result.summary = `⚠️ The goal and/or white lines are in the wrong place (${failedChecks.length} issues found)`;
     result.errors = failedChecks.map(c => c.message);
   }
   ```

### 4.3 Helper Functions

```typescript
// Check if value is within tolerance
function withinTolerance(
  actual: number,
  expected: number,
  tolerance: number
): boolean {
  return Math.abs(actual - expected) <= tolerance;
}

// Create a validation check result
function createCheck(
  id: string,
  category: string,
  name: string,
  passed: boolean,
  measured: number | string,
  expected: number | string,
  unit: string,
  message: string,
  tolerance?: number
): ValidationCheck {
  return { id, category, name, passed, measured, expected, unit, tolerance, message };
}

// Calculate goal area width
function calculateGoalAreaWidth(goalWidth: number = 7.32): number {
  return 5.5 + goalWidth + 5.5;
}

// Calculate penalty area width
function calculatePenaltyAreaWidth(goalWidth: number = 7.32): number {
  return 16.5 + goalWidth + 16.5;
}
```

### 4.4 Example Usage

```typescript
import { validatePitch } from './utils/pitchValidation';

// Validate current pitch
const result = validatePitch(
  { width: 68, height: 105 },
  'international'
);

console.log(result.summary);
if (!result.isValid) {
  console.error('Validation errors:');
  result.errors.forEach(err => console.error(`  - ${err}`));
}
```

## 5. Display Requirements

### 5.1 Console Output (Development)
```
🔍 IFAB Law 1 Pitch Validation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Standard: International Match (100-110m × 64-75m)
Pitch: 105m × 68m

✅ Pitch Dimensions (3/3 passed)
  ✅ Length > Width: 105m > 68m
  ✅ Length in range: 105m (100-110m)
  ✅ Width in range: 68m (64-75m)

✅ Centre Markings (3/3 passed)
  ✅ Halfway line: 52.5m
  ✅ Centre mark: (34m, 52.5m)
  ✅ Centre circle: radius 9.15m

❌ Penalty Areas (2/4 passed)
  ❌ Penalty area width: 16.5m (expected 40.32m)
  ✅ Penalty area depth: 16.5m

❌ Goals (2/4 passed)
  ❌ Goal width: 7.30m (expected 7.32m)
  ❌ Goal depth: 2.00m (expected 2.44m)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  VALIDATION FAILED: 4 issues found
```

### 5.2 UI Warning Banner
When validation fails, display a dismissible warning banner at the top of the app:

```
┌────────────────────────────────────────────────────────┐
│ ⚠️  Pitch Geometry Warning                        [×]  │
│ The goal and/or white lines are in the wrong place    │
│                                                    [v]  │
└────────────────────────────────────────────────────────┘

(Expanded view:)
┌────────────────────────────────────────────────────────┐
│ ⚠️  Pitch Geometry Warning                        [×]  │
│ The goal and/or white lines are in the wrong place    │
│                                                    [^]  │
│ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  │
│ Failed Checks:                                         │
│ • Penalty area width: 16.5m (expected 40.32m)         │
│ • Goal width: 7.30m (expected 7.32m)                   │
│ • Goal depth: 2.00m (expected 2.44m)                   │
│                                                        │
│ These geometry issues may affect tactical accuracy.   │
└────────────────────────────────────────────────────────┘
```

## 6. Testing Requirements

### 6.1 Unit Tests
- Test each validation check independently
- Test tolerance boundaries
- Test both standards (general, international)
- Test edge cases (minimum/maximum dimensions)

### 6.2 Integration Tests
- Test full validation against current pitch (should fail)
- Test against corrected pitch (should pass)
- Test with various pitch sizes

### 6.3 Expected Test Results for Current Implementation
```typescript
// Current pitch should FAIL validation with 4 issues:
const currentPitch = validatePitch({ width: 68, height: 105 }, 'international');
expect(currentPitch.isValid).toBe(false);
expect(currentPitch.checks.filter(c => !c.passed).length).toBe(4);

// Expected failures:
// 1. Penalty area width (16.5m vs 40.32m)
// 2. Goal width (7.30m vs 7.32m)
// 3. Goal depth (2.00m vs 2.44m)
// 4. Goal area width (18.30m vs 18.32m) - within tolerance, may pass
```

## 7. Future Enhancements

### 7.1 Additional Validations (Optional)
- Technical area dimensions and position
- Substitution zones
- Flag post height (1.5m minimum)
- Line marking width uniformity

### 7.2 3D Validation (Out of Scope)
- Goal height (2.44m crossbar height)
- Flag post height
- Goal net depth

### 7.3 Variable Pitch Sizes (Out of Scope)
Currently validating fixed 105×68m pitch. Future: support user-defined pitch sizes.

## 8. Deliverable Checklist

- [ ] ValidationResult TypeScript types defined
- [ ] validatePitch() function implemented
- [ ] All 8 check categories implemented
- [ ] Helper functions for calculations
- [ ] Tolerance checking system
- [ ] Both general and international standards supported
- [ ] Comprehensive error messages
- [ ] Console output formatting
- [ ] Integration with TacticsBoard component
- [ ] UI warning banner component
- [ ] Unit tests for validation logic
- [ ] Integration tests with actual pitch data
- [ ] Documentation and code comments

## 9. References

- **IFAB Laws of the Game:** https://www.theifab.com/laws/latest/the-field-of-play/
- **FIFA Pitch Requirements:** https://www.fifa.com/technical/facilities/
- **Current Implementation:** `/home/ubuntu/football-tactics-board/app/src/components/Pitch.tsx`

---

**Document Version:** 1.0
**Created:** 2025-10-07
**Author:** Business Analyst Agent
**Status:** Ready for Implementation
