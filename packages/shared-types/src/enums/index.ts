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
