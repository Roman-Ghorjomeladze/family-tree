import apiClient from './apiClient';

export interface Person {
  id: string;
  treeId: string;
  firstName: string;
  lastName?: string;
  maidenName?: string;
  gender?: string;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  isLiving: boolean;
  positionX: number;
  positionY: number;
  createdAt: string;
  updatedAt: string;
  profile?: PersonProfile | null;
}

export interface PersonProfile {
  id: string;
  neo4jPersonId: string;
  treeId: string;
  biography?: string;
  occupation?: string;
  nationality?: string;
  profilePhotoUrl?: string;
  facts?: PersonFact[];
  events?: PersonEvent[];
}

export interface PersonFact {
  id: string;
  personProfileId: string;
  title: string;
  content: string;
  factDate?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PersonEvent {
  id: string;
  personProfileId: string;
  eventType: string;
  eventDate?: string;
  eventPlace?: string;
  description?: string;
}

export interface CreatePersonPayload {
  treeId: string;
  firstName: string;
  lastName?: string;
  maidenName?: string;
  gender?: string;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  isLiving?: boolean;
  biography?: string;
  positionX?: number;
  positionY?: number;
}

export interface UpdatePersonPayload {
  firstName?: string;
  lastName?: string;
  maidenName?: string;
  gender?: string;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  isLiving?: boolean;
  biography?: string;
  occupation?: string;
  nationality?: string;
}

export interface CreateFactPayload {
  title: string;
  content: string;
  factDate?: string;
  sortOrder?: number;
}

export interface UpdateFactPayload {
  title?: string;
  content?: string;
  factDate?: string;
  sortOrder?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const personsApi = {
  getByTree: (treeId: string) =>
    apiClient.get<{ data: Person[] }>(`/persons/tree/${treeId}`).then((r) => r.data.data),

  searchByTree: (treeId: string, query: string, page = 1, limit = 20) =>
    apiClient
      .get<{ data: PaginatedResponse<Person> }>(`/persons/tree/${treeId}/search`, {
        params: { q: query, page, limit },
      })
      .then((r) => r.data.data),

  getById: (id: string) =>
    apiClient.get<{ data: Person }>(`/persons/${id}`).then((r) => r.data.data),

  create: (payload: CreatePersonPayload) =>
    apiClient.post<{ data: Person }>('/persons', payload).then((r) => r.data.data),

  update: (id: string, payload: UpdatePersonPayload) =>
    apiClient.patch<{ data: Person }>(`/persons/${id}`, payload).then((r) => r.data.data),

  updatePosition: (id: string, positionX: number, positionY: number) =>
    apiClient.patch(`/persons/${id}/position`, { positionX, positionY }),

  delete: (id: string) =>
    apiClient.delete(`/persons/${id}`),

  // Facts
  getFacts: (personId: string) =>
    apiClient.get<{ data: PersonFact[] }>(`/persons/${personId}/facts`).then((r) => r.data.data),

  createFact: (personId: string, payload: CreateFactPayload) =>
    apiClient.post<{ data: PersonFact }>(`/persons/${personId}/facts`, payload).then((r) => r.data.data),

  updateFact: (factId: string, payload: UpdateFactPayload) =>
    apiClient.patch<{ data: PersonFact }>(`/persons/facts/${factId}`, payload).then((r) => r.data.data),

  deleteFact: (factId: string) =>
    apiClient.delete(`/persons/facts/${factId}`),
};
