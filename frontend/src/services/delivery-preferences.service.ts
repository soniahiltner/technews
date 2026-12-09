import { api } from "../lib/api";
import {
  deliveryPreferencesSchema,
  type DeliveryPreferences,
} from "../schemas/delivery-preferences";

export const deliveryPreferencesService = {
  async get(signal?: AbortSignal): Promise<DeliveryPreferences> {
    const response = await api.get("/api/preferences/delivery", { signal });
    return deliveryPreferencesSchema.parse(response.data);
  },

  async update(input: {
    frequency: "daily" | "weekly" | "monthly";
    pausedUntil: string | null;
  }): Promise<DeliveryPreferences> {
    const response = await api.put("/api/preferences/delivery", input);
    return deliveryPreferencesSchema.parse(response.data);
  },

  async reactivateDelivery(): Promise<DeliveryPreferences> {
    await api.post("/api/preferences/delivery/reactivate");
    return deliveryPreferencesService.get();
  },
};
