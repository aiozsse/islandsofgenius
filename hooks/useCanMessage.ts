import useSWR from "swr";

import fetcher from "@/libs/fetcher";

const useCanMessage = (userId?: string) => {
  const { data, error, isLoading, mutate } = useSWR(
    userId ? `/api/messages/can-message?userId=${userId}` : null,
    fetcher
  );

  return {
    canMessage: data?.canMessage || false,
    isLoading,
    error,
    mutate,
  };
};

export default useCanMessage;