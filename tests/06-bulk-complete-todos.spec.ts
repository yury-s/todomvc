import { test, expect } from '@playwright/test';

test.describe('Bulk Complete All Todos', () => {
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

    // Add multiple prerequisite todo items for testing bulk complete functionality
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Add first todo
    await inputField.fill('Buy groceries');
    await inputField.press('Enter');

    // Add second todo
    await inputField.fill('Walk the dog');
    await inputField.press('Enter');

    // Add third todo
    await inputField.fill('Read a book');
    await inputField.press('Enter');

    // Add fourth todo
    await inputField.fill('Write code');
    await inputField.press('Enter');

    // Verify all todos are added and active
    await expect(page.getByText('4 items left')).toBeVisible();
    await expect(page.locator('.todo-list li')).toHaveCount(4);
  });

  test('should mark all todos as completed when toggle all is clicked', async ({ page }) => {
    // Initial state: verify all todos are active
    await expect(page.locator('.todo-count strong')).toHaveText('4');
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();

    // Verify the toggle all checkbox is not checked initially
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });
    await expect(toggleAllCheckbox).not.toBeChecked();

    // Step 1: Click the "Mark all as complete" checkbox
    await toggleAllCheckbox.click();

    // Step 2: Verify all todos are marked as completed (all checkboxes checked)
    const todoCheckboxes = page.getByRole('checkbox', { name: 'Toggle Todo' });
    await expect(todoCheckboxes).toHaveCount(4);

    // Verify each individual checkbox is checked
    for (let i = 0; i < 4; i++) {
      await expect(todoCheckboxes.nth(i)).toBeChecked();
    }

    // Step 3: Verify the item counter shows "0 items left"
    await expect(page.locator('.todo-count strong')).toHaveText('0');
    await expect(page.getByText('0 items left')).toBeVisible();

    // Step 4: Verify the "Clear completed" button is visible
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Step 5: Verify the toggle all checkbox is now checked
    await expect(toggleAllCheckbox).toBeChecked();
  });

  test('should mark all todos as active when toggle all is clicked again', async ({ page }) => {
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });

    // First click: mark all as completed
    await toggleAllCheckbox.click();
    await expect(page.locator('.todo-count strong')).toHaveText('0');
    await expect(toggleAllCheckbox).toBeChecked();

    // Step 6: Click the "Mark all as complete" checkbox again
    await toggleAllCheckbox.click();

    // Step 7: Verify all todos are unmarked as completed (all checkboxes unchecked)
    const todoCheckboxes = page.getByRole('checkbox', { name: 'Toggle Todo' });

    // Verify each individual checkbox is unchecked
    for (let i = 0; i < 4; i++) {
      await expect(todoCheckboxes.nth(i)).not.toBeChecked();
    }

    // Step 8: Verify the item counter shows the total number of todos
    await expect(page.locator('.todo-count strong')).toHaveText('4');
    await expect(page.getByText('4 items left')).toBeVisible();

    // Verify the "Clear completed" button disappears
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();

    // Verify the toggle all checkbox is unchecked
    await expect(toggleAllCheckbox).not.toBeChecked();
  });

  test('should reflect overall state correctly when individual todos are toggled', async ({ page }) => {
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });
    const todoCheckboxes = page.getByRole('checkbox', { name: 'Toggle Todo' });

    // Initial state: toggle all should be unchecked when not all todos are completed
    await expect(toggleAllCheckbox).not.toBeChecked();

    // Complete first todo manually
    await todoCheckboxes.nth(0).click();
    await expect(toggleAllCheckbox).not.toBeChecked(); // Should still be unchecked

    // Complete remaining todos manually one by one
    await todoCheckboxes.nth(1).click();
    await expect(toggleAllCheckbox).not.toBeChecked(); // Still not all completed

    await todoCheckboxes.nth(2).click();
    await expect(toggleAllCheckbox).not.toBeChecked(); // Still not all completed

    // Complete the last todo manually
    await todoCheckboxes.nth(3).click();

    // Now all todos are completed, toggle all should be checked
    await expect(toggleAllCheckbox).toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('0');

    // Uncomplete one todo manually
    await todoCheckboxes.nth(0).click();

    // Toggle all should become unchecked again
    await expect(toggleAllCheckbox).not.toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('1');
  });

  test('should work correctly with filtered views', async ({ page }) => {
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });

    // Mark all todos as completed using toggle all
    await toggleAllCheckbox.click();
    await expect(page.locator('.todo-count strong')).toHaveText('0');

    // Navigate to "Completed" filter
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page).toHaveURL(/#\/completed$/);

    // Verify all 4 todos are shown in completed view
    await expect(page.locator('.todo-list li')).toHaveCount(4);

    // Verify the toggle all checkbox is still checked in completed view
    await expect(toggleAllCheckbox).toBeChecked();

    // Navigate to "Active" filter
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page).toHaveURL(/#\/active$/);

    // Verify no todos are shown in active view (all are completed)
    await expect(page.locator('.todo-list li')).toHaveCount(0);

    // Navigate back to "All" view
    await page.getByRole('link', { name: 'All' }).click();

    // Toggle all again to make all active
    await toggleAllCheckbox.click();
    await expect(page.locator('.todo-count strong')).toHaveText('4');

    // Navigate to "Active" filter to verify all todos are now active
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(4);

    // Navigate to "Completed" filter to verify no todos are completed
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(page.locator('.todo-list li')).toHaveCount(0);
  });

  test('should maintain toggle all state consistency during mixed operations', async ({ page }) => {
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });
    const todoCheckboxes = page.getByRole('checkbox', { name: 'Toggle Todo' });

    // Start with bulk complete all
    await toggleAllCheckbox.click();
    await expect(toggleAllCheckbox).toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('0');

    // Manually uncomplete one todo
    await todoCheckboxes.nth(1).click();
    await expect(toggleAllCheckbox).not.toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('1');

    // Use bulk complete all again (should complete the one active todo)
    await toggleAllCheckbox.click();
    await expect(toggleAllCheckbox).toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('0');

    // Verify "Clear completed" button is visible
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Use bulk uncomplete all
    await toggleAllCheckbox.click();
    await expect(toggleAllCheckbox).not.toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('4');

    // Verify "Clear completed" button disappears
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
  });

  test('should handle edge case with partial completion before bulk operations', async ({ page }) => {
    const toggleAllCheckbox = page.getByRole('checkbox', { name: '❯Mark all as complete' });
    const todoCheckboxes = page.getByRole('checkbox', { name: 'Toggle Todo' });

    // Manually complete 2 out of 4 todos
    await todoCheckboxes.nth(0).click();
    await todoCheckboxes.nth(2).click();

    // Verify mixed state
    await expect(page.locator('.todo-count strong')).toHaveText('2');
    await expect(toggleAllCheckbox).not.toBeChecked();
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeVisible();

    // Use bulk complete (should complete the remaining 2 active todos)
    await toggleAllCheckbox.click();

    // Verify all are now completed
    await expect(toggleAllCheckbox).toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('0');

    // Verify all individual checkboxes are checked
    for (let i = 0; i < 4; i++) {
      await expect(todoCheckboxes.nth(i)).toBeChecked();
    }

    // Use bulk uncomplete (should make all todos active)
    await toggleAllCheckbox.click();

    // Verify all are now active
    await expect(toggleAllCheckbox).not.toBeChecked();
    await expect(page.locator('.todo-count strong')).toHaveText('4');

    // Verify all individual checkboxes are unchecked
    for (let i = 0; i < 4; i++) {
      await expect(todoCheckboxes.nth(i)).not.toBeChecked();
    }

    // Verify "Clear completed" button disappears
    await expect(page.getByRole('button', { name: 'Clear completed' })).not.toBeVisible();
  });
});