import { test, expect } from '@playwright/test';

test.describe('Complete and Uncomplete Todo Items', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the TodoMVC demo page
    await page.goto('https://demo.playwright.dev/todomvc');

    // Add some prerequisite todo items for testing
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Buy groceries');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Walk the dog');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Read a book');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
  });

  test('should complete todo item when checkbox is clicked', async ({ page }) => {
    // Initial state: verify all todos are active
    await expect(page.locator('.todo-count strong')).toHaveText('3');
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();

    // Click the checkbox to complete the first todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Verify the todo is marked as completed
    await expect(page.getByRole('checkbox', { name: 'Toggle Todo' }).first()).toBeChecked();

    // Verify the item counter decreases
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    // Verify "Clear completed" button appears
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();
  });

  test('should uncomplete todo item when checked checkbox is clicked again', async ({ page }) => {
    // First complete a todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();
    await expect(page.getByRole('checkbox', { name: 'Toggle Todo' }).first()).toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    // Click the same checkbox again to uncomplete
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Verify the todo is unmarked (checkbox unchecked)
    await expect(page.getByRole('checkbox', { name: 'Toggle Todo' }).first()).not.toBeChecked();

    // Verify the item counter increases
    await expect(page.locator('.todo-count strong')).toHaveText('3');

    // Verify "Clear completed" button disappears (since no todos are completed)
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
  });

  test('should show visual feedback for completed todos', async ({ page }) => {
    // Complete the first todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Navigate to "All" view to see both completed and active todos
    await page.getByRole('link', { name: 'All' }).click();

    // Verify checkbox is checked for completed todo
    await expect(page.getByRole('checkbox', { name: 'Toggle Todo' }).first()).toBeChecked();

    // Navigate to "Completed" view
    await page.getByRole('link', { name: 'Completed' }).click();

    // Verify URL changes to completed filter
    await expect(page).toHaveURL(/#\/completed$/);

    // Navigate back to "Active" view
    await page.getByRole('link', { name: 'Active' }).click();

    // Verify URL changes to active filter
    await expect(page).toHaveURL(/#\/active$/);

    // Verify only active todos are shown (2 remaining)
    await expect(page.locator('.todo-list li')).toHaveCount(2);
  });

  test('should handle multiple completed todos correctly', async ({ page }) => {
    // Complete multiple todos
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Verify counter reflects only active todos
    await expect(page.locator('.todo-count strong')).toHaveText('1');

    // Verify "Clear completed" button is visible
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Navigate to "Completed" filter
    await page.getByRole('link', { name: 'Completed' }).click();

    // Verify completed todos are shown in completed view
    await expect(page.locator('.todo-list li')).toHaveCount(2);

    // Navigate to "Active" filter
    await page.getByRole('link', { name: 'Active' }).click();

    // Verify only active todos are shown
    await expect(page.locator('.todo-list li')).toHaveCount(1);
  });

  test('should maintain correct counter across complete/uncomplete operations', async ({ page }) => {
    // Initial state
    await expect(page.locator('.todo-count strong')).toHaveText('3');

    // Complete first todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    // Complete second todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();
    await expect(page.locator('.todo-count strong')).toHaveText('1');

    // Uncomplete first todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    // Complete third todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(2).click();
    await expect(page.locator('.todo-count strong')).toHaveText('1');

    // Uncomplete all completed todos
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(2).click();

    // Verify all todos are active again
    await expect(page.locator('.todo-count strong')).toHaveText('3');
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
  });

  test('should toggle between filters correctly with completed todos', async ({ page }) => {
    // Complete one todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Test "All" filter shows all todos
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('.todo-list li')).toHaveCount(3);

    // Test "Active" filter shows only uncompleted todos
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/#\/active$/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);

    // Test "Completed" filter shows only completed todos
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);

    // Verify counter always shows active count regardless of filter
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page.locator('.todo-count strong')).toHaveText('2');
  });
});