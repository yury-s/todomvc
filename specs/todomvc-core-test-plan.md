# TodoMVC Core Test Plan

Executive summary

This test plan contains 10 core end-to-end test scenarios for the TodoMVC demo at https://demo.playwright.dev/todomvc. Each scenario is designed for manual or automated execution (e.g., Playwright). All scenarios assume a fresh browser state (clear localStorage / app data) and begin from the app landing page: https://demo.playwright.dev/todomvc. Scenarios cover happy paths, negative cases, edge conditions, accessibility-related actions (keyboard), filtering, persistence, and bulk actions. Each scenario is independent and can be executed in any order.

Preconditions and assumptions

- Test environment: modern Chromium-based browser (Playwright default) or Firefox/Safari as needed.
- Starting state for every scenario: blank/fresh state — localStorage cleared for the site, no existing todos.
- App URL: https://demo.playwright.dev/todomvc
- Main interactive elements identified: New todo input (placeholder: "What needs to be done?"), todo list items, todo check toggle, destroy (delete) button, todo labels (edit by double-click), filter links (All / Active / Completed), "Clear completed" button, toggle-all control (if present), item counter.

Success criteria and failure conditions (general)

- Success: The application state after each step matches the documented expected outcomes exactly (visual presence, counts, item states, filters, and persisted state where required).
- Failure: Any mismatch between expected and actual state, UI controls not responding, incorrect counts, items not persisted or incorrectly filtered, or uncaught errors displayed in console affecting behavior.

Test scenarios

Scenario 1 — Add a single todo (happy path)

Assumptions: Fresh state, page open at root URL.

Steps:
1. Focus the new todo input labeled "What needs to be done?".
2. Type "Buy milk" and press Enter.

Expected outcomes:
- A new todo item with text "Buy milk" appears in the list.
- The item is shown in the Active state (checkbox unchecked).
- Item counter updates to "1 item left" (or equivalent).

Success criteria: New item visible, unchecked, counter = 1. Failure: No item added, item text differs, or counter incorrect.

Scenario 2 — Add multiple todos and verify order

Assumptions: Fresh state.

Steps:
1. Add todos "Task A", "Task B", "Task C" sequentially by typing into the new todo input and pressing Enter each time.

Expected outcomes:
- Three todo items appear in the list in the same order added (Task A at top/newest depending on app ordering — assert the observed canonical order used by the app).
- Counter shows "3 items left".

Success criteria: All three items present in expected order; counter correct. Failure: Missing items, wrong order, or incorrect counter.

Scenario 3 — Prevent adding empty or whitespace-only todos (validation)

Assumptions: Fresh state.

Steps:
1. Focus the new todo input and press Enter without typing.
2. Type only spaces (e.g., "   ") and press Enter.

Expected outcomes:
- No new todo is created from empty submission or whitespace-only input.
- Counter remains at 0.
- No visible error overlay is required; silent validation is acceptable so long as no empty item appears.

Success criteria: No blank todos added. Failure: Empty/blank todo item appears.

Scenario 4 — Edit a todo and confirm persistence of changes

Assumptions: Fresh state. Start by creating a single todo "Read book".

Steps:
1. Double-click the todo label "Read book" to enter edit mode.
2. Change text to "Read two books" and press Enter.

Expected outcomes:
- Todo switches to edit mode on double-click (an input for the item appears and is focused).
- After Enter, label updates to "Read two books".
- Reload the page; the updated text remains (persistence in localStorage).

Success criteria: Label updated and persisted across reload. Failure: Edit not saved, label reverts on reload.

Scenario 5 — Cancel edit with Escape key (revert change)

Assumptions: Fresh state. Create todo "Call mom".

Steps:
1. Double-click "Call mom" to edit, change to "Call dad" but press Escape before Enter.

Expected outcomes:
- Edit mode exits and original text "Call mom" remains unchanged.
- No new item created.

Success criteria: Item unchanged after Escape. Failure: Item saved or removed unexpectedly.

Scenario 6 — Mark single todo as completed and verify UI and counter

Assumptions: Fresh state. Create todos "A" and "B".

Steps:
1. Toggle the checkbox for todo "A" to mark it completed.

Expected outcomes:
- "A" visually marked completed (line-through or completed styling, checkbox checked).
- Item counter updates to "1 item left" (since one of two is completed).
- The Completed filter should include item "A".

Success criteria: Completed styling present, checkbox state correct, counter updated. Failure: Styling missing, count wrong, or checkbox not toggled.

Scenario 7 — Toggle all todos (bulk complete and bulk uncomplete)

Assumptions: Fresh state. Create three todos.

Steps:
1. Click the "toggle-all" control (if present) to mark all as completed.
2. Verify all items are completed, then click it again (or uncheck all) to mark all as active.

Expected outcomes:
- After first action, all items are completed, and counter shows "0 items left".
- After second action, all items are active (none completed) and counter shows "3 items left".

Success criteria: All items change state collectively and counter updates. Failure: Partial state change or wrong counter.

Scenario 8 — Delete a todo (destroy) and verify removal

Assumptions: Fresh state. Create todos "X" and "Y".

Steps:
1. Hover over todo "X" to reveal the destroy (delete) control.
2. Click the destroy control for "X".

Expected outcomes:
- Todo "X" is removed from the list.
- Counter updated to reflect remaining items ("1 item left").
- No residual data for "X" on reload.

Success criteria: Item removed and persistence reflects removal. Failure: Item still exists after delete or returns after reload.

Scenario 9 — Filtering: All, Active, Completed

Assumptions: Fresh state. Create three todos; mark one completed.

Steps:
1. Click the "Active" filter and verify only active (unchecked) todos are visible.
2. Click the "Completed" filter and verify only completed todos are visible.
3. Click the "All" filter and verify all todos are visible regardless of state.

Expected outcomes:
- Each filter shows the correct subset of todos.
- Counts displayed (where applicable) reflect the filtered view (counter should continue to reflect total active items, not filtered count, unless app specifies otherwise — assert app behavior consistently).

Success criteria: Filters show correct items. Failure: Incorrect items displayed for each filter.

Scenario 10 — Clear completed todos and verify persistence

Assumptions: Fresh state. Create three todos and mark two as completed.

Steps:
1. Click the "Clear completed" button.
2. Verify completed todos are removed from the list.
3. Reload the page and verify that cleared todos do not reappear.

Expected outcomes:
- Completed items removed immediately after clicking Clear completed.
- Remaining active items persist after reload.
- Counter updates to remaining active count.

Success criteria: Completed items removed and removal persists. Failure: Completed items remain or reappear after reload.

Notes and extensions

- Accessibility/keyboarding: Where appropriate, include keyboard-only interactions (tab to controls, Enter/Space to activate, Escape to cancel) as additional tests.
- Edge cases to add later: Extremely long text inputs, pasting text, rapid repeated submissions, concurrent edits, and storage quota handling.

File location and usage

- This plan is saved as `specs/todomvc-core-test-plan.md` and is intended for sharing with QA or for conversion into Playwright test cases.

End of plan.
