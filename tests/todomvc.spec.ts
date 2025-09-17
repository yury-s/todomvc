import { test, expect } from '@playwright/test';

const TODO_URL = 'https://demo.playwright.dev/todomvc';

// Helper to add a todo
async function addTodo(page, text: string) {
  const input = page.getByRole('textbox', { name: 'What needs to be done?' });
  await input.fill(text);
  await input.press('Enter');
}

// Helper to get item count text
async function itemCountText(page) {
  return page.getByRole('contentinfo').locator('strong').textContent();
}

// Scenario 1 — Add a single todo
test('adds a single todo', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'Buy milk');

  await expect(page.getByText('Buy milk')).toBeVisible();
  const count = await page.getByText(/item left/).textContent();
  expect(count).toMatch(/1\s+item/);
});

// Scenario 2 — Add multiple todos and verify order
test('adds multiple todos and verifies order', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'Task A');
  await addTodo(page, 'Task B');
  await addTodo(page, 'Task C');

  const items = page.locator('ul.todo-list li');
  await expect(items.nth(0)).toContainText('Task A');
  await expect(items.nth(1)).toContainText('Task B');
  await expect(items.nth(2)).toContainText('Task C');

  const count = await page.getByText(/items left/).textContent();
  expect(count).toMatch(/3\s+items/);
});

// Scenario 3 — Prevent adding empty or whitespace-only todos
test('prevents adding empty or whitespace-only todos', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  const input = page.getByRole('textbox', { name: 'What needs to be done?' });
  await input.press('Enter');
  await input.fill('   ');
  await input.press('Enter');

  // Expect no items present
  await expect(page.locator('ul.todo-list li')).toHaveCount(0);
});

// Scenario 4 — Edit a todo and confirm persistence
test('edits a todo and persists changes', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'Read book');
  await page.getByTestId('todo-title').dblclick();
  const edit = page.getByRole('textbox', { name: 'Edit' });
  await edit.fill('Read two books');
  await edit.press('Enter');

  await expect(page.getByText('Read two books')).toBeVisible();

  // Reload and verify persistence
  await page.reload();
  await expect(page.getByText('Read two books')).toBeVisible();
});

// Scenario 5 — Cancel edit with Escape key
test('cancels edit with Escape and reverts change', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'Call mom');
  await page.getByTestId('todo-title').dblclick();
  const edit = page.getByRole('textbox', { name: 'Edit' });
  await edit.fill('Call dad');
  await page.keyboard.press('Escape');

  await expect(page.getByText('Call mom')).toBeVisible();
});

// Scenario 6 — Mark single todo as completed and verify UI and counter
test('marks single todo as completed and updates counter', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'A');
  await addTodo(page, 'B');

  await page.getByRole('listitem').filter({ hasText: 'A' }).getByLabel('Toggle Todo').click();

  await expect(page.getByRole('listitem').filter({ hasText: 'A' }).getByTestId('todo-title')).toBeVisible();
  // Completed styling is indicated by checkbox checked
  await expect(page.getByRole('listitem').filter({ hasText: 'A' }).getByLabel('Toggle Todo')).toBeChecked();
  await expect(page.getByText(/item left/)).toHaveText(/1\s+item left/);
});

// Scenario 7 — Toggle all todos
test('toggles all todos collectively', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, '1');
  await addTodo(page, '2');
  await addTodo(page, '3');

  const toggleAll = page.getByLabel('Mark all as complete');
  await toggleAll.click();
  await expect(toggleAll).toBeChecked();
  await expect(page.locator('ul.todo-list li')).toHaveCount(3);
  await expect(page.getByText(/items left/)).toHaveText(/0\s+items left/);

  // Uncheck
  await toggleAll.click();
  await expect(toggleAll).not.toBeChecked();
  await expect(page.getByText(/items left/)).toHaveText(/3\s+items left/);
});

// Scenario 8 — Delete a todo
test('deletes a todo and verifies removal', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'X');
  await addTodo(page, 'Y');

  await page.getByText('X').hover();
  await page.getByRole('button', { name: 'Delete' }).click();

  await expect(page.getByText('X')).toHaveCount(0);
  await expect(page.getByText(/item left/)).toHaveText(/1\s+item left/);

  await page.reload();
  await expect(page.getByText('X')).toHaveCount(0);
});

// Scenario 9 — Filtering: All, Active, Completed
test('filters todos by All, Active, Completed', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'one');
  await addTodo(page, 'two');
  await addTodo(page, 'three');

  // Mark 'one' completed
  await page.getByRole('listitem').filter({ hasText: 'one' }).getByLabel('Toggle Todo').click();

  // Active filter
  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page.getByText('two')).toBeVisible();
  await expect(page.getByText('one')).toHaveCount(0);

  // Completed filter
  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page.getByText('one')).toBeVisible();
  await expect(page.getByText('two')).toHaveCount(0);

  // All filter
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByText('one')).toBeVisible();
  await expect(page.getByText('two')).toBeVisible();
  await expect(page.getByText('three')).toBeVisible();
});

// Scenario 10 — Clear completed todos and verify persistence
test('clears completed todos and persists removal', async ({ page }) => {
  await page.goto(TODO_URL);
  await page.evaluate(() => localStorage.clear());

  await addTodo(page, 'one');
  await addTodo(page, 'two');
  await addTodo(page, 'three');

  // Mark 'one' and 'two' completed
  await page.getByRole('listitem').filter({ hasText: 'one' }).getByLabel('Toggle Todo').click();
  await page.getByRole('listitem').filter({ hasText: 'two' }).getByLabel('Toggle Todo').click();

  // Clear completed
  await page.getByRole('button', { name: 'Clear completed' }).click();

  await expect(page.getByText('one')).toHaveCount(0);
  await expect(page.getByText('two')).toHaveCount(0);
  await expect(page.getByText('three')).toBeVisible();

  // Reload and verify
  await page.reload();
  await expect(page.getByText('one')).toHaveCount(0);
  await expect(page.getByText('two')).toHaveCount(0);
  await expect(page.getByText('three')).toBeVisible();
});
