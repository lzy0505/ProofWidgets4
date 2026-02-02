module

public meta import ProofWidgets.Component.Panel.EnhancedGoalPanel

public meta section

open ProofWidgets

-- Example 1: Using the custom `by_enhanced` syntax
example (n m : Nat) (h : n = m) : n + 0 = m := by_enhanced
  rw [Nat.add_zero]
  exact h

-- Example 2: Using the `enhanced_proof` tactic inside `by`
example (a b c : Nat) (h1 : a = b) (h2 : b = c) : a = c := by
  enhanced_proof
    rw [h1]
    rw [h2]


-- Example 3: More complex proof with multiple goals
example (n : Nat) : n + 0 = n ∧ 0 + n = n := by_enhanced
  constructor
  · rw [Nat.add_zero]
  · rw [Nat.zero_add]

-- Example 4: With functions and propositions (shows color-coded hypotheses)
example (P Q R : Prop) (f : P → Q) (g : Q → R) (p : P) : R := by_enhanced
  apply g
  exact f p

-- Example 5: Equation highlighting
example (x y z : Nat) (h1 : x = y) (h2 : y = z) : x + 1 = z + 1 := by_enhanced
  rw [h1, h2]

-- Example 6: The old way still works if you want
example (n : Nat) : n = n := by
  with_panel_widgets [EnhancedGoalPanel]
    rfl

-- Example 7: Multiple goals get numbered
example (n m : Nat) : n + m = m + n ∧ n * m = m * n := by_enhanced
  constructor
  · exact Nat.add_comm n m
  · exact Nat.mul_comm n m
