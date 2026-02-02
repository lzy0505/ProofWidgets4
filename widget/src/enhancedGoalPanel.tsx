import { PanelWidgetProps, InteractiveGoal } from "@leanprover/infoview";
import { InteractiveCode } from '@leanprover/infoview';
import * as React from 'react';

// ===== CUSTOMIZATION SECTION =====
// To customize colors, modify these constants:
const EQUATION_COLOR = '#b3d9ff';      // Light blue for equations
const FUNCTION_COLOR = '#d4b3e8';      // Light purple for functions
const PROPOSITION_COLOR = '#ffcc99';   // Light orange for propositions
const DEFAULT_COLOR = '#ddd';          // Gray for other types

// To customize spacing:
const COMPACT_MODE = true;             // true = compact, false = more space
const SHOW_GOAL_NUMBERS = true;        // Show "Goal 1/2" for multiple goals
// ===== END CUSTOMIZATION SECTION =====

/** Compact hypothesis rendering with subtle color-coding */
function EnhancedHypothesis({ hyp }: { hyp: any }) {
  // Detect hypothesis type for color hints
  const typeStr = JSON.stringify(hyp.type);
  const isEquation = typeStr.includes('Eq') || typeStr.includes('=');
  const isProp = typeStr.includes('Prop');
  const isFunction = typeStr.includes('→') || typeStr.includes('->');

  // Apply colors based on type
  let borderColor = DEFAULT_COLOR;
  if (isEquation) borderColor = EQUATION_COLOR;
  else if (isFunction) borderColor = FUNCTION_COLOR;
  else if (isProp) borderColor = PROPOSITION_COLOR;

  // Handle both single hypothesis and hypothesis bundles
  const names = hyp.names || (hyp.userName ? [hyp.userName] : hyp.fvarIds || ['_']);
  const displayName = names.join(', ');

  const marginBottom = COMPACT_MODE ? '2px' : '4px';

  return (
    <div style={{
      marginBottom,
      paddingLeft: '4px',
      borderLeft: `2px solid ${borderColor}`
    }}>
      <span style={{ fontWeight: '600', fontFamily: 'monospace' }}>
        {displayName}
      </span>
      <span style={{ color: '#999', margin: '0 4px' }}>:</span>
      <InteractiveCode fmt={hyp.type} />
      {hyp.val && (
        <div style={{ marginLeft: '1em', color: '#666', fontSize: '0.95em' }}>
          <span style={{ color: '#999' }}>:=</span> <InteractiveCode fmt={hyp.val} />
        </div>
      )}
    </div>
  );
}

/** Compact goal rendering */
function EnhancedGoal({ goal, index, total }: { goal: InteractiveGoal; index: number; total: number }) {
  const hasHyps = goal.hyps && goal.hyps.length > 0;
  const marginBottom = COMPACT_MODE ? '8px' : '12px';

  return (
    <div style={{ marginBottom: total > 1 ? marginBottom : '0' }}>
      {/* Goal header - only if multiple goals */}
      {total > 1 && SHOW_GOAL_NUMBERS && (
        <div style={{
          fontSize: '0.9em',
          fontWeight: 'bold',
          color: '#555',
          marginBottom: '4px'
        }}>
          Goal {index + 1}/{total}
          {goal.userName && <span style={{ fontWeight: 'normal', marginLeft: '6px' }}>({goal.userName})</span>}
        </div>
      )}

      {/* Hypotheses */}
      {hasHyps && (
        <div style={{ marginBottom: '6px' }}>
          {goal.hyps!.map((hyp, i) => (
            <EnhancedHypothesis key={i} hyp={hyp} />
          ))}
          <div style={{ borderTop: '1px solid #ddd', margin: '6px 0' }} />
        </div>
      )}

      {/* Target */}
      <div style={{ paddingLeft: '4px' }}>
        <span style={{ fontWeight: 'bold', marginRight: '6px' }}>⊢</span>
        <InteractiveCode fmt={goal.type} />
      </div>
    </div>
  );
}

/** Main panel - compact version */
export default function EnhancedGoalPanel(props: PanelWidgetProps) {
  const [isOpen, setIsOpen] = React.useState(true);

  if (props.goals.length === 0) {
    return (
      <div style={{
        padding: '6px',
        backgroundColor: '#e8f5e9',
        color: '#2e7d32',
        fontSize: '0.9em'
      }}>
        ✓ No goals
      </div>
    );
  }

  return (
    <details open={isOpen} onToggle={(e) => setIsOpen((e.target as HTMLDetailsElement).open)}>
      <summary style={{
        padding: '4px 6px',
        cursor: 'pointer',
        fontSize: '0.9em',
        fontWeight: '600',
        userSelect: 'none',
        borderBottom: isOpen ? '1px solid #ddd' : 'none'
      }}>
        Goals ({props.goals.length})
      </summary>
      <div style={{ padding: '6px' }}>
        {props.goals.map((goal, i) => (
          <EnhancedGoal key={i} goal={goal} index={i} total={props.goals.length} />
        ))}
      </div>
    </details>
  );
}
