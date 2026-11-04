import { useLocalSearchParams } from 'expo-router';

import { CategoryMapScreen } from '@/features/mind-map/category-map-screen';
import type { MindMapCategoryId } from '@/features/mind-map/mind-map-categories';

export default function MindMapCategoryRoute() {
  const { categoryId } = useLocalSearchParams<{ categoryId: MindMapCategoryId }>();
  return <CategoryMapScreen categoryId={categoryId} />;
}
