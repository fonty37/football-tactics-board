import { test, expect } from '@playwright/test';

test.describe('Team Attacking Direction', () => {
  test('should show attacking direction controls for both teams', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Look for "Attacking Direction" label
    const directionLabels = page.locator('label:has-text("Attacking Direction")');
    const labelCount = await directionLabels.count();

    expect(labelCount).toBe(2); // One for each team
    console.log(`Found ${labelCount} attacking direction controls`);
  });

  test('should have default attacking directions set correctly', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);

    // Get all attacking direction select elements
    const directionSelects = page.locator('select[aria-label*="attacking direction"]');
    const selectCount = await directionSelects.count();

    expect(selectCount).toBe(2);

    // Check default values (Home: right-to-left, Away: left-to-right)
    const homeDirection = await directionSelects.nth(0).inputValue();
    const awayDirection = await directionSelects.nth(1).inputValue();

    console.log(`Home team direction: ${homeDirection}`);
    console.log(`Away team direction: ${awayDirection}`);

    expect(homeDirection).toBe('right-to-left');
    expect(awayDirection).toBe('left-to-right');
  });

  test('should change attacking direction when dropdown is changed', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);

    // Get the first team's attacking direction selector
    const homeDirectionSelect = page.locator('select[aria-label*="Home"][aria-label*="attacking direction"]');

    // Get initial value
    const initialDirection = await homeDirectionSelect.inputValue();
    console.log(`Initial Home direction: ${initialDirection}`);

    // Change direction
    const newDirection = initialDirection === 'left-to-right' ? 'right-to-left' : 'left-to-right';
    await homeDirectionSelect.selectOption(newDirection);

    // Wait for state update
    await page.waitForTimeout(500);

    // Verify change
    const updatedDirection = await homeDirectionSelect.inputValue();
    console.log(`Updated Home direction: ${updatedDirection}`);

    expect(updatedDirection).toBe(newDirection);
  });

  test('should flip player positions when attacking direction changes', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Get player positions before change
    const getPlayerPositions = async () => {
      return await page.evaluate(() => {
        // Access board state from localStorage
        const boardData = localStorage.getItem('football-tactics-board');
        if (boardData) {
          const board = JSON.parse(boardData);
          return {
            homeTeam: board.teams[0].players.map((p: any) => ({ x: p.x, y: p.y, number: p.number })),
            awayTeam: board.teams[1].players.map((p: any) => ({ x: p.x, y: p.y, number: p.number }))
          };
        }
        return null;
      });
    };

    const initialPositions = await getPlayerPositions();
    console.log('Initial positions:', JSON.stringify(initialPositions, null, 2));

    // Change home team attacking direction
    const homeDirectionSelect = page.locator('select[aria-label*="Home"][aria-label*="attacking direction"]');
    const initialDirection = await homeDirectionSelect.inputValue();
    const newDirection = initialDirection === 'left-to-right' ? 'right-to-left' : 'left-to-right';

    await homeDirectionSelect.selectOption(newDirection);
    await page.waitForTimeout(1000); // Wait for autosave

    const updatedPositions = await getPlayerPositions();
    console.log('Updated positions:', JSON.stringify(updatedPositions, null, 2));

    // Verify positions changed (x coordinates should be flipped: x becomes 1-x)
    if (initialPositions && updatedPositions) {
      const firstPlayerInitialX = initialPositions.homeTeam[0].x;
      const firstPlayerUpdatedX = updatedPositions.homeTeam[0].x;

      console.log(`First player X before: ${firstPlayerInitialX}, after: ${firstPlayerUpdatedX}`);

      // Positions should be mirrored (allowing for floating point precision)
      const expectedX = 1 - firstPlayerInitialX;
      expect(Math.abs(firstPlayerUpdatedX - expectedX)).toBeLessThan(0.001);
    }
  });


  test('should show both direction options in dropdown', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    const homeDirectionSelect = page.locator('select[aria-label*="Home"][aria-label*="attacking direction"]');

    // Get all options
    const options = homeDirectionSelect.locator('option');
    const optionCount = await options.count();

    expect(optionCount).toBe(2);

    // Check option values
    const option1Value = await options.nth(0).getAttribute('value');
    const option2Value = await options.nth(1).getAttribute('value');

    const values = [option1Value, option2Value].sort();
    expect(values).toEqual(['left-to-right', 'right-to-left']);

    // Check option text
    const option1Text = await options.nth(0).textContent();
    const option2Text = await options.nth(1).textContent();

    console.log(`Option 1: ${option1Text} (${option1Value})`);
    console.log(`Option 2: ${option2Text} (${option2Value})`);

    expect([option1Text, option2Text]).toContain('Attack Left → Right');
    expect([option1Text, option2Text]).toContain('Attack Right → Left');
  });

  test('should take screenshot showing attacking direction controls', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Highlight the SidePanel area
    const sidePanel = page.locator('div.w-80');
    await expect(sidePanel).toBeVisible();

    // Take screenshot of the side panel with controls
    await sidePanel.screenshot({ path: 'test-results/attacking-direction-controls.png' });

    console.log('Screenshot saved showing attacking direction controls');
  });
});
