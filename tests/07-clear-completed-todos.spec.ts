import { test, expect } from '@playwright/test';

test.describe('Clear Completed Todos', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the TodoMVC demo page
    await page.goto('https://demo.playwright.dev/todomvc');
  });

  test('should show "Clear completed" button when todos are completed', async ({ page }) => {
    // Add a mix of todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Buy groceries');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Walk the dog');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Read a book');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Initially, "Clear completed" button should not be visible
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();

    // Complete the first todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Verify "Clear completed" button appears
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();
  });

  test('should clear only completed todos while preserving active ones', async ({ page }) => {
    // Add multiple todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Buy groceries');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Walk the dog');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Read a book');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Write tests');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Complete some todos (first and third)
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(2).click();

    // Verify initial state: 2 active, 2 completed
    await expect(page.locator('.todo-count strong')).toHaveText('2');
    await expect(page.locator('.todo-list li')).toHaveCount(4);

    // Click "Clear completed" button
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify only completed todos are removed
    await expect(page.locator('.todo-list li')).toHaveCount(2);

    // Verify remaining todos are the active ones
    await expect(page.locator('.todo-list li').filter({ hasText: 'Walk the dog' })).toBeVisible();
    await expect(page.locator('.todo-list li').filter({ hasText: 'Write tests' })).toBeVisible();

    // Verify completed todos are gone
    await expect(page.locator('.todo-list li').filter({ hasText: 'Buy groceries' })).not.toBeVisible();
    await expect(page.locator('.todo-list li').filter({ hasText: 'Read a book' })).not.toBeVisible();
  });

  test('should update item counter correctly after clearing completed todos', async ({ page }) => {
    // Add multiple todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 1');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 2');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 3');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Initial state: 3 items
    await expect(page.locator('.todo-count strong')).toHaveText('3');

    // Complete 2 todos
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Verify counter shows 1 active item
    await expect(page.locator('.todo-count strong')).toHaveText('1');

    // Clear completed todos
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify counter still shows 1 active item
    await expect(page.locator('.todo-count strong')).toHaveText('1');
    await expect(page.locator('.todo-count')).toHaveText('1 item left');
  });

  test('should hide "Clear completed" button after clearing all completed todos', async ({ page }) => {
    // Add todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 1');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 2');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Complete one todo
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Verify button is visible
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Clear completed todos
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify button disappears
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
  });

  test('should return to empty state when clearing all todos', async ({ page }) => {
    // Add several todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 1');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 2');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 3');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Mark all as completed using the bulk toggle
    await page.getByRole('checkbox', { name: '❯Mark all as complete' }).click();

    // Verify all todos are completed
    await expect(page.locator('.todo-count strong')).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Clear all completed todos
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify application returns to empty state
    await expect(page.locator('.todo-list')).not.toBeVisible();
    await expect(page.locator('.todo-count')).not.toBeVisible();
    await expect(page.locator('.filters')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
    await expect(page.getByRole('checkbox', { name: '❯Mark all as complete' })).not.toBeVisible();

    // Only the input field should remain
    await expect(page.getByRole('textbox', { name: 'What needs to be done?' })).toBeVisible();
  });

  test('should work correctly with filters', async ({ page }) => {
    // Add and complete some todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Active task');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Completed task');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Complete the second task
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Navigate to "Completed" filter
    await page.getByRole('link', { name: 'Completed' }).click();

    // Verify we see the completed todo
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-list li').filter({ hasText: 'Completed task' })).toBeVisible();

    // Clear completed from the filtered view
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify completed todos are cleared even in filtered view
    await expect(page.locator('.todo-list li')).toHaveCount(0);

    // Navigate back to "All" to verify active task remains
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-list li').filter({ hasText: 'Active task' })).toBeVisible();
  });

  test('should handle rapid completion and clearing operations', async ({ page }) => {
    // Add multiple todos
    const todoTexts = ['Task 1', 'Task 2', 'Task 3', 'Task 4'];

    for (const todoText of todoTexts) {
      await page.getByRole('textbox', { name: 'What needs to be done?' }).fill(todoText);
      await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
    }

    // Complete first two todos
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Clear completed
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify state
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.locator('.todo-count strong')).toHaveText('2');

    // Complete remaining todos
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click();
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click();

    // Clear all completed
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify empty state
    await expect(page.locator('.todo-list')).not.toBeVisible();
    await expect(page.locator('.todo-count')).not.toBeVisible();
  });

  test('should maintain correct pluralization in counter after clearing', async ({ page }) => {
    // Add two todos
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 1');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Task 2');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    // Verify plural form
    await expect(page.locator('.todo-count')).toHaveText('2 items left');

    // Complete one task
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().click();

    // Verify singular form
    await expect(page.locator('.todo-count')).toHaveText('1 item left');

    // Clear completed task
    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify singular form is maintained
    await expect(page.locator('.todo-count')).toHaveText('1 item left');
  });
});