'use client';

import {
  onSnapshot,
  type DocumentData,
  type Query,
  type Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

export function useCollection<T extends DocumentData>(
  collectionQuery: Query | null,
) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!collectionQuery) {
        setLoading(false);
        return;
    }

    const unsubscribe: Unsubscribe = onSnapshot(
      collectionQuery,
      (snapshot) => {
        const documents = snapshot.docs.map((doc) => {
          const docData = doc.data();
          // Ensure Timestamps are correctly hydrated, as they might be plain objects
          for (const key in docData) {
            const value = docData[key];
            if (value && typeof value === 'object' && 'seconds' in value && 'nanoseconds' in value && typeof (value as any).toDate !== 'function') {
              docData[key] = new Timestamp(value.seconds, value.nanoseconds);
            }
          }
          return {
            docId: doc.id,
            ...docData,
          }
        }) as T[];
        setData(documents);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionQuery]);

  return { data, loading, error };
}
