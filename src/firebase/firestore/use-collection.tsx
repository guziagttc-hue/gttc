'use client';

import {
  onSnapshot,
  type DocumentData,
  type Query,
  type Unsubscribe,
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
        const documents = snapshot.docs.map((doc) => ({
          docId: doc.id,
          ...doc.data(),
        })) as T[];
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
