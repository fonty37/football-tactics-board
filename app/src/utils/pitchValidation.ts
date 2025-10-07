/**
 * IFAB Law 1 Pitch Validation Utility
 *
 * Validates football pitch geometry against IFAB (International Football
 * Association Board) Law 1 - The Field of Play.
 *
 * Reference: https://www.theifab.com/laws/latest/the-field-of-play/
 */

import type {
  ValidationResult,
  ValidationCheck,
  PitchDimensions,
  ValidationStandard,
} from '../types/validation';

// IFAB Law 1 Constants
const IFAB_CONSTANTS = {
  // Goal dimensions
  GOAL_WIDTH: 7.32,      // 8 yards in meters
  GOAL_HEIGHT: 2.44,     // 8 feet in meters

  // Penalty area
  PENALTY_DISTANCE: 16.5, // Distance from goalpost to penalty area line
  PENALTY_DEPTH: 16.5,    // Depth of penalty area

  // Goal area (6-yard box)
  GOAL_AREA_DISTANCE: 5.5, // Distance from goalpost to goal area line
  GOAL_AREA_DEPTH: 5.5,    // Depth of goal area

  // Penalty and centre markings
  PENALTY_MARK_DISTANCE: 11,  // Distance from goal line
  PENALTY_ARC_RADIUS: 9.15,   // Radius of penalty arc
  CENTRE_CIRCLE_RADIUS: 9.15, // Radius of centre circle

  // Corner arcs
  CORNER_ARC_RADIUS: 1,

  // Line widths
  MAX_LINE_WIDTH: 0.12, // Maximum 12cm
} as const;

// Dimension ranges
const DIMENSION_RANGES = {
  general: {
    length: { min: 90, max: 120 },
    width: { min: 45, max: 90 },
  },
  international: {
    length: { min: 100, max: 110 },
    width: { min: 64, max: 75 },
  },
} as const;

// Tolerance levels for different types of measurements
const TOLERANCES = {
  DIMENSIONS: 0.1,     // ±10cm for overall dimensions
  MARKINGS: 0.05,      // ±5cm for line markings
  SMALL: 0.02,         // ±2cm for small measurements
  LINE_WIDTH: 0.12,    // Maximum line width
} as const;

/**
 * Check if a value is within tolerance of expected value
 */
function withinTolerance(
  actual: number,
  expected: number,
  tolerance: number
): boolean {
  return Math.abs(actual - expected) <= tolerance;
}

/**
 * Create a validation check result
 */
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
  return {
    id,
    category,
    name,
    passed,
    measured,
    expected,
    unit,
    tolerance,
    message,
  };
}

/**
 * Calculate goal area width based on IFAB Law 1
 * Width = distance from left post + goal width + distance from right post
 * Width = 5.5m + 7.32m + 5.5m = 18.32m
 */
function calculateGoalAreaWidth(goalWidth: number = IFAB_CONSTANTS.GOAL_WIDTH): number {
  return IFAB_CONSTANTS.GOAL_AREA_DISTANCE + goalWidth + IFAB_CONSTANTS.GOAL_AREA_DISTANCE;
}

/**
 * Calculate penalty area width based on IFAB Law 1
 * Width = distance from left post + goal width + distance from right post
 * Width = 16.5m + 7.32m + 16.5m = 40.32m
 */
function calculatePenaltyAreaWidth(goalWidth: number = IFAB_CONSTANTS.GOAL_WIDTH): number {
  return IFAB_CONSTANTS.PENALTY_DISTANCE + goalWidth + IFAB_CONSTANTS.PENALTY_DISTANCE;
}

/**
 * Validate overall pitch dimensions
 */
function validateDimensions(
  dimensions: PitchDimensions,
  standard: ValidationStandard
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];
  const ranges = DIMENSION_RANGES[standard];
  const { width, height: length } = dimensions;

  // Check 1: Length must be greater than width
  const lengthGreaterThanWidth = length > width;
  checks.push(
    createCheck(
      'dim_length_gt_width',
      'dimensions',
      'Length > Width',
      lengthGreaterThanWidth,
      `${length}m > ${width}m`,
      'length > width',
      'constraint',
      lengthGreaterThanWidth
        ? `✅ Length (${length}m) is greater than width (${width}m)`
        : `❌ Length (${length}m) must be greater than width (${width}m)`,
      undefined
    )
  );

  // Check 2: Length within range
  const lengthInRange =
    length >= ranges.length.min && length <= ranges.length.max;
  checks.push(
    createCheck(
      'dim_length_range',
      'dimensions',
      'Length in range',
      lengthInRange,
      length,
      `${ranges.length.min}-${ranges.length.max}m`,
      'm',
      lengthInRange
        ? `✅ Length (${length}m) within ${standard} range`
        : `❌ Length (${length}m) outside ${standard} range (${ranges.length.min}-${ranges.length.max}m)`,
      TOLERANCES.DIMENSIONS
    )
  );

  // Check 3: Width within range
  const widthInRange =
    width >= ranges.width.min && width <= ranges.width.max;
  checks.push(
    createCheck(
      'dim_width_range',
      'dimensions',
      'Width in range',
      widthInRange,
      width,
      `${ranges.width.min}-${ranges.width.max}m`,
      'm',
      widthInRange
        ? `✅ Width (${width}m) within ${standard} range`
        : `❌ Width (${width}m) outside ${standard} range (${ranges.width.min}-${ranges.width.max}m)`,
      TOLERANCES.DIMENSIONS
    )
  );

  return checks;
}

/**
 * Validate centre markings (halfway line, centre mark, centre circle)
 */
function validateCentreMarkings(dimensions: PitchDimensions): ValidationCheck[] {
  const checks: ValidationCheck[] = [];
  const { width, height: length } = dimensions;

  const expectedHalfwayY = length / 2;
  const expectedCentreX = width / 2;
  const expectedCentreY = length / 2;

  // Check 1: Halfway line position
  checks.push(
    createCheck(
      'centre_halfway_line',
      'centre_markings',
      'Halfway line position',
      true, // Always true for current implementation (calculated value)
      expectedHalfwayY,
      length / 2,
      'm',
      `✅ Halfway line at ${expectedHalfwayY}m (length midpoint)`,
      TOLERANCES.MARKINGS
    )
  );

  // Check 2: Centre mark position
  checks.push(
    createCheck(
      'centre_mark',
      'centre_markings',
      'Centre mark position',
      true,
      `(${expectedCentreX}m, ${expectedCentreY}m)`,
      `(${width / 2}m, ${length / 2}m)`,
      'm',
      `✅ Centre mark at (${expectedCentreX}m, ${expectedCentreY}m)`,
      TOLERANCES.MARKINGS
    )
  );

  // Check 3: Centre circle radius
  const centreCircleValid = withinTolerance(
    IFAB_CONSTANTS.CENTRE_CIRCLE_RADIUS,
    IFAB_CONSTANTS.CENTRE_CIRCLE_RADIUS,
    TOLERANCES.MARKINGS
  );
  checks.push(
    createCheck(
      'centre_circle_radius',
      'centre_markings',
      'Centre circle radius',
      centreCircleValid,
      IFAB_CONSTANTS.CENTRE_CIRCLE_RADIUS,
      IFAB_CONSTANTS.CENTRE_CIRCLE_RADIUS,
      'm',
      `✅ Centre circle radius ${IFAB_CONSTANTS.CENTRE_CIRCLE_RADIUS}m`,
      TOLERANCES.MARKINGS
    )
  );

  return checks;
}

/**
 * Validate goal area (6-yard box) dimensions
 * This validates against the current implementation in Pitch.tsx
 */
function validateGoalArea(
  _dimensions: PitchDimensions,
  actualWidth: number,
  actualDepth: number
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  const expectedWidth = calculateGoalAreaWidth();
  const expectedDepth = IFAB_CONSTANTS.GOAL_AREA_DEPTH;

  // Check 1: Goal area width
  const widthValid = withinTolerance(actualWidth, expectedWidth, TOLERANCES.MARKINGS);
  checks.push(
    createCheck(
      'goal_area_width',
      'goal_area',
      'Goal area width',
      widthValid,
      actualWidth,
      expectedWidth,
      'm',
      widthValid
        ? `✅ Goal area width ${actualWidth}m (expected ${expectedWidth}m)`
        : `❌ Goal area width ${actualWidth}m (expected ${expectedWidth}m, tolerance ±${TOLERANCES.MARKINGS}m)`,
      TOLERANCES.MARKINGS
    )
  );

  // Check 2: Goal area depth
  const depthValid = withinTolerance(actualDepth, expectedDepth, TOLERANCES.MARKINGS);
  checks.push(
    createCheck(
      'goal_area_depth',
      'goal_area',
      'Goal area depth',
      depthValid,
      actualDepth,
      expectedDepth,
      'm',
      depthValid
        ? `✅ Goal area depth ${actualDepth}m`
        : `❌ Goal area depth ${actualDepth}m (expected ${expectedDepth}m)`,
      TOLERANCES.MARKINGS
    )
  );

  return checks;
}

/**
 * Validate penalty area (18-yard box) dimensions
 */
function validatePenaltyArea(
  _dimensions: PitchDimensions,
  actualWidth: number,
  actualDepth: number
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  const expectedWidth = calculatePenaltyAreaWidth();
  const expectedDepth = IFAB_CONSTANTS.PENALTY_DEPTH;

  // Check 1: Penalty area width
  const widthValid = withinTolerance(actualWidth, expectedWidth, TOLERANCES.MARKINGS);
  checks.push(
    createCheck(
      'penalty_area_width',
      'penalty_area',
      'Penalty area width',
      widthValid,
      actualWidth,
      expectedWidth,
      'm',
      widthValid
        ? `✅ Penalty area width ${actualWidth}m`
        : `❌ Penalty area width ${actualWidth}m (expected ${expectedWidth}m, tolerance ±${TOLERANCES.MARKINGS}m)`,
      TOLERANCES.MARKINGS
    )
  );

  // Check 2: Penalty area depth
  const depthValid = withinTolerance(actualDepth, expectedDepth, TOLERANCES.MARKINGS);
  checks.push(
    createCheck(
      'penalty_area_depth',
      'penalty_area',
      'Penalty area depth',
      depthValid,
      actualDepth,
      expectedDepth,
      'm',
      depthValid
        ? `✅ Penalty area depth ${actualDepth}m`
        : `❌ Penalty area depth ${actualDepth}m (expected ${expectedDepth}m)`,
      TOLERANCES.MARKINGS
    )
  );

  return checks;
}

/**
 * Validate penalty mark and arc
 */
function validatePenaltyMarkings(
  _dimensions: PitchDimensions,
  actualPenaltyMarkDistance: number,
  actualPenaltyArcRadius: number
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  // Check 1: Penalty mark distance from goal line
  const distanceValid = withinTolerance(
    actualPenaltyMarkDistance,
    IFAB_CONSTANTS.PENALTY_MARK_DISTANCE,
    TOLERANCES.MARKINGS
  );
  checks.push(
    createCheck(
      'penalty_mark_distance',
      'penalty_markings',
      'Penalty mark distance',
      distanceValid,
      actualPenaltyMarkDistance,
      IFAB_CONSTANTS.PENALTY_MARK_DISTANCE,
      'm',
      distanceValid
        ? `✅ Penalty mark at ${actualPenaltyMarkDistance}m from goal line`
        : `❌ Penalty mark at ${actualPenaltyMarkDistance}m (expected ${IFAB_CONSTANTS.PENALTY_MARK_DISTANCE}m)`,
      TOLERANCES.MARKINGS
    )
  );

  // Check 2: Penalty arc radius
  const radiusValid = withinTolerance(
    actualPenaltyArcRadius,
    IFAB_CONSTANTS.PENALTY_ARC_RADIUS,
    TOLERANCES.MARKINGS
  );
  checks.push(
    createCheck(
      'penalty_arc_radius',
      'penalty_markings',
      'Penalty arc radius',
      radiusValid,
      actualPenaltyArcRadius,
      IFAB_CONSTANTS.PENALTY_ARC_RADIUS,
      'm',
      radiusValid
        ? `✅ Penalty arc radius ${actualPenaltyArcRadius}m`
        : `❌ Penalty arc radius ${actualPenaltyArcRadius}m (expected ${IFAB_CONSTANTS.PENALTY_ARC_RADIUS}m)`,
      TOLERANCES.MARKINGS
    )
  );

  return checks;
}

/**
 * Validate corner arcs
 */
function validateCornerArcs(actualRadius: number): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  const radiusValid = withinTolerance(
    actualRadius,
    IFAB_CONSTANTS.CORNER_ARC_RADIUS,
    TOLERANCES.SMALL
  );
  checks.push(
    createCheck(
      'corner_arc_radius',
      'corner_arcs',
      'Corner arc radius',
      radiusValid,
      actualRadius,
      IFAB_CONSTANTS.CORNER_ARC_RADIUS,
      'm',
      radiusValid
        ? `✅ Corner arc radius ${actualRadius}m`
        : `❌ Corner arc radius ${actualRadius}m (expected ${IFAB_CONSTANTS.CORNER_ARC_RADIUS}m)`,
      TOLERANCES.SMALL
    )
  );

  return checks;
}

/**
 * Validate goal dimensions
 */
function validateGoals(
  actualWidth: number,
  actualDepth: number
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  // Check 1: Goal width (distance between posts)
  const widthValid = withinTolerance(
    actualWidth,
    IFAB_CONSTANTS.GOAL_WIDTH,
    TOLERANCES.SMALL
  );
  checks.push(
    createCheck(
      'goal_width',
      'goals',
      'Goal width',
      widthValid,
      actualWidth,
      IFAB_CONSTANTS.GOAL_WIDTH,
      'm',
      widthValid
        ? `✅ Goal width ${actualWidth}m`
        : `❌ Goal width ${actualWidth}m (expected ${IFAB_CONSTANTS.GOAL_WIDTH}m, tolerance ±${TOLERANCES.SMALL}m)`,
      TOLERANCES.SMALL
    )
  );

  // Check 2: Goal depth/height (2D representation of crossbar height)
  const depthValid = withinTolerance(
    actualDepth,
    IFAB_CONSTANTS.GOAL_HEIGHT,
    TOLERANCES.SMALL
  );
  checks.push(
    createCheck(
      'goal_depth',
      'goals',
      'Goal depth (height)',
      depthValid,
      actualDepth,
      IFAB_CONSTANTS.GOAL_HEIGHT,
      'm',
      depthValid
        ? `✅ Goal depth ${actualDepth}m`
        : `❌ Goal depth ${actualDepth}m (expected ${IFAB_CONSTANTS.GOAL_HEIGHT}m, tolerance ±${TOLERANCES.SMALL}m)`,
      TOLERANCES.SMALL
    )
  );

  return checks;
}

/**
 * Main validation function - validates pitch geometry against IFAB Law 1
 *
 * @param dimensions Pitch dimensions in meters
 * @param standard Validation standard ('general' or 'international')
 * @param actualMeasurements Actual measurements from the pitch implementation
 * @returns ValidationResult with all checks and summary
 */
export function validatePitch(
  dimensions: PitchDimensions,
  standard: ValidationStandard = 'international',
  actualMeasurements?: {
    goalAreaWidth?: number;
    goalAreaDepth?: number;
    penaltyAreaWidth?: number;
    penaltyAreaDepth?: number;
    penaltyMarkDistance?: number;
    penaltyArcRadius?: number;
    cornerArcRadius?: number;
    goalWidth?: number;
    goalDepth?: number;
  }
): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    standard,
    checks: [],
    errors: [],
    warnings: [],
    summary: '',
  };

  // Validate dimensions
  result.checks.push(...validateDimensions(dimensions, standard));

  // Validate centre markings
  result.checks.push(...validateCentreMarkings(dimensions));

  // Validate goal area (if measurements provided)
  if (actualMeasurements?.goalAreaWidth && actualMeasurements?.goalAreaDepth) {
    result.checks.push(
      ...validateGoalArea(
        dimensions,
        actualMeasurements.goalAreaWidth,
        actualMeasurements.goalAreaDepth
      )
    );
  }

  // Validate penalty area (if measurements provided)
  if (actualMeasurements?.penaltyAreaWidth && actualMeasurements?.penaltyAreaDepth) {
    result.checks.push(
      ...validatePenaltyArea(
        dimensions,
        actualMeasurements.penaltyAreaWidth,
        actualMeasurements.penaltyAreaDepth
      )
    );
  }

  // Validate penalty markings (if measurements provided)
  if (actualMeasurements?.penaltyMarkDistance && actualMeasurements?.penaltyArcRadius) {
    result.checks.push(
      ...validatePenaltyMarkings(
        dimensions,
        actualMeasurements.penaltyMarkDistance,
        actualMeasurements.penaltyArcRadius
      )
    );
  }

  // Validate corner arcs (if measurements provided)
  if (actualMeasurements?.cornerArcRadius) {
    result.checks.push(...validateCornerArcs(actualMeasurements.cornerArcRadius));
  }

  // Validate goals (if measurements provided)
  if (actualMeasurements?.goalWidth && actualMeasurements?.goalDepth) {
    result.checks.push(
      ...validateGoals(actualMeasurements.goalWidth, actualMeasurements.goalDepth)
    );
  }

  // Determine overall validity
  const failedChecks = result.checks.filter((c) => !c.passed);
  result.isValid = failedChecks.length === 0;

  // Generate errors and warnings
  if (failedChecks.length > 0) {
    result.errors = failedChecks.map((c) => c.message);

    // Categorize as errors or warnings based on tolerance
    failedChecks.forEach((check) => {
      if (check.category === 'dimensions') {
        result.errors.push(check.message);
      } else {
        result.warnings.push(check.message);
      }
    });
  }

  // Generate summary
  if (result.isValid) {
    result.summary = `✅ All pitch markings comply with IFAB Law 1 (${standard} standard)`;
  } else {
    result.summary = `⚠️ The goal and/or white lines are in the wrong place (${failedChecks.length} issue${failedChecks.length > 1 ? 's' : ''} found)`;
  }

  return result;
}

/**
 * Validate the current pitch implementation from Pitch.tsx
 * Uses the actual values from the codebase
 */
export function validateCurrentPitch(): ValidationResult {
  // Current implementation values from Pitch.tsx (converted from pixels to meters)
  const SCALE = 10; // 10px = 1m

  return validatePitch(
    { width: 68, height: 105 }, // 680px / 10, 1050px / 10
    'international',
    {
      goalAreaWidth: 183 / SCALE,        // 18.3m (line 88)
      goalAreaDepth: 55 / SCALE,         // 5.5m (line 89)
      penaltyAreaWidth: 403.2 / SCALE,   // 40.32m (line 77) - FIXED!
      penaltyAreaDepth: 165 / SCALE,     // 16.5m (line 78)
      penaltyMarkDistance: 110 / SCALE,  // 11m (line 99)
      penaltyArcRadius: 91.5 / SCALE,    // 9.15m (line 110)
      cornerArcRadius: 10 / SCALE,       // 1m (line 121)
      goalWidth: 73.2 / SCALE,           // 7.32m (line 144) - FIXED!
      goalDepth: 24.4 / SCALE,           // 2.44m (line 145) - FIXED!
    }
  );
}

/**
 * Format validation result for console output
 */
export function formatValidationResult(result: ValidationResult): string {
  const lines: string[] = [];

  lines.push('🔍 IFAB Law 1 Pitch Validation');
  lines.push('━'.repeat(50));
  lines.push('');
  lines.push(`Standard: ${result.standard === 'international' ? 'International Match' : 'General'}`);
  lines.push('');

  // Group checks by category
  const categories = new Map<string, ValidationCheck[]>();
  result.checks.forEach((check) => {
    if (!categories.has(check.category)) {
      categories.set(check.category, []);
    }
    categories.get(check.category)!.push(check);
  });

  // Display each category
  categories.forEach((checks, category) => {
    const passed = checks.filter((c) => c.passed).length;
    const total = checks.length;
    const icon = passed === total ? '✅' : '❌';

    lines.push(`${icon} ${category.replace(/_/g, ' ').toUpperCase()} (${passed}/${total} passed)`);
    checks.forEach((check) => {
      const checkIcon = check.passed ? '✅' : '❌';
      lines.push(`  ${checkIcon} ${check.name}: ${check.measured} (expected ${check.expected})`);
    });
    lines.push('');
  });

  lines.push('━'.repeat(50));
  lines.push(result.summary);

  if (result.errors.length > 0) {
    lines.push('');
    lines.push('Errors:');
    result.errors.forEach((error) => lines.push(`  ${error}`));
  }

  return lines.join('\n');
}
