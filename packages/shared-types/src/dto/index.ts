import { Gender, TreePrivacy, Language, RelationType, BlogPostStatus, ReactionType } from '../enums';

// ========================
// Auth DTOs
// ========================
export interface RegisterDto {
  email: string;
  password: string;
  displayName: string;
  preferredLanguage?: Language;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthTokensDto {
  accessToken: string;
  refreshToken: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  password: string;
}

// ========================
// Tree DTOs
// ========================
export interface CreateTreeDto {
  name: string;
  description?: string;
  privacy: TreePrivacy;
  isEducational?: boolean;
}

export interface UpdateTreeDto {
  name?: string;
  description?: string;
  privacy?: TreePrivacy;
}

// ========================
// Person DTOs
// ========================
export interface CreatePersonDto {
  treeId: string;
  firstName: string;
  lastName?: string;
  maidenName?: string;
  gender?: Gender;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  isLiving?: boolean;
  biography?: string;
  positionX?: number;
  positionY?: number;
}

export interface UpdatePersonDto {
  firstName?: string;
  lastName?: string;
  maidenName?: string;
  gender?: Gender;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  isLiving?: boolean;
  biography?: string;
}

export interface UpdatePersonPositionDto {
  positionX: number;
  positionY: number;
}

// ========================
// Relation DTOs
// ========================
export interface CreateRelationDto {
  sourcePersonId: string;
  targetPersonId: string;
  type: RelationType;
  subType?: string;
  marriageDate?: string;
  marriagePlace?: string;
}

// ========================
// Person Fact DTOs
// ========================
export interface CreatePersonFactDto {
  title: string;
  content: string;
  factDate?: string;
  sortOrder?: number;
}

export interface UpdatePersonFactDto {
  title?: string;
  content?: string;
  factDate?: string;
  sortOrder?: number;
}

// ========================
// Blog DTOs
// ========================
export interface CreateBlogPostDto {
  title: string;
  content: string;
  excerpt?: string;
  status?: BlogPostStatus;
  tags?: string[];
  language?: Language;
}

export interface UpdateBlogPostDto {
  title?: string;
  content?: string;
  excerpt?: string;
  status?: BlogPostStatus;
  tags?: string[];
}

export interface CreateCommentDto {
  content: string;
  parentId?: string;
}

export interface ReactToPostDto {
  reactionType: ReactionType;
}

// ========================
// Relation Request DTOs
// ========================
export interface SendRelationRequestDto {
  receiverId: string;
  senderPersonId: string;
  relationType: RelationType;
  message?: string;
}

// ========================
// Pagination
// ========================
export interface PaginationQueryDto {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ========================
// Search
// ========================
export interface SearchQueryDto extends PaginationQueryDto {
  q: string;
  type?: 'persons' | 'trees' | 'posts' | 'all';
}
