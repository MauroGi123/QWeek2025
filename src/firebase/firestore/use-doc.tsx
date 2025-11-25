'use client';
import { useState, useEffect } from 'react';
import {
  onSnapshot,
  doc,
  getDoc,
  type DocumentReference,
  type DocumentData,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

interface UseDocOptions {
    deps?: any[];
}

export const useDoc = <T extends DocumentData>(
  ref: DocumentReference<DocumentData> | null,
  options?: UseDocOptions
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const firestore = useFirestore();

  useEffect(() => {
    if (!firestore || !ref) {
        setLoading(false);
        return;
    };

    setLoading(true);

    const unsubscribe = onSnapshot(
      ref,
      (docSnap) => {
        if (docSnap.exists()) {
          setData({ ...docSnap.data(), id: docSnap.id } as T);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, ref, ...(options?.deps || [])]);

  return { data, loading, error };
};
