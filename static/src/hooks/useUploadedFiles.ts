import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';

export interface UploadedFile {
  id: string;
  filename: string;
  originalName: string;
  fileType: 'pdf' | 'csv';
  uploadDate: string;
  size: number;
  status: 'processing' | 'completed' | 'failed';
  downloadUrl?: string;
}

export function useUploadedFiles() {
  const { getApiToken } = useAuth();

  return useQuery({
    queryKey: ['uploaded-files'],
    queryFn: async (): Promise<UploadedFile[]> => {
      const token = await getApiToken?.();
      
      const response = await axios.get('/api/statements', {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}