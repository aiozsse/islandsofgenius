import useSWR from 'swr';

import fetcher from '@/libs/fetcher';
import useCurrentUser from './useCurrentUser';

const usePosts = (userId?: string) => {
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();

  const url = userId
    ? `/api/posts?userId=${userId}`
    : '/api/posts';

  const { data, error, isLoading, mutate } = useSWR(
    !isUserLoading && currentUser ? url : null,
    fetcher
  );

  return {
    data,
    error,
    isLoading: isUserLoading || isLoading,
    mutate
  };
};

export default usePosts;

/*import useSWR from 'swr';

import fetcher from '@/libs/fetcher';

const usePosts = (userId?: string) => {
  const url = userId ? `/api/posts?userId=${userId}` : '/api/posts';
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  return {
    data,
    error,
    isLoading,
    mutate
  }
};

export default usePosts;*/