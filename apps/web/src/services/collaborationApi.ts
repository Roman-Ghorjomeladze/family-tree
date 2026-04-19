import apiClient from './apiClient';

export interface Collaborator {
  id: string;
  treeId: string;
  userId: string;
  role: string;
  invitedAt: string;
  acceptedAt?: string;
  user: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl?: string;
  };
}

export const collaborationApi = {
  getCollaborators: (treeId: string) =>
    apiClient
      .get<{ data: Collaborator[] }>(`/trees/${treeId}/collaboration/collaborators`)
      .then((r) => r.data.data),

  invite: (treeId: string, userId: string, role: string = 'editor') =>
    apiClient
      .post<{ data: Collaborator }>(`/trees/${treeId}/collaboration/invite`, {
        userId,
        role,
      })
      .then((r) => r.data.data),

  updateRole: (treeId: string, userId: string, role: string) =>
    apiClient
      .patch<{ data: Collaborator }>(`/trees/${treeId}/collaboration/collaborators/${userId}/role`, {
        role,
      })
      .then((r) => r.data.data),

  remove: (treeId: string, userId: string) =>
    apiClient.delete(`/trees/${treeId}/collaboration/collaborators/${userId}`),
};
