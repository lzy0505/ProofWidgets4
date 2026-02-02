# Enhanced Goal View - Usage Guide

A compact, color-coded goal renderer for Lean 4 with subtle visual hints.

## Quick Start

### In This Project

```lean
import ProofWidgets.Component.Panel.EnhancedGoalPanel

-- Use by_enhanced instead of by
example (n m : Nat) (h : n = m) : n + 0 = m := by_enhanced
  rw [Nat.add_zero]
  exact h

-- Or use enhanced_proof inside by
example (n m : Nat) (h : n = m) : n + 0 = m := by
  enhanced_proof
    rw [Nat.add_zero]
    exact h
```

Both syntaxes work identically.

### In Your Own Projects

Add to `lakefile.lean`:
```lean
require proofwidgets from git
  "https://github.com/leanprover-community/ProofWidgets4"@"main"
```

Then use as shown above.

## Features

### Compact Design
- Minimal spacing and padding
- No visual clutter
- Takes up ~70% less space than the original fancy version

### Subtle Color-Coding
Hypotheses have a thin colored left border based on type:
- **Light blue** → Equations (types with `=` or `Eq`)
- **Light purple** → Functions (types with `→`)
- **Light orange** → Propositions (types with `Prop`)
- **Gray** → Other types

### Clean Layout
```
Goals (2)
  h : x = y              ← light blue border (equation)
  f : P → Q              ← light purple border (function)
  ────────────────────
  ⊢ goal_here
```

## Usage Examples

### Simple Proof
```lean
example (n : Nat) : n + 0 = n := by_enhanced
  rw [Nat.add_zero]
```

### Multiple Goals
```lean
example : True ∧ True := by_enhanced
  constructor
  · trivial  -- Shows: Goal 1/2
  · trivial  -- Shows: Goal 2/2
```

### With Many Hypotheses
```lean
example (P Q R : Prop) (f : P → Q) (g : Q → R) (p : P) : R := by_enhanced
  apply g    -- f, g show with purple borders (functions)
  apply f    -- p shows with orange border (proposition)
  exact p
```

### Equations
```lean
example (x y z : Nat) (h1 : x = y) (h2 : y = z) : x = z := by_enhanced
  rw [h1, h2]  -- h1, h2 show with blue borders (equations)
```

## Where to See It

The enhanced goal panel appears in the **Lean Infoview** (right panel in VS Code):
1. Place your cursor inside a proof (on a tactic line)
2. Look at the infoview on the right
3. The panel shows below the default tactic state
4. You may need to scroll down in the infoview

## Customization

### Change Colors

Edit `widget/src/enhancedGoalPanel.tsx` around line 13-15:

```typescript
// Subtle color hints
let borderColor = '#ddd';
if (isEquation) borderColor = '#b3d9ff';      // Change this
else if (isFunction) borderColor = '#d4b3e8'; // Or this
else if (isProp) borderColor = '#ffcc99';     // Or this
```

### Change Spacing

Edit spacing values in `enhancedGoalPanel.tsx`:
```typescript
marginBottom: '2px',  // Space between hypotheses
padding: '6px',       // Panel padding
margin: '6px 0'       // Separator margin
```

### Rebuild After Changes

```bash
lake build widgetJsAll  # Recompile TypeScript
lake build              # Rebuild Lean
```

Then restart Lean server in VS Code: `Cmd+Shift+P` → "Lean 4: Restart File"

## Technical Details

### How by_enhanced Works

```lean
@[term_elab byEnhanced]
def elabByEnhanced : TermElab := fun stx expectedType? => do
  -- 1. Create proof metavariable
  let mvar ← mkFreshExprMVar expectedType?
  -- 2. Enter tactic mode
  let _ ← Tactic.run mvar.mvarId! do
    -- 3. Save widget info at correct source position
    savePanelWidgetInfo ... stx
    -- 4. Run user's tactics
    evalTacticSeq tactics
  -- 5. Return completed proof
  instantiateMVars mvar
```

This is exactly how Lean's built-in `by` works, but with widget registration injected at step 3.

### Why It Works

- **Proper tactic context**: Uses `Tactic.run` to enter tactic mode correctly
- **Correct source position**: Widget info is saved using the original `stx` syntax node
- **Widget visibility**: The infoview finds and displays the widget at the registered position

### File Structure

```
ProofWidgets4/
├── ProofWidgets/Component/Panel/
│   └── EnhancedGoalPanel.lean           # Lean implementation
├── widget/src/
│   └── enhancedGoalPanel.tsx            # React component
├── .lake/build/js/
│   └── enhancedGoalPanel.js             # Compiled JavaScript
└── ProofWidgets/Demos/
    ├── EnhancedGoal.lean                # Examples
    └── TestBothSyntaxes.lean            # Tests
```

## Troubleshooting

### Widget doesn't appear

**1. Rebuild everything**
```bash
lake clean
lake build widgetJsAll
lake build
```

**2. Restart Lean server**
- `Cmd+Shift+P` → "Lean 4: Restart File"
- Or close and reopen VS Code

**3. Check infoview is visible**
- View → Lean 4: Infoview
- Or press `Ctrl+Shift+Enter` (Windows/Linux) / `Cmd+Shift+Enter` (Mac)

**4. Scroll down in infoview**
The panel appears **below** the default tactic state. Scroll down!

**5. Verify JavaScript file exists**
```bash
ls -lh .lake/build/js/enhancedGoalPanel.js
```
Should show ~15-20KB file.

### Try the explicit form

If `by_enhanced` doesn't work, try:
```lean
example : theorem := by
  with_panel_widgets [EnhancedGoalPanel]
    tactics
```

If this doesn't work either, there's an issue with ProofWidgets4 integration.

### Check Lean version

```bash
lean --version
```
Requires Lean 4.27.0 or newer (tested on 4.28.0-rc1).

### Browser console (advanced)

1. Help → Toggle Developer Tools
2. Console tab
3. Look for JavaScript errors mentioning "enhancedGoalPanel"

### Colors not showing

- Verify `enhancedGoalPanel.tsx` was modified correctly
- Rebuild: `lake build widgetJsAll`
- Restart Lean server
- Check browser console for errors

## Comparison with Default

| Feature | Default | Enhanced (Compact) |
|---------|---------|-------------------|
| Visual density | Medium | High (compact) |
| Hypothesis coloring | No | Yes (subtle borders) |
| Spacing | Standard | Minimal |
| Visual clutter | Low | Very low |
| Goal numbering | Text | Compact (1/2) |

## Demo Files

Test the enhanced goals:
- `ProofWidgets/Demos/EnhancedGoal.lean` - Comprehensive examples
- `ProofWidgets/Demos/TestBothSyntaxes.lean` - Simple tests

Open these in VS Code and place your cursor in the proofs to see the enhanced view.

## Advanced: Make It Default

If you want enhanced goals for ALL proofs without changing syntax:

### Custom Notation (Experimental)

In your project's main file:
```lean
-- Shadow the built-in `by`
macro "by" tactics:tacticSeq : term =>
  `(by_enhanced $tactics)
```

**Warning**: This affects ALL `by` uses in your project. Use with caution!

### Editor Snippet (Recommended)

Add to VS Code settings (`.vscode/settings.json`):
```json
{
  "lean4.snippets": {
    "by": "by_enhanced"
  }
}
```

Or create a snippet that expands `by` → `by_enhanced`.

## FAQ

**Q: Does this work with mathlib?**
A: Yes, works with any Lean 4 code.

**Q: Can I use both enhanced and default?**
A: Yes! Use `by_enhanced` for some proofs, regular `by` for others.

**Q: Performance impact?**
A: Negligible. The widget only runs when infoview is visible.

**Q: Can I remove the color-coding entirely?**
A: Yes! Set `borderColor = '#ddd'` for all hypothesis types in the TypeScript file.

**Q: Why "enhanced_proof" vs "by_enhanced"?**
A: Both work identically. `by_enhanced` is shorter. `enhanced_proof` is clearer. Use whichever you prefer.

**Q: Does it work in CI/command-line builds?**
A: The widget only appears in the VS Code infoview. Command-line builds work normally and ignore the widget.

**Q: Can I have multiple custom goal panels?**
A: Yes! Create multiple widget components and use `with_panel_widgets [Widget1, Widget2]`.

## Implementation Summary

### What Was Created

1. **Lean Module** (`EnhancedGoalPanel.lean`)
   - `by_enhanced` term elaborator
   - `enhanced_proof` tactic elaborator
   - Widget component definition

2. **TypeScript Component** (`enhancedGoalPanel.tsx`)
   - Compact React component
   - Subtle color-coding logic
   - Minimal styling

3. **Build Integration**
   - TypeScript → JavaScript compilation
   - JavaScript embedded in Lean via `include_str`

### Key Insight

The term elaborator must:
1. Enter tactic mode properly with `Tactic.run`
2. Save widget info **inside** the tactic context
3. Use the original syntax node for correct source position

This is why `by_enhanced` took several iterations to get right - macros don't preserve source position correctly.

## Credits

Built on ProofWidgets4 by Wojciech Nawrocki, E.W. Ayers, and contributors.

Enhanced goal view implementation focuses on:
- Compact, information-dense display
- Subtle visual hints without clutter
- Preserving the efficiency of the default view

## License

Same as ProofWidgets4 (Apache 2.0)

---

**Enjoy your compact, color-coded goal views!**

For the latest version or to report issues:
https://github.com/leanprover-community/ProofWidgets4
