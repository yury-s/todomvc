import { test, expect } from '@playwright/test';

test.describe('Delete Individual Todo Items', () => {

  test('should delete individual todo items using delete button', async ({ page }) => {
    // Navigate to TodoMVC
    await page.goto('https://demo.playwright.dev/todomvc');

    // Verify initial empty state
    await expect(page.getByRole('textbox', { name: 'What needs to be done?' })).toBeVisible();

    // Add multiple todo items
    const todos = ['Buy groceries', 'Walk the dog', 'Clean the house'];
    for (const todo of todos) {
      await page.getByRole('textbox', { name: 'What needs to be done?' }).fill(todo);
      await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
    }

    // Verify todos were added and counter is correct
    await expect(page.locator('[data-testid="todo-item"]')).toHaveCount(3);
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('3 items left');

    // Test hover behavior - hover over first todo item
    const firstTodoItem = page.locator('[data-testid="todo-item"]').first();
    await firstTodoItem.hover();

    // Verify delete button appears on hover
    const deleteButton = firstTodoItem.locator('[data-testid="todo-item-button"]');
    await expect(deleteButton).toBeVisible();

    // Click delete button to remove first todo
    await deleteButton.click();

    // Verify todo was deleted and counter updated
    await expect(page.locator('[data-testid="todo-item"]')).toHaveCount(2);
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');

    // Hover and delete second todo
    const remainingFirstTodo = page.locator('[data-testid="todo-item"]').first();
    await remainingFirstTodo.hover();
    await remainingFirstTodo.locator('[data-testid="todo-item-button"]').click();

    // Verify counter updated
    await expect(page.locator('[data-testid="todo-item"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('1 item left');

    // Delete last remaining todo
    const lastTodo = page.locator('[data-testid="todo-item"]').first();
    await lastTodo.hover();
    await lastTodo.locator('[data-testid="todo-item-button"]').click();

    // Verify application returns to empty state
    await expect(page.locator('[data-testid="todo-item"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="todo-count"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="footer"]')).not.toBeVisible();

    // Verify only input field and heading remain visible
    await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'What needs to be done?' })).toBeVisible();
  });

  test('should show delete button only on hover', async ({ page }) => {
    // Navigate to TodoMVC
    await page.goto('https://demo.playwright.dev/todomvc');

    // Add a todo item
    await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('Test hover behavior');
    await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');

    const todoItem = page.locator('[data-testid="todo-item"]').first();
    const deleteButton = todoItem.locator('[data-testid="todo-item-button"]');

    // Initially delete button should not be visible
    await expect(deleteButton).not.toBeVisible();

    // Hover over todo item
    await todoItem.hover();

    // Delete button should now be visible
    await expect(deleteButton).toBeVisible();

    // Move mouse away (hover over a different element)
    await page.getByRole('heading', { name: 'todos' }).hover();

    // Delete button should be hidden again
    await expect(deleteButton).not.toBeVisible();
  });

  test('should update counter correctly when deleting todos with mixed completion states', async ({ page }) => {
    // Navigate to TodoMVC
    await page.goto('https://demo.playwright.dev/todomvc');

    // Add multiple todos
    const todos = ['Active todo 1', 'Active todo 2', 'Will be completed'];
    for (const todo of todos) {
      await page.getByRole('textbox', { name: 'What needs to be done?' }).fill(todo);
      await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
    }

    // Mark one todo as completed
    const thirdTodo = page.locator('[data-testid="todo-item"]').nth(2);
    await thirdTodo.locator('[data-testid="todo-item-toggle"]').check();

    // Counter should show 2 active items
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('2 items left');

    // Delete one active todo
    const firstTodo = page.locator('[data-testid="todo-item"]').first();
    await firstTodo.hover();
    await firstTodo.locator('[data-testid="todo-item-button"]').click();

    // Counter should show 1 active item
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('1 item left');

    // Delete completed todo
    const completedTodo = page.locator('[data-testid="todo-item"]').filter({ hasText: 'Will be completed' });
    await completedTodo.hover();
    await completedTodo.locator('[data-testid="todo-item-button"]').click();

    // Counter should still show 1 active item (counter only counts active todos)
    await expect(page.locator('[data-testid="todo-count"]')).toContainText('1 item left');
  });

  test('should work correctly with browser-based locators as fallback', async ({ page }) => {
    // Navigate to TodoMVC
    await page.goto('https://demo.playwright.dev/todomvc');

    // Add todos using a different approach
    await page.locator('.new-todo').fill('Todo to delete');
    await page.locator('.new-todo').press('Enter');

    await page.locator('.new-todo').fill('Another todo');
    await page.locator('.new-todo').press('Enter');

    // Verify todos were added
    await expect(page.locator('.todo-list li')).toHaveCount(2);

    // Use CSS selector approach for delete
    const firstTodo = page.locator('.todo-list li').first();
    await firstTodo.hover();

    // Delete using CSS selector
    await page.locator('.todo-list li .destroy').first().click();

    // Verify deletion worked
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-count')).toContainText('1 item left');

    // Delete remaining todo
    await page.locator('.todo-list li').first().hover();
    await page.locator('.todo-list li .destroy').first().click();

    // Verify empty state
    await expect(page.locator('.todo-list li')).toHaveCount(0);
    await expect(page.locator('.main')).not.toBeVisible();
    await expect(page.locator('.footer')).not.toBeVisible();
  });
});