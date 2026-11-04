import { useLocalSearchParams } from 'expo-router';

import { FlowRecipeScreen } from '@/features/flow-recipe/flow-recipe-screen';

export default function FlowRecipeRoute() {
  const { mode } = useLocalSearchParams<{ mode?: 'edit' | 'run' }>();
  return <FlowRecipeScreen mode={mode ?? 'edit'} />;
}
