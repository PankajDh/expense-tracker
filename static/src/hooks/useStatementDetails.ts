import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';

export interface Transaction {
  id: number;
  description: string;
  merchant: string;
  category: string;
  amount: string;
  date: string;
  statement_id: number;
  transaction_type?: string;
}

// The API just returns an array of transactions, not a full details object

export function useStatementDetails(statementId: string | null) {
  const { getApiToken } = useAuth();

  return useQuery({
    queryKey: ['statement-details', statementId],
    queryFn: async (): Promise<Transaction[]> => {
      if (!statementId) throw new Error('Statement ID is required');
      
      const token = await getApiToken?.();
      
      const response = await axios.get(`http://localhost:8000/statements/${statementId}/transactions`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      return response.data;
    },
    enabled: !!statementId, // Only run query when statementId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}