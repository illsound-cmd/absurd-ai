import { StudioErrorBoundary } from '@/components/StudioErrorBoundary';
import { StudioWorkspace } from '@/components/StudioWorkspace';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <StudioErrorBoundary>
      <StudioWorkspace />
    </StudioErrorBoundary>
  );
}
