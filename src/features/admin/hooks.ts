import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ADMIN_USERS_LIMIT, getAdminGroup, getAdminUsers } from './api';

export function useAdminUsers() {
  return useInfiniteQuery({
    queryKey: ['admin', 'users'],
    queryFn: ({ pageParam }) => getAdminUsers(pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (last) => (last.users.length === ADMIN_USERS_LIMIT ? last.users[last.users.length - 1].id : undefined),
  });
}

export function useAdminGroup(id: number) {
  return useQuery({ queryKey: ['admin', 'groups', id], queryFn: () => getAdminGroup(id) });
}
