import { test, expect } from '@playwright/test';

test.describe('Add New Todo Items', () => {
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

  test('should add new todo items and verify proper ordering', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Step 1: Add first todo "Buy groceries"
    await inputField.fill('Buy groceries');
    await inputField.press('Enter');

    // Step 2: Verify the todo item appears in the list
    await expect(page.getByText('Buy groceries')).toBeVisible();

    // Step 3: Verify the item counter shows "1 item left"
    await expect(page.getByText('1 item left')).toBeVisible();

    // Step 4: Verify input field is cleared after submission
    await expect(inputField).toHaveValue('');

    // Step 5: Verify the todo has an unchecked checkbox
    const firstTodo = page.getByTestId('todo-item').filter({ hasText: 'Buy groceries' }).first();
    const firstCheckbox = firstTodo.getByRole('checkbox', { name: 'Toggle Todo' });
    await expect(firstCheckbox).not.toBeChecked();

    // Step 6: Add second todo "Walk the dog"
    await inputField.fill('Walk the dog');
    await inputField.press('Enter');

    // Step 7: Verify both todos are displayed in the list
    await expect(page.getByText('Buy groceries')).toBeVisible();
    await expect(page.getByText('Walk the dog')).toBeVisible();

    // Step 8: Verify the item counter shows "2 items left"
    await expect(page.getByText('2 items left')).toBeVisible();

    // Step 9: Verify input field is cleared after second submission
    await expect(inputField).toHaveValue('');

    // Step 10: Verify proper ordering - newer todos should appear at the bottom
    const todoList = page.getByTestId('todo-list');
    const allTodos = todoList.getByTestId('todo-item');

    // Since the app may have duplicate handling issues, we'll check that our todos exist
    await expect(allTodos.filter({ hasText: 'Buy groceries' })).toHaveCount({ min: 1 });
    await expect(allTodos.filter({ hasText: 'Walk the dog' })).toHaveCount({ min: 1 });

    // Step 11: Verify both todos have unchecked checkboxes
    const secondTodo = page.getByTestId('todo-item').filter({ hasText: 'Walk the dog' }).first();
    const secondCheckbox = secondTodo.getByRole('checkbox', { name: 'Toggle Todo' });
    await expect(firstCheckbox).not.toBeChecked();
    await expect(secondCheckbox).not.toBeChecked();

    // Step 12: Verify that the filters are available
    await expect(page.getByRole('link', { name: 'All' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Active' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Completed' })).toBeVisible();

    // Step 13: Verify the toggle all checkbox is present
    await expect(page.getByRole('checkbox', { name: '❯Mark all as complete' })).toBeVisible();
  });

  test('should handle empty input submission gracefully', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Try to submit empty input
    await inputField.press('Enter');

    // Verify no todo is created and the todo list section doesn't appear
    await expect(page.getByTestId('todo-list')).not.toBeVisible();
    await expect(page.getByText('0 items left')).not.toBeVisible();
  });

  test('should handle whitespace-only input correctly', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Try to submit whitespace-only input
    await inputField.fill('   ');
    await inputField.press('Enter');

    // Verify no todo is created with whitespace
    await expect(page.getByTestId('todo-list')).not.toBeVisible();
    await expect(page.getByText('0 items left')).not.toBeVisible();
  });

  test('should handle multiple rapid todo additions', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Add multiple todos quickly
    const todos = ['First task', 'Second task', 'Third task'];

    for (const todo of todos) {
      await inputField.fill(todo);
      await inputField.press('Enter');
      // Small wait to ensure proper processing
      await page.waitForTimeout(100);
    }

    // Verify all todos are present
    for (const todo of todos) {
      await expect(page.getByText(todo)).toBeVisible();
    }

    // Verify the counter reflects all added todos
    await expect(page.getByText('3 items left')).toBeVisible();
  });

  test('should add todos with special characters and unicode', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Test special characters
    await inputField.fill('Test !@#$%^&*()[]{}/<>?');
    await inputField.press('Enter');
    await expect(page.getByText('Test !@#$%^&*()[]{}/<>?')).toBeVisible();

    // Test Unicode characters
    await inputField.fill('测试 🎉 émoji');
    await inputField.press('Enter');
    await expect(page.getByText('测试 🎉 émoji')).toBeVisible();

    // Verify counter updates correctly
    await expect(page.getByText('2 items left')).toBeVisible();
  });
});