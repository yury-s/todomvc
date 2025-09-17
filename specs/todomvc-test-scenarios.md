# TodoMVC Application Test Scenarios

## Executive Summary

This document outlines comprehensive test scenarios for the TodoMVC application (https://demo.playwright.dev/todomvc). The application is a React-based todo list manager that demonstrates common web application patterns including CRUD operations, filtering, bulk actions, and state management.

## Application Features Tested

- Adding new todos
- Editing existing todos (double-click to edit)
- Completing/uncompleting todos (checkbox toggle)
- Deleting individual todos
- Filtering todos (All, Active, Completed)
- Bulk operations (Mark all complete, Clear completed)
- Item counter display
- URL routing for filters

---

## Test Scenario 1: Add New Todo Items

**Objective**: Verify that users can successfully add new todo items to the list.

**Prerequisites**: Application is loaded and in empty state.

**Test Steps**:
1. Navigate to https://demo.playwright.dev/todomvc
2. Locate the input field with placeholder "What needs to be done?"
3. Type "Buy groceries" in the input field
4. Press Enter key
5. Verify the todo item appears in the list
6. Verify the item counter shows "1 item left"
7. Add a second todo "Walk the dog"
8. Press Enter key
9. Verify both todos are displayed in the list
10. Verify the item counter shows "2 items left"

**Expected Results**:
- New todos are added to the list in the order they were created
- Each todo displays with an unchecked checkbox
- Item counter accurately reflects the number of active todos
- Input field is cleared after each submission

---

## Test Scenario 2: Complete and Uncomplete Todo Items

**Objective**: Verify that users can mark todos as completed and uncompleted using checkboxes.

**Prerequisites**: At least two todo items exist in the list.

**Test Steps**:
1. Click the checkbox next to the first todo item
2. Verify the todo is marked as completed (checkbox checked, text struck through)
3. Verify the item counter decreases by 1
4. Verify "Clear completed" button appears
5. Click the same checkbox again to uncomplete the todo
6. Verify the todo is unmarked (checkbox unchecked, text normal)
7. Verify the item counter increases by 1
8. Mark multiple todos as completed
9. Verify item counter reflects only active (uncompleted) todos

**Expected Results**:
- Clicking checkbox toggles completion state
- Completed todos have visual indication (strikethrough, checked checkbox)
- Item counter only counts active (uncompleted) todos
- "Clear completed" button appears when at least one todo is completed

---

## Test Scenario 3: Edit Existing Todo Items

**Objective**: Verify that users can edit existing todo items by double-clicking.

**Prerequisites**: At least one todo item exists in the list.

**Test Steps**:
1. Double-click on a todo item text
2. Verify the todo enters edit mode (text becomes editable input field)
3. Clear the existing text and type "Updated todo text"
4. Press Enter to save changes
5. Verify the todo text is updated and exits edit mode
6. Double-click another todo item
7. Modify the text to "Another updated todo"
8. Press Escape key
9. Verify changes are discarded and original text remains
10. Double-click a todo and clear all text
11. Press Enter
12. Verify the todo is deleted (empty todos are not allowed)

**Expected Results**:
- Double-clicking activates edit mode with current text selected
- Enter key saves changes and exits edit mode
- Escape key discards changes and exits edit mode
- Empty todos are automatically deleted
- Only one todo can be in edit mode at a time

---

## Test Scenario 4: Delete Individual Todo Items

**Objective**: Verify that users can delete individual todo items using the delete button.

**Prerequisites**: At least two todo items exist in the list.

**Test Steps**:
1. Hover over a todo item
2. Verify the delete button (×) appears on the right
3. Click the delete button
4. Verify the todo is removed from the list
5. Verify the item counter is updated accordingly
6. Hover over another todo item and click its delete button
7. Continue deleting until no todos remain
8. Verify the application returns to empty state (no todo list, counter, or filters visible)

**Expected Results**:
- Delete button only appears on hover
- Clicking delete button immediately removes the todo
- Item counter updates to reflect remaining active todos
- When all todos are deleted, the interface returns to empty state

---

## Test Scenario 5: Filter Todos by Status

**Objective**: Verify that the filtering functionality correctly shows All, Active, and Completed todos.

**Prerequisites**: Mix of completed and active todo items exist (at least 2 of each).

**Test Steps**:
1. Mark some todos as completed and leave others active
2. Click the "All" filter link
3. Verify all todos (completed and active) are displayed
4. Verify the URL changes to "#/"
5. Click the "Active" filter link
6. Verify only uncompleted todos are displayed
7. Verify the URL changes to "#/active"
8. Verify the item counter shows count of active todos
9. Click the "Completed" filter link
10. Verify only completed todos are displayed
11. Verify the URL changes to "#/completed"
12. Add a new todo while on "Completed" filter
13. Verify the new todo is added but not visible (it's active, not completed)
14. Switch to "Active" filter and verify the new todo appears

**Expected Results**:
- All filter shows all todos regardless of completion status
- Active filter shows only uncompleted todos
- Completed filter shows only completed todos
- URL changes appropriately for each filter
- Item counter always shows count of active todos regardless of current filter
- Adding todos works regardless of current filter

---

## Test Scenario 6: Bulk Complete All Todos

**Objective**: Verify the "Mark all as complete" functionality works correctly.

**Prerequisites**: Multiple todo items exist, with at least some uncompleted.

**Test Steps**:
1. Click the "❯Mark all as complete" checkbox (arrow button next to input field)
2. Verify all todos are marked as completed (all checkboxes checked)
3. Verify the item counter shows "0 items left"
4. Verify the "Clear completed" button is visible
5. Click the "Mark all as complete" checkbox again
6. Verify all todos are unmarked as completed (all checkboxes unchecked)
7. Verify the item counter shows the total number of todos

**Expected Results**:
- First click marks all todos as completed
- Second click marks all todos as active
- The toggle all checkbox reflects the overall state (checked when all are complete)
- Item counter accurately reflects the state change
- "Clear completed" button appears/disappears appropriately

---

## Test Scenario 7: Clear Completed Todos

**Objective**: Verify that completed todos can be bulk deleted using "Clear completed" functionality.

**Prerequisites**: Mix of completed and active todos exist.

**Test Steps**:
1. Mark several todos as completed (but leave some active)
2. Verify "Clear completed" button is visible
3. Click "Clear completed" button
4. Verify all completed todos are removed from the list
5. Verify active todos remain in the list
6. Verify item counter reflects only remaining active todos
7. Mark all remaining todos as completed
8. Click "Clear completed" button
9. Verify application returns to empty state

**Expected Results**:
- Only completed todos are removed
- Active todos are preserved
- Item counter updates to reflect remaining active todos
- Button is only visible when completed todos exist
- Can clear all todos if all are completed

---

## Test Scenario 8: Input Validation and Edge Cases

**Objective**: Test the application's handling of edge cases and invalid inputs.

**Prerequisites**: Application is in empty state.

**Test Steps**:
1. Try to submit an empty todo by pressing Enter in empty input field
2. Verify no todo is created
3. Add a todo with only whitespace characters ("   ")
4. Verify the behavior (should be rejected or trimmed)
5. Add a very long todo (500+ characters)
6. Verify the todo is added and displayed properly
7. Add a todo with special characters "Test !@#$%^&*()[]{}/<>?"
8. Verify special characters are handled correctly
9. Add todos with Unicode characters "测试 🎉 émoji"
10. Verify Unicode characters display correctly
11. Try to add multiple todos quickly in succession
12. Verify all todos are added properly

**Expected Results**:
- Empty or whitespace-only todos are rejected
- Long text is handled gracefully (may wrap or truncate)
- Special characters and Unicode are preserved and displayed correctly
- Rapid input is handled without data loss

---

## Test Scenario 9: Browser Navigation and URL Routing

**Objective**: Verify that filter states are reflected in URLs and browser navigation works correctly.

**Prerequisites**: Mix of completed and active todos exist.

**Test Steps**:
1. Start on "All" filter (verify URL is "#/" or "#")
2. Navigate to "Active" filter (verify URL becomes "#/active")
3. Navigate to "Completed" filter (verify URL becomes "#/completed")
4. Use browser back button
5. Verify the filter changes back to "Active" and URL is correct
6. Use browser forward button
7. Verify the filter changes to "Completed" and URL is correct
8. Manually type "#/active" in the URL bar
9. Verify the "Active" filter is selected and only active todos are shown
10. Refresh the page while on "Active" filter
11. Verify the filter state persists after page reload

**Expected Results**:
- URLs accurately reflect the current filter state
- Browser back/forward buttons work correctly with filter changes
- Direct URL navigation works (deep linking)
- Page refresh preserves the current filter state
- Invalid filter URLs default to "All" view

---

## Test Scenario 10: Comprehensive User Workflow

**Objective**: Test a realistic end-to-end user workflow combining multiple features.

**Prerequisites**: Application is in empty state.

**Test Steps**:
1. Add three todos: "Plan project", "Write code", "Test application"
2. Mark "Plan project" as completed
3. Edit "Write code" to "Write quality code" by double-clicking
4. Navigate to "Active" filter and verify 2 todos are shown
5. Navigate to "Completed" filter and verify 1 todo is shown
6. Return to "All" filter
7. Add a fourth todo "Deploy to production"
8. Use "Mark all as complete" to complete all todos
9. Navigate to "Completed" filter and verify all 4 todos are shown
10. Use "Clear completed" to remove all completed todos
11. Verify application returns to empty state
12. Add two new todos
13. Complete one, delete the other using the delete button
14. Navigate to "Active" filter and verify it's empty
15. Navigate to "Completed" filter and verify one todo remains

**Expected Results**:
- All CRUD operations work seamlessly together
- Filtering works correctly throughout the workflow
- Item counter remains accurate across all operations
- State changes are immediately reflected in the UI
- Navigation between filters preserves todo states correctly
- The application handles the complete workflow without errors or inconsistencies

---

## Notes for Testers

- Always assume a fresh/blank state when starting each test scenario
- Each scenario can be run independently in any order
- Pay attention to visual feedback (hover states, active states, etc.)
- Verify both functional behavior and visual presentation
- Test on different browsers for cross-browser compatibility
- Consider testing with keyboard-only navigation for accessibility
- Monitor browser console for any JavaScript errors during testing