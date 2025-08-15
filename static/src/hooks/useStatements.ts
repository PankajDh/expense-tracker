import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';

export interface Statement {
  id: string;
  filename: string;
  uploaded_at: string;
  description: string;
}

export function useStatements() {
  const { getApiToken } = useAuth();

  return useQuery({
    queryKey: ['statements'],
    queryFn: async (): Promise<Statement[]> => {
      const token = await getApiToken?.();
      
      const response = await axios.get('http://localhost:8000/statements', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}