import { api } from "../lib/api";

export type AccountDeletionStatus = {
  deleted: boolean;
  requestedAt: string | null;
  purgesAt: string | null;
};

export const accountDeletionService = {
  async get(signal?: AbortSignal): Promise<AccountDeletionStatus> {
    const response = await api.get<AccountDeletionStatus>(
      "/api/account/deletion",
      { signal },
    );
    return response.data;
  },

  async request(): Promise<AccountDeletionStatus> {
    const response = await api.post<AccountDeletionStatus>(
      "/api/account/deletion",
      { confirmation: "DELETE" },
    );
    return response.data;
  },
};
