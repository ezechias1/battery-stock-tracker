import { useEffect, useState } from 'react';
import { storage } from '../lib/storage';
import type { IntakeRecord } from '../types';

export function useIntakes() {
  const [intakes, setIntakes] = useState<IntakeRecord[]>(() => storage.getIntakes());
  useEffect(() => {
    return storage.subscribe(() => setIntakes(storage.getIntakes()));
  }, []);
  return {
    intakes,
    addIntake(intake: IntakeRecord) {
      storage.setIntakes([...storage.getIntakes(), intake]);
    },
  };
}
