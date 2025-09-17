import { test, expect } from '@playwright/test';

test.describe('Browser Navigation and URL Routing', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the TodoMVC application
    await page.goto('https://demo.playwright.dev/todomvc');

    // Clear any existing todos to ensure a clean state
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();

    // Wait for the application to load
    await expect(page.getByRole('textbox', { name: 'What needs to be done?' })).toBeVisible();
  });

  test('should handle URL changes for different filters and browser navigation', async ({ page }) => {
    // Setup: Create a mix of completed and active todos
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    await inputField.fill('Active task 1');
    await inputField.press('Enter');

    await inputField.fill('Task to complete');
    await inputField.press('Enter');

    await inputField.fill('Active task 2');
    await inputField.press('Enter');

    // Mark one task as completed to create mixed state
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Verify initial state: 2 active todos, 1 completed
    await expect(page.getByText('2 items left')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Test 1: Verify URL changes for different filters

    // Start on "All" filter - should show all todos and URL should be "#/"
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page).toHaveURL(/.*#\/$/);
    await expect(page.locator('.todo-list li')).toHaveCount(3);
    await expect(page.getByRole('link', { name: 'All' })).toHaveClass(/selected/);

    // Navigate to "Active" filter - should show only active todos and URL should be "#/active"
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/.*#\/active$/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Active' })).toHaveClass(/selected/);
    // Verify only uncompleted todos are shown
    await expect(page.locator('.todo-list li input[type="checkbox"]:checked')).toHaveCount(0);

    // Navigate to "Completed" filter - should show only completed todos and URL should be "#/completed"
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/.*#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Completed' })).toHaveClass(/selected/);
    // Verify only completed todos are shown
    await expect(page.locator('.todo-list li input[type="checkbox"]:checked')).toHaveCount(1);

    // Test 2: Browser back/forward button functionality

    // Use browser back button - should go back to "Active" filter
    await page.goBack();
    await expect(page).toHaveURL(/.*#\/active$/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    // Verify only uncompleted todos are shown
    await expect(page.locator('.todo-list li input[type="checkbox"]:checked')).toHaveCount(0);

    // Use browser forward button - should go forward to "Completed" filter
    await page.goForward();
    await expect(page).toHaveURL(/.*#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    // Verify only completed todos are shown
    await expect(page.locator('.todo-list li input[type="checkbox"]:checked')).toHaveCount(1);

    // Test 3: Item counter always shows active todos count regardless of filter
    await expect(page.getByText('2 items left')).toBeVisible();

    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.getByText('2 items left')).toBeVisible();

    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.getByText('2 items left')).toBeVisible();
  });

  test('should handle direct URL navigation and deep linking', async ({ page }) => {
    // Setup: Create todos with mixed completion states
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    await inputField.fill('Direct nav test active');
    await inputField.press('Enter');

    await inputField.fill('Direct nav test completed');
    await inputField.press('Enter');

    // Mark second todo as completed
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Test direct URL navigation to different filters

    // Direct navigation to "#/active"
    await page.goto('https://demo.playwright.dev/todomvc/#/active');
    await expect(page.getByRole('link', { name: 'Active' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Direct nav test active')).toBeVisible();
    await expect(page.getByText('Direct nav test completed')).not.toBeVisible();

    // Direct navigation to "#/completed"
    await page.goto('https://demo.playwright.dev/todomvc/#/completed');
    await expect(page.getByRole('link', { name: 'Completed' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Direct nav test completed')).toBeVisible();
    await expect(page.getByText('Direct nav test active')).not.toBeVisible();

    // Direct navigation to "#/" (All)
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page.getByRole('link', { name: 'All' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.getByText('Direct nav test active')).toBeVisible();
    await expect(page.getByText('Direct nav test completed')).toBeVisible();
  });

  test('should preserve filter state after page refresh', async ({ page }) => {
    // Setup: Create todos with mixed completion states
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    await inputField.fill('Refresh test active');
    await inputField.press('Enter');

    await inputField.fill('Refresh test completed');
    await inputField.press('Enter');

    // Mark second todo as completed
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Navigate to "Active" filter
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/.*#\/active$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    // Refresh the page
    await page.reload();

    // Verify filter state persists after page reload
    await expect(page).toHaveURL(/.*#\/active$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Refresh test active')).toBeVisible();
    await expect(page.getByText('Refresh test completed')).not.toBeVisible();
    await expect(page.getByText('1 item left')).toBeVisible();

    // Test refresh on "Completed" filter
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/.*#\/completed$/);
    await page.reload();

    await expect(page).toHaveURL(/.*#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Refresh test completed')).toBeVisible();
    await expect(page.getByText('Refresh test active')).not.toBeVisible();
    // Item counter should still show count of active items
    await expect(page.getByText('1 item left')).toBeVisible();
  });

  test('should handle invalid filter URLs by defaulting to appropriate view', async ({ page }) => {
    // Setup: Create todos with mixed completion states
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    await inputField.fill('Invalid filter test active');
    await inputField.press('Enter');

    await inputField.fill('Invalid filter test completed');
    await inputField.press('Enter');

    // Mark second todo as completed
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Test navigation to invalid filter URL
    await page.goto('https://demo.playwright.dev/todomvc/#/invalid-filter');

    // Verify the URL remains as invalid but the application handles it gracefully
    await expect(page).toHaveURL(/.*#\/invalid-filter$/);

    // The application should show some content (behavior may vary - could default to "All" view)
    // Since this is an edge case, we just verify the app doesn't crash
    await expect(page.getByRole('textbox', { name: 'What needs to be done?' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'All' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Active' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Completed' })).toBeVisible();

    // Test navigation to another invalid filter
    await page.goto('https://demo.playwright.dev/todomvc/#/nonexistent');

    // Verify the app still functions
    await expect(page.getByRole('textbox', { name: 'What needs to be done?' })).toBeVisible();

    // User can still navigate to valid filters from invalid state
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page).toHaveURL(/.*#\/$/);
    await expect(page.getByRole('link', { name: 'All' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);
  });

  test('should maintain URL state when adding todos on different filters', async ({ page }) => {
    // Setup: Create an initial todo
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    await inputField.fill('Initial todo');
    await inputField.press('Enter');

    // Mark it as completed to test different filter states
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).click();

    // Navigate to "Completed" filter
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/.*#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    // Add a new todo while on "Completed" filter
    await inputField.fill('Added on completed filter');
    await inputField.press('Enter');

    // Verify the new todo was added and item counter updated
    await expect(page.getByText('1 item left')).toBeVisible();

    // Navigate to "Active" filter to verify the new todo appears there
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/.*#\/active$/);
    await expect(page.getByText('Added on completed filter')).toBeVisible();
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    // Add another todo while on "Active" filter
    await inputField.fill('Added on active filter');
    await inputField.press('Enter');

    // Verify both active todos are visible
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.getByText('2 items left')).toBeVisible();

    // Navigate to "All" filter and verify all todos are present
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page).toHaveURL(/.*#\/$/);
    await expect(page.locator('.todo-list li')).toHaveCount(3);
    await expect(page.getByText('Initial todo')).toBeVisible();
    await expect(page.getByText('Added on completed filter')).toBeVisible();
    await expect(page.getByText('Added on active filter')).toBeVisible();
  });

  test('should handle URL routing with empty todo list', async ({ page }) => {
    // Test URL routing when there are no todos

    // Navigate to different filters with empty state
    await page.goto('https://demo.playwright.dev/todomvc/#/active');
    await expect(page).toHaveURL(/.*#\/active$/);
    // With no todos, the todo list shouldn't be visible
    await expect(page.locator('.todo-list')).not.toBeVisible();
    await expect(page.locator('[data-testid="todo-count"]')).not.toBeVisible();

    await page.goto('https://demo.playwright.dev/todomvc/#/completed');
    await expect(page).toHaveURL(/.*#\/completed$/);
    await expect(page.locator('.todo-list')).not.toBeVisible();

    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page).toHaveURL(/.*#\/$/);
    await expect(page.locator('.todo-list')).not.toBeVisible();

    // Add a todo and verify the routing works properly
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });
    await inputField.fill('First todo after empty');
    await inputField.press('Enter');

    // Should show on All and Active filters, but not on Completed
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(0);
  });
});