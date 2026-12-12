import { useQuery } from '@tanstack/react-query';
import { getAccounts } from '../../api/accounts';

export function useAccounts() {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: ({ signal }) => getAccounts(signal),
  });
}