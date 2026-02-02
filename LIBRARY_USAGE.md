# Enhanced Goal Panel - Library Usage Guide

A compact, customizable goal renderer for Lean 4 that you can use as a library in your projects.

## Quick Start

### Installation

Add to your `lakefile.lean`:
```lean
require proofwidgets from git
  "https://github.com/leanprover-community/ProofWidgets4"@"main"
```

### Basic Usage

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

## Customization (User Side)

### Method 1: Copy and Modify the TypeScript File

The TypeScript file has a **clearly marked customization section** at the top:

1. **Copy the source files to your project:**
```bash
# In your project directory
mkdir -p MyProject/Widget
cp ProofWidgets4/widget/src/enhancedGoalPanel.tsx MyProject/Widget/myGoals.tsx
```

2. **Edit the constants in `MyProject/Widget/myGoals.tsx`:**
```typescript
// ===== CUSTOMIZATION SECTION =====
const EQUATION_COLOR = '#4a9eff';      // Change to bright blue
const FUNCTION_COLOR = '#9c27b0';      // Change to purple
const PROPOSITION_COLOR = '#ff6b35';   // Change to orange
const DEFAULT_COLOR = '#888';          // Change to dark gray

const COMPACT_MODE = false;            // More spacing
const SHOW_GOAL_NUMBERS = true;        // Show goal numbers
// ===== END CUSTOMIZATION SECTION =====
```

3. **Create a Lean wrapper in your project:**
```lean
-- MyProject/MyGoals.lean
import ProofWidgets.Component.Panel.Basic

@[widget_module]
def MyCustomGoalPanel : Component PanelWidgetProps where
  javascript := include_str ".." / "Widget" / "myGoals.js"

syntax "my_proof" tacticSeq : term
macro_rules
  | `(my_proof $tactics) => `(by with_panel_widgets [MyCustomGoalPanel] $tactics)
```

4. **Build your custom widget:**
```bash
# Compile TypeScript
npx tsc MyProject/Widget/myGoals.tsx --outDir MyProject/Widget --jsx react

# Build Lean
lake build
```

5. **Use your custom widget:**
```lean
import MyProject.MyGoals

example : theorem := my_proof
  tactics
```

### Method 2: Use Different Color Schemes

Common color schemes you might want:

**High Contrast:**
```typescript
const EQUATION_COLOR = '#0066ff';      // Strong blue
const FUNCTION_COLOR = '#cc00cc';      // Strong magenta
const PROPOSITION_COLOR = '#ff8800';   // Strong orange
const DEFAULT_COLOR = '#000';          // Black
```

**Monochrome (No Colors):**
```typescript
const EQUATION_COLOR = '#ccc';
const FUNCTION_COLOR = '#ccc';
const PROPOSITION_COLOR = '#ccc';
const DEFAULT_COLOR = '#ccc';
```

**Pastel:**
```typescript
const EQUATION_COLOR = '#d4e6f1';      // Very light blue
const FUNCTION_COLOR = '#e8daef';      // Very light purple
const PROPOSITION_COLOR = '#fdebd0';   // Very light orange
const DEFAULT_COLOR = '#f0f0f0';       // Very light gray
```

**Dark Mode:**
```typescript
const EQUATION_COLOR = '#4a7c9e';      // Dark blue
const FUNCTION_COLOR = '#7c4a9e';      // Dark purple
const PROPOSITION_COLOR = '#9e7c4a';   // Dark orange
const DEFAULT_COLOR = '#666';          // Dark gray
```

### Method 3: Fork and Maintain Your Own Version

For full control:

1. Fork ProofWidgets4
2. Modify `widget/src/enhancedGoalPanel.tsx` directly
3. Point your `lakefile.lean` to your fork:
```lean
require proofwidgets from git
  "https://github.com/YOUR_USERNAME/ProofWidgets4"@"your-branch"
```

## What You Can Customize

### Colors
- **`EQUATION_COLOR`**: Border color for equation hypotheses (`h : x = y`)
- **`FUNCTION_COLOR`**: Border color for function hypotheses (`f : P → Q`)
- **`PROPOSITION_COLOR`**: Border color for proposition hypotheses
- **`DEFAULT_COLOR`**: Border color for other hypotheses

### Layout
- **`COMPACT_MODE`**:
  - `true` = minimal spacing (compact)
  - `false` = more spacing (readable)
- **`SHOW_GOAL_NUMBERS`**:
  - `true` = show "Goal 1/2" headers
  - `false` = hide goal numbers

### Advanced Customization

You can modify any part of the TypeScript component:
- Change fonts
- Add/remove visual elements
- Modify spacing values
- Change the layout structure
- Add new features (filtering, search, etc.)

The TypeScript file is well-commented and uses straightforward React.

## File Structure

```
ProofWidgets4/
├── ProofWidgets/Component/Panel/
│   └── EnhancedGoalPanel.lean      # Lean wrapper (by_enhanced syntax)
├── widget/src/
│   └── enhancedGoalPanel.tsx       # TypeScript implementation (CUSTOMIZE THIS)
└── .lake/build/js/
    └── enhancedGoalPanel.js        # Compiled JavaScript (generated)
```

## Tips for Library Usage

### 1. Start with Default Colors
Use the widget as-is first. Only customize if you have specific needs.

### 2. Test on Different Screens
Colors may look different on different monitors. Test your customizations.

### 3. Consider Your Audience
- **Teaching**: Use high contrast colors and `COMPACT_MODE = false`
- **Personal use**: Use whatever you prefer
- **Publications**: Consider monochrome or subtle colors

### 4. Version Pinning
Pin to a specific commit in your `lakefile.lean`:
```lean
require proofwidgets from git
  "https://github.com/leanprover-community/ProofWidgets4"@"abc123def"
```

### 5. Keep It Simple
The default styling is designed to be unobtrusive. Heavy customization may distract from the mathematics.

## Examples

See `ProofWidgets/Demos/` for examples:
- `EnhancedGoal.lean` - Basic usage examples
- `TestBothSyntaxes.lean` - Testing both syntaxes

## Troubleshooting

### Colors Not Showing After Customization
1. Verify TypeScript compiled: `ls -l MyProject/Widget/myGoals.js`
2. Rebuild Lean: `lake build`
3. Restart Lean server: `Cmd+Shift+P` → "Lean 4: Restart File"

### Widget Not Appearing
1. Check import: `import ProofWidgets.Component.Panel.EnhancedGoalPanel`
2. Rebuild: `lake clean && lake build widgetJsAll && lake build`
3. Scroll down in infoview (widget appears below default state)

### TypeScript Compilation Errors
1. Install TypeScript: `npm install -g typescript`
2. Install React types: `npm install --save-dev @types/react`
3. Check syntax in your `.tsx` file

## API Reference

### Lean API

```lean
-- Main widget component
def EnhancedGoalPanel : Component PanelWidgetProps

-- Syntax: Use instead of `by`
syntax "by_enhanced" tacticSeq : term

-- Syntax: Use inside `by`
syntax "enhanced_proof" tacticSeq : tactic
```

### TypeScript Constants (Customizable)

```typescript
const EQUATION_COLOR: string       // Hex color for equations
const FUNCTION_COLOR: string       // Hex color for functions
const PROPOSITION_COLOR: string    // Hex color for propositions
const DEFAULT_COLOR: string        // Hex color for others
const COMPACT_MODE: boolean        // true = compact, false = spacious
const SHOW_GOAL_NUMBERS: boolean   // Show goal numbering
```

## Contributing

If you create a nice color scheme or useful modification:
1. Share it in a GitHub issue
2. Submit a PR with examples
3. Help others customize!

## FAQ

**Q: Can I have multiple color schemes in one project?**
A: Yes! Create multiple TypeScript files with different constants, compile them separately, and create different Lean wrappers for each.

**Q: Will my customizations break when ProofWidgets4 updates?**
A: If you copy the files to your project, they won't change. If you use ProofWidgets4 directly, pin to a specific commit.

**Q: Can I customize from Lean without touching TypeScript?**
A: Not currently. The styling is defined in TypeScript for performance reasons.

**Q: Does this work with mathlib?**
A: Yes, works with any Lean 4 code.

**Q: Can I distribute my customized version?**
A: Yes! ProofWidgets4 is Apache 2.0 licensed. Include the license and attribution.

## Support

- **Issues**: https://github.com/leanprover-community/ProofWidgets4/issues
- **Discussions**: Lean Zulip
- **Documentation**: This file + source code comments

---

**Happy customizing! Enjoy your personalized goal views!** 🎨
