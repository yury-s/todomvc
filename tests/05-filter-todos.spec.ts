import { test, expect } from '@playwright/test';

test.describe('Filter Todos by Status', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc');
  });

  test('should filter todos by All, Active, and Completed status', async ({ page }) => {
    // Create a mix of completed and active todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Buy groceries');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Walk the dog');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Read a book');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Clean the house');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Mark some todos as completed
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Verify mixed state exists
    await expect(page.locator('.todo-list li')).toHaveCount(4);
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Test "All" filter - should show all todos and URL should be "#/"
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/');
    await expect(page.locator('.todo-list li')).toHaveCount(4);
    await expect(page.getByRole('link', { name: 'All' })).toHaveClass(/selected/);

    // Test "Active" filter - should show only uncompleted todos and URL should be "#/active"
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/active');
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Active' })).toHaveClass(/selected/);
    // Verify only uncompleted todos are shown
    await expect(page.locator('.todo-list li input[type="checkbox"]:checked')).toHaveCount(0);

    // Test "Completed" filter - should show only completed todos and URL should be "#/completed"
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/completed');
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Completed' })).toHaveClass(/selected/);
    // Verify only completed todos are shown
    await expect(page.locator('.todo-list li input[type="checkbox"]:checked')).toHaveCount(2);

    // Test item counter always shows active todos count regardless of filter
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');

    // Switch back to Active filter and verify count is still correct
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');

    // Switch to All filter and verify count is still correct
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');
  });

  test('should allow adding todos while on different filters', async ({ page }) => {
    // Create initial todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Initial todo');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Mark it as completed to have a completed todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).click();

    // Go to "Completed" filter
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/completed');

    // Add a new todo while on "Completed" filter
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('New todo on completed filter');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Verify the new todo was added (URL might change back to All)
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('1 item left');

    // Go to Active filter to verify the new todo appears there
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/active');
    await expect(page.getByText('New todo on completed filter')).toBeVisible();

    // Add another todo while on "Active" filter
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Another active todo');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Verify the count updated
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');
    await expect(page.locator('.todo-list li')).toHaveCount(2);
  });

  test('should maintain correct item counter across all filters', async ({ page }) => {
    // Create multiple todos
    const todoTexts = ['Todo 1', 'Todo 2', 'Todo 3', 'Todo 4', 'Todo 5'];

    for (const todoText of todoTexts) {
      await page.getByRole('textbox', { name: 'What needs to be done?' }).fill(todoText);
      await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
    }

    // Initially all should be active
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('5 items left');

    // Mark 2 todos as completed
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Verify count shows 3 active items
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('3 items left');

    // Test counter on All filter
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('3 items left');

    // Test counter on Active filter
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('3 items left');

    // Test counter on Completed filter
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('3 items left');

    // Mark one more todo as completed from Completed filter by going to All first
    await page.getByRole('link', { name: 'All' }).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(2).click();

    // Verify count updated to 2 active items on all filters
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');

    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');

    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');
  });

  test('should handle URL routing correctly for filter states', async ({ page }) => {
    // Add some todos and mark some as completed
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Test todo 1');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Test todo 2');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Test direct URL navigation to filters
    await page.goto('https://demo.playwright.dev/todomvc/#/active');
    await expect(page.getByRole('link', { name: 'Active' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    await page.goto('https://demo.playwright.dev/todomvc/#/completed');
    await expect(page.getByRole('link', { name: 'Completed' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page.getByRole('link', { name: 'All' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);

    // Test browser navigation
    await page.getByRole('link', { name: 'Active' }).click();
    await page.getByRole('link', { name: 'Completed' }).click();

    // Go back and verify we're on Active filter
    await page.goBack();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/active');
    await expect(page.getByRole('link', { name: 'Active' })).toHaveClass(/selected/);

    // Go forward and verify we're on Completed filter
    await page.goForward();
    await expect(page).toHaveURL('https://demo.playwright.dev/todomvc/#/completed');
    await expect(page.getByRole('link', { name: 'Completed' })).toHaveClass(/selected/);
  });
});