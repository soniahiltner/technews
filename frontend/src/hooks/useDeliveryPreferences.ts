import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deliveryPreferencesService } from "../services/delivery-preferences.service";

export const deliveryPreferencesQueryKey = [
  "delivery-preferences",
] as const;

export function useDeliveryPreferences(frequency: "daily" | "weekly" | "monthly") {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: deliveryPreferencesQueryKey,
    queryFn: ({ signal }) => deliveryPreferencesService.get(signal),
  });

  const mutation = useMutation({
    mutationFn: deliveryPreferencesService.update,
    onSuccess: (data) => {
      queryClient.setQueryData(deliveryPreferencesQueryKey, data);
    },
  });

  async function pauseUntil(value: string) {
    await mutation.mutateAsync({
      frequency,
      pausedUntil: new Date(value).toISOString(),
    });
  }

  async function reactivate() {
    const data =
      await deliveryPreferencesService.reactivateDelivery();
    queryClient.setQueryData(deliveryPreferencesQueryKey, data);
  }

  return {
    preferences: query.data ?? null,
    isLoading: query.isLoading,
    isSaving: mutation.isPending,
    error:
      mutation.error instanceof Error
        ? mutation.error.message
        : query.error instanceof Error
          ? query.error.message
          : "",
    pauseUntil,
    reactivate,
  };
}
