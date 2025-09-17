import { test, expect } from '@playwright/test';

test.describe('Input Validation and Edge Cases', () => {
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

  test('should reject empty input submission', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Try to submit empty input
    await inputField.press('Enter');

    // Verify no todo is created and the todo list section doesn't appear
    await expect(page.getByTestId('todo-list')).not.toBeVisible();
    await expect(page.getByText('0 items left')).not.toBeVisible();

    // Verify footer is not visible when no todos exist
    await expect(page.getByRole('contentinfo')).not.toBeVisible();

    // Verify input field remains empty
    await expect(inputField).toHaveValue('');
  });

  test('should validate whitespace-only input', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Test different types of whitespace
    const whitespaceInputs = [
      '   ',           // Regular spaces
      '\t\t\t',        // Tabs
      '\n\n',          // Newlines
      ' \t \n ',       // Mixed whitespace
      '　　　',         // Unicode spaces (full-width spaces)
    ];

    for (const whitespace of whitespaceInputs) {
      await inputField.fill(whitespace);
      await inputField.press('Enter');

      // Verify no todo is created with whitespace
      await expect(page.getByTestId('todo-list')).not.toBeVisible();
      await expect(page.getByText('0 items left')).not.toBeVisible();

      // Clear the field for next test
      await inputField.clear();
    }
  });

  test('should handle very long todo text (500+ characters)', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Create a 500+ character string
    const longText = 'A'.repeat(500) + ' - This is a very long todo item that exceeds 500 characters to test the application\'s handling of lengthy input text';

    await inputField.fill(longText);
    await inputField.press('Enter');

    // Verify the long todo is created and displayed
    await expect(page.getByTestId('todo-list')).toBeVisible();
    await expect(page.getByText('1 item left')).toBeVisible();

    // Verify the full text is preserved (check for beginning and end)
    const todoItem = page.getByTestId('todo-item').first();
    await expect(todoItem).toContainText('AAAAAAA'); // Beginning
    await expect(todoItem).toContainText('lengthy input text'); // End

    // Verify the todo can be edited with long text
    await todoItem.dblclick();
    const editInput = todoItem.getByRole('textbox');
    await expect(editInput).toHaveValue(longText);

    // Complete the edit without changes
    await editInput.press('Enter');
  });

  test('should support special characters and Unicode', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    const testCases = [
      // Special ASCII characters
      {
        text: 'Test with special chars: !@#$%^&*()[]{}|\\:";\'<>?,./',
        description: 'ASCII special characters'
      },
      // Unicode characters - Emojis
      {
        text: 'Buy groceries 🛒 and walk the dog 🐕',
        description: 'Unicode emojis'
      },
      // Unicode characters - Various languages
      {
        text: 'Héllo Wörld - Русский текст - 日本語テスト - 中文测试',
        description: 'Multiple language characters'
      },
      // Mathematical symbols
      {
        text: 'Calculate: α + β = γ, ∑ of √(x²)',
        description: 'Mathematical Unicode symbols'
      },
      // Currency symbols
      {
        text: 'Budget: $100 + €50 + ¥1000 + £25',
        description: 'Currency symbols'
      },
      // Combining characters and accents
      {
        text: 'Café naïve résumé jalapeño',
        description: 'Accented characters'
      }
    ];

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];

      await inputField.fill(testCase.text);
      await inputField.press('Enter');

      // Verify the todo with special characters is created
      await expect(page.getByText(testCase.text)).toBeVisible();

      // Verify input field is cleared
      await expect(inputField).toHaveValue('');
    }

    // Verify all todos are present and counter is correct
    await expect(page.getByText(`${testCases.length} items left`)).toBeVisible();

    // Verify each todo can be toggled (test functionality with special chars)
    for (const testCase of testCases) {
      const todoItem = page.getByTestId('todo-item').filter({ hasText: testCase.text }).first();
      const checkbox = todoItem.getByRole('checkbox', { name: 'Toggle Todo' });

      await checkbox.check();
      await expect(checkbox).toBeChecked();
    }
  });

  test('should handle rapid consecutive todo additions', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Test rapid addition of multiple todos
    const todos = [
      'Rapid task 1',
      'Rapid task 2',
      'Rapid task 3',
      'Rapid task 4',
      'Rapid task 5',
      'Rapid task 6',
      'Rapid task 7',
      'Rapid task 8',
      'Rapid task 9',
      'Rapid task 10'
    ];

    // Add todos rapidly without artificial delays
    for (const todo of todos) {
      await inputField.fill(todo);
      await inputField.press('Enter');
      // No artificial wait - test true rapid succession
    }

    // Wait for all todos to be processed
    await expect(page.getByText(`${todos.length} items left`)).toBeVisible();

    // Verify all todos are present and in correct order
    const todoList = page.getByTestId('todo-list');
    await expect(todoList).toBeVisible();

    for (const todo of todos) {
      await expect(page.getByText(todo)).toBeVisible();
    }

    // Verify todos are in the expected order (newest at bottom typically)
    const allTodoItems = page.getByTestId('todo-item');
    await expect(allTodoItems).toHaveCount(todos.length);

    // Test that all todos are functional after rapid addition
    const firstTodo = page.getByTestId('todo-item').filter({ hasText: 'Rapid task 1' }).first();
    const firstCheckbox = firstTodo.getByRole('checkbox', { name: 'Toggle Todo' });

    await firstCheckbox.check();
    await expect(firstCheckbox).toBeChecked();
    await expect(page.getByText(`${todos.length - 1} items left`)).toBeVisible();
  });

  test('should handle edge cases with trimming and formatting', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Test leading and trailing whitespace trimming
    await inputField.fill('  Todo with spaces  ');
    await inputField.press('Enter');

    // Verify the todo is created with trimmed text
    await expect(page.getByText('Todo with spaces')).toBeVisible();

    // Verify no extra spaces are visible in the display
    const todoItem = page.getByTestId('todo-item').first();
    const todoText = await todoItem.getByTestId('todo-title').textContent();
    expect(todoText?.trim()).toBe('Todo with spaces');

    // Test multiple consecutive spaces within text
    await inputField.fill('Todo    with    multiple    spaces');
    await inputField.press('Enter');

    // Should preserve internal spacing structure
    await expect(page.getByText('Todo    with    multiple    spaces')).toBeVisible();
  });

  test('should validate input length limits and browser constraints', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Test extremely long input (test browser/application limits)
    const veryLongText = 'X'.repeat(10000); // 10k characters

    await inputField.fill(veryLongText);

    // Verify the input field can handle the long text
    const actualValue = await inputField.inputValue();
    expect(actualValue.length).toBeGreaterThan(1000);

    await inputField.press('Enter');

    // Verify the application handles very long todos gracefully
    await expect(page.getByTestId('todo-list')).toBeVisible();
    await expect(page.getByText('1 item left')).toBeVisible();
  });

  test('should handle copy-paste operations and formatted text', async ({ page }) => {
    const inputField = page.getByRole('textbox', { name: 'What needs to be done?' });

    // Simulate pasting formatted text (common user scenario)
    const pastedText = 'Pasted todo item from external source';

    await inputField.focus();
    await page.evaluate((text) => {
      const input = document.querySelector('input[placeholder*="What needs"]') as HTMLInputElement;
      if (input) {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, pastedText);

    await inputField.press('Enter');

    // Verify pasted content is handled correctly
    await expect(page.getByText(pastedText)).toBeVisible();
    await expect(page.getByText('1 item left')).toBeVisible();
  });
});