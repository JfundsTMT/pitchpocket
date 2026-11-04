import { useLocalSearchParams } from 'expo-router';

import { AddFixtureScreen } from '@/features/fixtures/add-fixture-screen';
import type { SessionTypeId } from '@/lib/session-types';

export default function AddFixtureRoute() {
  const { sessionType } = useLocalSearchParams<{ sessionType?: SessionTypeId }>();
  return <AddFixtureScreen initialSessionType={sessionType} />;
}
