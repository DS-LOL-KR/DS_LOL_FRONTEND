import { useInfiniteQuery } from '@tanstack/react-query';
import { ADMIN_USERS_LIMIT, getAdminUsers } from './api';

export function useAdminUsers() {
  return useInfiniteQuery({
    queryKey: ['admin', 'users'],
    queryFn: ({ pageParam }) => getAdminUsers(pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (last) => (last.users.length === ADMIN_USERS_LIMIT ? last.users[last.users.length - 1].id : undefined),
  });
}
