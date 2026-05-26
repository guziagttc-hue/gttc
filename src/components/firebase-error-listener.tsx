
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.error('Firestore Permission Error:', error);
      
      toast({
        variant: 'destructive',
        title: 'অপারেশনটি বাতিল করা হয়েছে',
        description: `আপনার এই কাজটি করার অনুমতি নেই। (পাথ: ${error.context.path}, অপারেশন: ${error.context.operation})`,
      });

      // Rethrow to trigger the Next.js error overlay in development
      if (process.env.NODE_ENV === 'development') {
        throw error;
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [toast]);

  return null;
}
