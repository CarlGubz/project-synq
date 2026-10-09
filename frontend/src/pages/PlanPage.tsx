import { PlanStepConfirmed } from '@/features/plan/PlanStepConfirmed';
import { PlanStepSetup } from '@/features/plan/PlanStepSetup';
import { PlanStepVenues } from '@/features/plan/PlanStepVenues';
import { PlanStepVoting } from '@/features/plan/PlanStepVoting';
import { QuickComposer } from '@/features/plan/QuickComposer';
import { useStore } from '@/store/useStore';

/** The "new plan" flow. Which step shows is held in the store so other pages can deep-link into it. */
export function PlanPage() {
  const step = useStore((s) => s.planStep);
  switch (step) {
    case 1:
      return <PlanStepSetup />;
    case 2:
      return <PlanStepVenues />;
    case 3:
      return <PlanStepVoting />;
    case 5:
      return <PlanStepConfirmed />;
    case 7:
      return <QuickComposer />;
    default:
      return null;
  }
}
