/**
 * 类型定义文件
 */

export type Role = 'USER' | 'ADMIN';

export interface User {
    id: string;
    email: string;
    nickname: string;
    role: Role;
    createdAt?: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    email: string;
    password: string;
    nickname: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export type RentType = 'WHOLE' | 'SHARED';
export type ListingStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Listing {
    id: string;
    title: string;
    rent: number;
    address: string;
    rentType: RentType;
    area?: number;
    floor?: string;
    tags: string[];
    description?: string;
    contactPhone?: string;
    images: string[];
    status: ListingStatus;
    rejectReason?: string;
    authorId: string;
    author?: {
        id: string;
        nickname: string;
        email?: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface CreateListingInput {
    title: string;
    rent: number;
    address: string;
    rentType: RentType;
    area?: number;
    floor?: string;
    tags?: string[];
    description?: string;
    contactPhone: string;
    images?: string[];
}

export interface UpdateListingInput extends Partial<CreateListingInput> { }

export interface ListingQuery {
    page?: number;
    limit?: number;
    rentType?: RentType;
    minRent?: number;
    maxRent?: number;
    keyword?: string;
}

export interface ReviewInput {
    status: 'APPROVED' | 'REJECTED';
    rejectReason?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: PaginationInfo;
}

export interface PaginationInfo {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ApiError {
    success: false;
    error: string;
}

// ==================== 用户行为分析相关类型 ====================

/**
 * 浏览历史类型
 * 记录用户浏览过的房源信息
 */
export interface BrowsingHistory {
    id: string;
    userId: string;
    listingId: string;
    listingTitle: string;
    listingRent: number;
    listingAddress: string;
    listingCoverImage?: string;
    viewDuration: number;
    isFavorited: boolean;
    viewedAt: string;
}

/**
 * 创建浏览历史请求参数
 */
export interface CreateBrowsingHistoryInput {
    listingId: string;
    listingTitle: string;
    listingRent: number;
    listingAddress: string;
    listingCoverImage?: string;
}

/**
 * 更新浏览历史请求参数
 */
export interface UpdateBrowsingHistoryInput {
    viewDuration?: number;
    isFavorited?: boolean;
}

/**
 * 搜索历史类型
 * 记录用户的搜索条件
 */
export interface SearchHistory {
    id: string;
    userId: string;
    keyword?: string;
    searchParams: ListingQuery;
    resultCount: number;
    searchedAt: string;
}

/**
 * 创建搜索历史请求参数
 */
export interface CreateSearchHistoryInput {
    keyword?: string;
    searchParams: ListingQuery;
    resultCount: number;
}

/**
 * 用户标签类型枚举
 */
export type UserTagType = 'DEMAND' | 'INVESTMENT' | 'BUDGET' | 'PREFERENCE' | 'BEHAVIOR';

/**
 * 用户画像标签类型
 * 根据用户行为自动生成的标签
 */
export interface UserProfileTag {
    id: string;
    userId: string;
    tagName: string;
    tagType: UserTagType;
    confidence: number;
    source?: string;
    createdAt: string;
    updatedAt: string;
}

/**
 * 用户行为统计类型
 * 聚合用户的行为数据，用于画像分析
 */
export interface UserBehaviorStats {
    id: string;
    userId: string;
    totalBrowsed: number;
    avgViewDuration: number;
    totalSearches: number;
    minBudget?: number;
    maxBudget?: number;
    avgBudget?: number;
    preferredMinArea?: number;
    preferredMaxArea?: number;
    preferredRentType?: string;
    preferredLocations: string[];
    lastActiveAt: string;
    updatedAt: string;
}

/**
 * 用户完整画像数据
 * 包含标签、统计数据、浏览和搜索历史
 */
export interface UserProfile {
    tags: UserProfileTag[];
    behaviorStats: UserBehaviorStats | null;
    recentBrowsing: BrowsingHistory[];
    recentSearches: SearchHistory[];
}

/**
 * 标签类型配置
 */
export interface TagTypeConfig {
    type: UserTagType;
    label: string;
    color: string;
}

/**
 * 预设标签配置
 */
export const TAG_TYPE_CONFIGS: TagTypeConfig[] = [
    { type: 'DEMAND', label: '需求类型', color: 'bg-blue-100 text-blue-700' },
    { type: 'INVESTMENT', label: '投资倾向', color: 'bg-emerald-100 text-emerald-700' },
    { type: 'BUDGET', label: '预算等级', color: 'bg-amber-100 text-amber-700' },
    { type: 'PREFERENCE', label: '偏好类型', color: 'bg-purple-100 text-purple-700' },
    { type: 'BEHAVIOR', label: '行为特征', color: 'bg-rose-100 text-rose-700' },
];
