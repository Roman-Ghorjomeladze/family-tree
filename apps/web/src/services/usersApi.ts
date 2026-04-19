import apiClient from './apiClient';

export interface UserSearchResult {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export const usersApi = {
  search: (query: string, limit = 10) =>
    apiClient
      .get<{ data: UserSearchResult[] }>('/users/search', {
        params: { q: query, limit },
      })
      .then((r) => r.data.data),
};
