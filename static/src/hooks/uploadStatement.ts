import axios, { AxiosProgressEvent } from 'axios';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from './useAuth';

/**
 * Upload a credit-card statement to the backend.
 * Adjust the endpoint if yours differs.
 */
export function useUploadStatement() {
  const { getApiToken } = useAuth();

  return useMutation({
    mutationKey: ['upload-statement'],
    mutationFn: async (variables: { file: File; onUploadProgress?: (evt: AxiosProgressEvent) => void }) => {
      const { file, onUploadProgress } = variables;
      if (!file) throw new Error('No file provided');

      // 1) Auth: get an access token from Auth0
      const token = await getApiToken?.();

      // 2) Build FormData
      const form = new FormData();
      form.append('file', file);

      // 3) POST with Axios; include Authorization header
      const res = await axios.post('http://localhost:8000/statements', form, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        onUploadProgress,
      });

      return res.data; // e.g. { uploadId, status } or parsed payload
    },
  });
}
