import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountDeletionService } from "../services/account-deletion.service";

export const accountDeletionQueryKey = ["account-deletion"] as const;

export function useAccountDeletion() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: accountDeletionQueryKey,
    queryFn: ({ signal }) => accountDeletionService.get(signal),
  });
  const mutation = useMutation({
    mutationFn: accountDeletionService.request,
    onSuccess: (data) => {
      queryClient.setQueryData(accountDeletionQueryKey, data);
    },
  });

  return {
    status: query.data ?? null,
    isLoading: query.isLoading,
    isRequesting: mutation.isPending,
    error:
      mutation.error instanceof Error
        ? mutation.error.message
        : query.error instanceof Error
          ? query.error.message
          : "",
    requestDeletion: async () => mutation.mutateAsync(),
  };
}
