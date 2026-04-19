// ========================
// Enums
// ========================
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum Language {
  EN = 'en',
  KA = 'ka',
  RU = 'ru',
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
  SEPIA = 'sepia',
}

export enum TreePrivacy {
  PUBLIC = 'public',
  FAMILY_ONLY = 'family_only',
  PRIVATE = 'private',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
  UNKNOWN = 'unknown',
}

export enum RelationType {
  PARENT = 'parent',
  CHILD = 'child',
  SPOUSE = 'spouse',
  SIBLING = 'sibling',
}

export enum RelationSubType {
  BIOLOGICAL = 'biological',
  ADOPTIVE = 'adoptive',
  STEP = 'step',
  FOSTER = 'foster',
  FULL = 'full',
  HALF = 'half',
}

export enum MarriageStatus {
  MARRIED = 'married',
  DIVORCED = 'divorced',
  WIDOWED = 'widowed',
  SEPARATED = 'separated',
}

export enum RelationRequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
  TRIALING = 'trialing',
}

export enum BlogPostStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum ReactionType {
  LIKE = 'like',
  DISLIKE = 'dislike',
  LOVE = 'love',
  LAUGH = 'laugh',
  INSIGHTFUL = 'insightful',
}

export enum CollaboratorRole {
  VIEWER = 'viewer',
  EDITOR = 'editor',
  ADMIN = 'admin',
}

export enum NotificationType {
  RELATION_REQUEST = 'relation_request',
  REQUEST_ACCEPTED = 'request_accepted',
  REQUEST_REJECTED = 'request_rejected',
  COMMENT = 'comment',
  LIKE = 'like',
  COLLABORATION_INVITE = 'collaboration_invite',
  TREE_UPDATE = 'tree_update',
}

// ========================
// Entity Interfaces
// ========================
export interface IUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  role: UserRole;
  preferredLanguage: Language;
  preferredTheme: Theme;
  isEmailVerified: boolean;
  googleId?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITree {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  privacy: TreePrivacy;
  isEducational: boolean;
  shareToken?: string;
  personCount: number;
  coverImageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITreeCollaborator {
  id: string;
  treeId: string;
  userId: string;
  role: CollaboratorRole;
  invitedAt: string;
  acceptedAt?: string;
}

export interface IPerson {
  id: string;
  treeId: string;
  firstName: string;
  lastName?: string;
  maidenName?: string;
  gender?: Gender;
  birthDate?: string;
  deathDate?: string;
  birthPlace?: string;
  deathPlace?: string;
  isLiving: boolean;
  linkedUserId?: string;
  positionX: number;
  positionY: number;
  createdAt: string;
  updatedAt: string;
}

export interface IPersonProfile {
  id: string;
  neo4jPersonId: string;
  treeId: string;
  biography?: string;
  occupation?: string;
  nationality?: string;
  birthPlaceLat?: number;
  birthPlaceLng?: number;
  deathPlaceLat?: number;
  deathPlaceLng?: number;
  customFields?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface IPersonFact {
  id: string;
  personProfileId: string;
  title: string;
  content: string;
  factDate?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface IPersonEvent {
  id: string;
  personProfileId: string;
  eventType: string;
  eventDate?: string;
  eventPlace?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
}

export interface IRelation {
  id: string;
  treeId: string;
  sourcePersonId: string;
  targetPersonId: string;
  type: RelationType;
  subType?: RelationSubType;
  marriageDate?: string;
  divorceDate?: string;
  marriagePlace?: string;
  marriageStatus?: MarriageStatus;
  createdAt: string;
}

export interface IRelationRequest {
  id: string;
  senderId: string;
  receiverId: string;
  senderPersonId: string;
  receiverPersonId?: string;
  relationType: RelationType;
  message?: string;
  status: RelationRequestStatus;
  respondedAt?: string;
  createdAt: string;
}

export interface IBlogPost {
  id: string;
  authorId: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  status: BlogPostStatus;
  publishedAt?: string;
  viewCount: number;
  likeCount: number;
  dislikeCount: number;
  loveCount: number;
  laughCount: number;
  insightfulCount: number;
  commentCount: number;
  language: Language;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IComment {
  id: string;
  postId: string;
  authorId: string;
  parentId?: string;
  content: string;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IPostReaction {
  id: string;
  postId: string;
  userId: string;
  reactionType: ReactionType;
  createdAt: string;
}

export interface ISubscriptionPlan {
  id: string;
  name: string;
  paddlePriceId?: string;
  maxTrees: number;
  maxPersonsPerTree: number;
  maxUploadSizeMb: number;
  allowsHqImages: boolean;
  allowsExport: boolean;
  allowsCollaboration: boolean;
  priceMonthly?: number;
  priceYearly?: number;
  isActive: boolean;
}

export interface IUserSubscription {
  id: string;
  userId: string;
  planId: string;
  paddleSubscriptionId?: string;
  status: SubscriptionStatus;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IMedia {
  id: string;
  uploaderId: string;
  personProfileId?: string;
  treeId?: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  storagePath: string;
  thumbnailPath?: string;
  width?: number;
  height?: number;
  description?: string;
  isProfilePhoto: boolean;
  createdAt: string;
}

export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message?: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export interface IApiResponse<T> {
  success: boolean;
  data: T;
  meta?: IPaginationMeta;
}

export interface IApiError {
  success: false;
  error: {
    code: string;
    message: string;
    statusCode: number;
  };
}

export interface IPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ICanvasNode {
  id: string;
  type: 'person';
  position: { x: number; y: number };
  data: IPerson & { profilePhotoUrl?: string };
}

export interface ICanvasEdge {
  id: string;
  source: string;
  target: string;
  type: 'relation';
  data: IRelation;
}

export interface ITreeGraph {
  nodes: ICanvasNode[];
  edges: ICanvasEdge[];
}

// ========================
// DTOs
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

export interface CreateRelationDto {
  sourcePersonId: string;
  targetPersonId: string;
  type: RelationType;
  subType?: string;
  marriageDate?: string;
  marriagePlace?: string;
}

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

export interface SendRelationRequestDto {
  receiverId: string;
  senderPersonId: string;
  relationType: RelationType;
  message?: string;
}

export interface PaginationQueryDto {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchQueryDto extends PaginationQueryDto {
  q: string;
  type?: 'persons' | 'trees' | 'posts' | 'all';
}
