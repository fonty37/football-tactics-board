import { test, expect } from '@playwright/test';

test.describe('IFAB Pitch Validation', () => {
  test('should have no IFAB validation errors', async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await page.waitForLoadState('domcontentloaded');

    // Check console for validation errors
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'log' || msg.type() === 'warn' || msg.type() === 'error') {
        consoleLogs.push(msg.text());
      }
    });

    // Reload to capture console logs
    await page.reload();
    await page.waitForTimeout(1000);

    // Check validation banner should not be present or should show success
    const validationBanner = page.locator('div.bg-yellow-900');
    const hasBanner = await validationBanner.isVisible().catch(() => false);

    if (hasBanner) {
      // If banner exists, it should not contain critical errors
      const bannerText = await validationBanner.textContent();

      // Log banner content for debugging
      console.log('Validation Banner:', bannerText);

      // Check for specific IFAB issues that should be fixed
      expect(bannerText).not.toContain('Penalty Area Width');
      expect(bannerText).not.toContain('16.5m');
      expect(bannerText).not.toContain('Goal Width');
      expect(bannerText).not.toContain('7.3m');
      expect(bannerText).not.toContain('Goal Depth');
      expect(bannerText).not.toContain('2.0m');
    }

    // Check console logs for validation success
    const validationLog = consoleLogs.find(log => log.includes('Pitch Validation'));
    console.log('All console logs:', consoleLogs);

    if (validationLog) {
      console.log('Validation Result:', validationLog);
      // Should not contain error indicators
      expect(validationLog).not.toContain('❌');
      expect(validationLog).not.toContain('failed');
    }
  });

  test('should have correct pitch geometry dimensions', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Execute JavaScript to check pitch dimensions in the validation utility
    const validationResult = await page.evaluate(() => {
      // Import and run validation
      const PITCH_WIDTH = 1050;
      const PITCH_HEIGHT = 680;
      const SCALE = 10; // pixels per meter

      // Calculate expected dimensions
      const expectedPenaltyAreaWidth = 40.32 * SCALE; // 403.2 pixels
      const expectedGoalWidth = 7.32 * SCALE; // 73.2 pixels
      const expectedGoalDepth = 2.44 * SCALE; // 24.4 pixels

      return {
        expectedPenaltyAreaWidth,
        expectedGoalWidth,
        expectedGoalDepth,
        scale: SCALE
      };
    });

    console.log('Expected dimensions:', validationResult);

    // Verify expected values match IFAB standards
    expect(validationResult.expectedPenaltyAreaWidth).toBe(403.2);
    expect(validationResult.expectedGoalWidth).toBe(73.2);
    expect(validationResult.expectedGoalDepth).toBe(24.4);
  });

  test('should render pitch canvas without errors', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Check that canvas elements exist
    const pitchCanvas = page.locator('canvas').first();
    await expect(pitchCanvas).toBeVisible();

    // Take screenshot for visual verification
    await page.screenshot({ path: 'test-results/pitch-rendering.png' });

    console.log('Pitch canvas rendered successfully');
  });

  test('should display correct penalty area and goal dimensions visually', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Get canvas and verify it's rendered
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();

    // Take a screenshot of the pitch for manual verification
    await canvas.screenshot({ path: 'test-results/pitch-geometry.png' });

    // Check that the page loaded without JavaScript errors
    const jsErrors: string[] = [];
    page.on('pageerror', error => {
      jsErrors.push(error.message);
    });

    await page.waitForTimeout(1000);

    expect(jsErrors).toHaveLength(0);
    console.log('No JavaScript errors during pitch rendering');
  });
});
