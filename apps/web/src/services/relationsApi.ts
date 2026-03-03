import apiClient from './apiClient';

export interface Relation {
  id: string;
  treeId: string;
  sourcePersonId: string;
  targetPersonId: string;
  type: string;
  subType?: string;
  marriageDate?: string;
  marriagePlace?: string;
  createdAt: string;
}

export interface CreateRelationPayload {
  treeId: string;
  sourcePersonId: string;
  targetPersonId: string;
  type: string;
  subType?: string;
  marriageDate?: string;
  marriagePlace?: string;
}

export const relationsApi = {
  getByTree: (treeId: string) =>
    apiClient.get<{ data: Relation[] }>(`/relations/tree/${treeId}`).then((r) => r.data.data),

  create: (payload: CreateRelationPayload) =>
    apiClient.post<{ data: Relation }>('/relations', payload).then((r) => r.data.data),

  delete: (id: string) =>
    apiClient.delete(`/relations/${id}`),
};
