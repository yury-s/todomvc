import { test, expect } from '@playwright/test';

test.describe('Comprehensive User Workflow', () => {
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

  test('should execute complete end-to-end workflow combining multiple features', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Step 1: Add three initial todos
    const initialTodos = ['Plan project', 'Write code', 'Test application'];

    for (const todoText of initialTodos) {
      await inputField.fill(todoText);
      await inputField.press('Enter');
      // Verify each todo was added
      await expect(page.getByText(todoText)).toBeVisible();
    }

    // Verify initial state: 3 active todos
    await expect(page.getByText('3 items left')).toBeVisible();
    await expect(page.locator('.todo-list li')).toHaveCount(3);

    // Step 2: Mark "Plan project" as completed
    const planProjectTodo = page.getByTestId('todo-item').filter({ hasText: 'Plan project' }).first();
    const planProjectCheckbox = planProjectTodo.getByRole('checkbox', { name: 'Toggle Todo' });
    await planProjectCheckbox.click();

    // Verify completion state
    await expect(planProjectCheckbox).toBeChecked();
    await expect(page.getByText('2 items left')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Step 3: Edit "Write code" to "Write quality code" by double-clicking
    const writeCodeTodo = page.getByTestId('todo-item').filter({ hasText: 'Write code' }).first();
    const writeCodeLabel = writeCodeTodo.getByRole('textbox', { name: 'Edit' });

    // Double-click to enter edit mode
    await writeCodeTodo.dblclick();

    // Clear and type new text
    await writeCodeLabel.fill('Write quality code');
    await writeCodeLabel.press('Enter');

    // Verify the todo was updated
    await expect(page.getByText('Write quality code')).toBeVisible();
    await expect(page.getByText('Write code')).not.toBeVisible();

    // Step 4: Navigate to "Active" filter and verify 2 todos are shown
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/#\/active$/);
    await expect(page.getByRole('link', { name: 'Active' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(2);
    await expect(page.getByText('Write quality code')).toBeVisible();
    await expect(page.getByText('Test application')).toBeVisible();
    await expect(page.getByText('Plan project')).not.toBeVisible();

    // Step 5: Navigate to "Completed" filter and verify 1 todo is shown
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(page.getByRole('link', { name: 'Completed' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Plan project')).toBeVisible();
    await expect(page.getByText('Write quality code')).not.toBeVisible();
    await expect(page.getByText('Test application')).not.toBeVisible();

    // Step 6: Return to "All" filter
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.getByRole('link', { name: 'All' })).toHaveClass(/selected/);
    await expect(page.locator('.todo-list li')).toHaveCount(3);

    // Step 7: Add a fourth todo "Deploy to production"
    await inputField.fill('Deploy to production');
    await inputField.press('Enter');

    // Verify the new todo was added
    await expect(page.getByText('Deploy to production')).toBeVisible();
    await expect(page.getByText('3 items left')).toBeVisible(); // Still 3 active (1 completed + 3 active = 4 total)
    await expect(page.locator('.todo-list li')).toHaveCount(4);

    // Step 8: Use "Mark all as complete" to complete all todos
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });
    await toggleAllCheckbox.click();

    // Verify all todos are completed
    await expect(page.getByText('0 items left')).toBeVisible();
    await expect(toggleAllCheckbox).toBeChecked();

    // Verify all individual checkboxes are checked
    const allCheckboxes = page.getByRole('checkbox', { name: 'Toggle Todo' });
    await expect(allCheckboxes).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(allCheckboxes.nth(i)).toBeChecked();
    }

    // Step 9: Navigate to "Completed" filter and verify all 4 todos are shown
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(4);

    // Verify all expected todos are present
    await expect(page.getByText('Plan project')).toBeVisible();
    await expect(page.getByText('Write quality code')).toBeVisible();
    await expect(page.getByText('Test application')).toBeVisible();
    await expect(page.getByText('Deploy to production')).toBeVisible();

    // Step 10: Use "Clear completed" to remove all completed todos
    await page.getByRole('link', { name: 'All' }).click(); // Navigate back to All to see Clear completed button
    const clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
    await expect(clearCompletedButton).toBeVisible();
    await clearCompletedButton.click();

    // Step 11: Verify application returns to empty state
    await expect(page.getByTestId('todo-list')).not.toBeVisible();
    await expect(page.getByText('0 items left')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'All' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Active' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Completed' })).not.toBeVisible();
    await expect(toggleAllCheckbox).not.toBeVisible();

    // Step 12: Add two new todos
    await inputField.fill('Review documentation');
    await inputField.press('Enter');

    await inputField.fill('Update dependencies');
    await inputField.press('Enter');

    // Verify the new todos are added
    await expect(page.getByText('Review documentation')).toBeVisible();
    await expect(page.getByText('Update dependencies')).toBeVisible();
    await expect(page.getByText('2 items left')).toBeVisible();

    // Step 13: Complete one todo and delete the other using the delete button
    const reviewTodo = page.getByTestId('todo-item').filter({ hasText: 'Review documentation' }).first();
    const reviewCheckbox = reviewTodo.getByRole('checkbox', { name: 'Toggle Todo' });
    await reviewCheckbox.click();

    // Verify completion
    await expect(reviewCheckbox).toBeChecked();
    await expect(page.getByText('1 item left')).toBeVisible();

    // Delete the second todo using hover and delete button
    const updateTodo = page.getByTestId('todo-item').filter({ hasText: 'Update dependencies' }).first();
    await updateTodo.hover();

    // Find and click the delete button
    const deleteButton = updateTodo.locator('.destroy');
    await expect(deleteButton).toBeVisible();
    await deleteButton.click();

    // Verify the todo was deleted
    await expect(page.getByText('Update dependencies')).not.toBeVisible();
    await expect(page.getByText('0 items left')).toBeVisible();

    // Only the completed todo should remain
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Review documentation')).toBeVisible();

    // Step 14: Navigate to "Active" filter and verify it's empty
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/#\/active$/);
    await expect(page.locator('.todo-list li')).toHaveCount(0);

    // Step 15: Navigate to "Completed" filter and verify one todo remains
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.getByText('Review documentation')).toBeVisible();

    // Final verification: Counter should still show 0 active items
    await expect(page.getByText('0 items left')).toBeVisible();
  });

  test('should maintain state consistency during complex operations', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Add multiple todos quickly
    const todos = ['Task A', 'Task B', 'Task C', 'Task D', 'Task E'];
    for (const todo of todos) {
      await inputField.fill(todo);
      await inputField.press('Enter');
    }

    // Perform rapid state changes
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(0).click(); // Complete Task A
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(2).click(); // Complete Task C
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(4).click(); // Complete Task E

    // Verify state: 2 active, 3 completed
    await expect(page.getByText('2 items left')).toBeVisible();

    // Switch filters rapidly and verify consistency
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(2);

    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(3);

    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(5);

    // Use bulk operations
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });
    await toggleAllCheckbox.click(); // Mark all complete
    await expect(page.getByText('0 items left')).toBeVisible();

    await toggleAllCheckbox.click(); // Mark all active
    await expect(page.getByText('5 items left')).toBeVisible();

    // Clear some completed todos
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(1).click(); // Complete Task B
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).nth(3).click(); // Complete Task D

    await page.getByRole('button', { name: 'Clear completed' }).click();

    // Verify final state
    await expect(page.getByText('3 items left')).toBeVisible();
    await expect(page.locator('.todo-list li')).toHaveCount(3);
    await expect(page.getByText('Task A')).toBeVisible();
    await expect(page.getByText('Task C')).toBeVisible();
    await expect(page.getByText('Task E')).toBeVisible();
    await expect(page.getByText('Task B')).not.toBeVisible();
    await expect(page.getByText('Task D')).not.toBeVisible();
  });

  test('should handle edge cases during comprehensive workflow', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Test editing during different filter states
    await inputField.fill('Original task');
    await inputField.press('Enter');

    // Complete the task
    await page.getByRole('checkbox', { name: 'Toggle Todo' }).click();

    // Navigate to completed filter
    await page.getByRole('link', { name: 'Completed' }).click();

    // Try to edit the completed todo
    const completedTodo = page.getByTestId('todo-item').filter({ hasText: 'Original task' }).first();
    await completedTodo.dblclick();

    const editInput = completedTodo.getByRole('textbox', { name: 'Edit' });
    await editInput.fill('Edited completed task');
    await editInput.press('Enter');

    // Verify edit worked on completed todo
    await expect(page.getByText('Edited completed task')).toBeVisible();
    await expect(page.getByText('Original task')).not.toBeVisible();

    // Add a todo while on completed filter
    await inputField.fill('New task on completed filter');
    await inputField.press('Enter');

    // Verify the new todo exists (might switch back to All filter)
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.getByText('New task on completed filter')).toBeVisible();

    // Test deleting completed todos
    await page.getByRole('link', { name: 'All' }).click();
    const editedTodo = page.getByTestId('todo-item').filter({ hasText: 'Edited completed task' }).first();
    await editedTodo.hover();
    await editedTodo.locator('.destroy').click();

    // Verify the completed todo was deleted but active todo remains
    await expect(page.getByText('Edited completed task')).not.toBeVisible();
    await expect(page.getByText('New task on completed filter')).toBeVisible();
    await expect(page.getByText('1 item left')).toBeVisible();
  });
});