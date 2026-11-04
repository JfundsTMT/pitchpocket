import { useLocalSearchParams } from 'expo-router';

import { ConceptScreen } from '@/features/mind-map/concept-screen';

export default function MindMapConceptRoute() {
  const { nodeId, title } = useLocalSearchParams<{ nodeId?: string; title?: string }>();
  return <ConceptScreen nodeId={nodeId} title={title} />;
}
