module

public meta import ProofWidgets.Component.Panel.Basic

public meta section

namespace ProofWidgets
open Lean Elab Elab.Tactic Elab.Term Widget Meta

-- The enhanced goal panel widget (with default compact styling)
@[widget_module]
def EnhancedGoalPanel : Component PanelWidgetProps where
  javascript := include_str ".." / ".." / ".." / ".lake" / "build" / "js" / "enhancedGoalPanel.js"

-- Helper to save the enhanced panel widget
private def saveEnhancedPanelWidget (stx : Syntax) : TacticM Unit := do
  let spec ← elabWidgetInstanceSpec (← `(widgetInstanceSpec| EnhancedGoalPanel))
  let wi ← evalWidgetInstance spec
  savePanelWidgetInfo wi.javascriptHash wi.props stx

-- Syntax for by_enhanced (must be declared before elaborator)
syntax (name := byEnhanced) "by_enhanced" tacticSeq : term

-- Term elaborator that properly enters tactic mode and saves widget info
@[term_elab byEnhanced]
def elabByEnhanced : TermElab := fun stx expectedType? => do
  match stx with
  | `(by_enhanced $tactics) =>
    let mvar ← mkFreshExprMVar expectedType? (userName := `_proof)
    let _remainingGoals ← Tactic.run mvar.mvarId! do
      saveEnhancedPanelWidget stx
      evalTacticSeq tactics
    Term.synthesizeSyntheticMVarsNoPostponing
    instantiateMVars mvar
  | _ => throwUnsupportedSyntax

-- Alternative tactic-level syntax
syntax (name := enhancedProofStx) "enhanced_proof" tacticSeq : tactic

@[tactic enhancedProofStx]
def enhancedProofTactic : Tactic := fun stx => do
  match stx with
  | `(tactic| enhanced_proof $seq) =>
    saveEnhancedPanelWidget stx
    evalTacticSeq seq
  | _ => throwUnsupportedSyntax

end ProofWidgets
