import {
  UserRole,
  Language,
  Theme,
  TreePrivacy,
  Gender,
  RelationType,
  RelationSubType,
  MarriageStatus,
  RelationRequestStatus,
  SubscriptionStatus,
  BlogPostStatus,
  ReactionType,
  CollaboratorRole,
  NotificationType,
} from '../enums';

// ========================
// User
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

// ========================
// Tree
// ========================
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

// ========================
// Person (Neo4j node)
// ========================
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

// ========================
// Person Profile (PostgreSQL)
// ========================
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

// ========================
// Relation (Neo4j edge)
// ========================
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

// ========================
// Relation Request
// ========================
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

// ========================
// Blog
// ========================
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

// ========================
// Subscription
// ========================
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

// ========================
// Media
// ========================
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

// ========================
// Notification
// ========================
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

// ========================
// API Response
// ========================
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

// ========================
// Canvas (React Flow)
// ========================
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
