import axios from 'axios';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { Transaction } from './useStatementDetails';

interface SaveTransactionsPayload {
  statementId: string;
  transactions: Transaction[];
}

export function useSaveTransactions() {
  const { getApiToken } = useAuth();

  return useMutation({
    mutationFn: async ({ statementId, transactions }: SaveTransactionsPayload) => {
      const token = await getApiToken?.();

      const response = await axios.put(
        `http://localhost:8000/statements/${statementId}/transactions/categories`,
        { transactions },
        {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      return response.data;
    },
    onSuccess: () => {
      console.log('Transactions saved successfully');
    },
    onError: (error: any) => {
      console.error('Failed to save transactions:', error);
    },
  });
}