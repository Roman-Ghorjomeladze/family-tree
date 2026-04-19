import apiClient from './apiClient';

export interface Tree {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  privacy: string;
  isEducational: boolean;
  shareToken?: string;
  personCount: number;
  coverImageUrl?: string;
  createdAt: string;
  updatedAt: string;
  owner?: { id: string; displayName: string; avatarUrl?: string };
}

export interface CreateTreePayload {
  name: string;
  description?: string;
  privacy?: string;
  isEducational?: boolean;
}

export interface UpdateTreePayload {
  name?: string;
  description?: string;
  privacy?: string;
}

export const treesApi = {
  list: () => apiClient.get<{ data: Tree[] }>('/trees').then((r) => r.data.data),

  getPublic: (page = 1, limit = 20) =>
    apiClient.get<{ data: { trees: Tree[]; meta: any } }>('/trees/public', { params: { page, limit } }).then((r) => r.data.data),

  getEducational: () =>
    apiClient.get<{ data: Tree[] }>('/trees/educational').then((r) => r.data.data),

  getById: (id: string) =>
    apiClient.get<{ data: Tree }>(`/trees/${id}`).then((r) => r.data.data),

  getByShareToken: (token: string) =>
    apiClient.get<{ data: Tree }>(`/trees/shared/${token}`).then((r) => r.data.data),

  create: (payload: CreateTreePayload) =>
    apiClient.post<{ data: Tree }>('/trees', payload).then((r) => r.data.data),

  update: (id: string, payload: UpdateTreePayload) =>
    apiClient.patch<{ data: Tree }>(`/trees/${id}`, payload).then((r) => r.data.data),

  delete: (id: string) =>
    apiClient.delete(`/trees/${id}`),

  generateShareToken: (id: string) =>
    apiClient.post<{ data: { shareToken: string } }>(`/trees/${id}/share-token`).then((r) => r.data.data),

  revokeShareToken: (id: string) =>
    apiClient.delete(`/trees/${id}/share-token`),

  getFavorites: () =>
    apiClient.get<{ data: Tree[] }>('/trees/favorites').then((r) => r.data.data),

  addFavorite: (id: string) =>
    apiClient.post(`/trees/favorites/${id}`),

  removeFavorite: (id: string) =>
    apiClient.delete(`/trees/favorites/${id}`),
};
