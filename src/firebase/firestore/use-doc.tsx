'use client';

import {
  onSnapshot,
  type DocumentData,
  type DocumentReference,
  type Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

export function useDoc<T extends DocumentData>(
  docRef: DocumentReference | null
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!docRef) {
        setLoading(false);
        return;
    }

    const unsubscribe: Unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const docData = snapshot.data();
          // Ensure Timestamps are correctly hydrated, as they might be plain objects
          for (const key in docData) {
            const value = docData[key];
            if (value && typeof value === 'object' && 'seconds' in value && 'nanoseconds' in value && typeof (value as any).toDate !== 'function') {
              docData[key] = new Timestamp(value.seconds, value.nanoseconds);
            }
          }
          setData({ docId: snapshot.id, ...docData } as T);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [docRef]);

  return { data, loading, error };
}
