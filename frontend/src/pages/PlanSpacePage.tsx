import { useParams } from 'react-router-dom';
import { PlanSpace } from '@/features/plan/PlanSpace';

export function PlanSpacePage() {
  const { planId = '' } = useParams();
  return <PlanSpace planId={planId} />;
}
