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

// 用户标签类型
export type UserTagType =
    | 'FIRST_TIME_BUYER'   // 刚需族
    | 'INVESTOR'           // 投资者
    | 'FAMILY_ORIENTED'    // 家庭导向
    | 'YOUNG_PROFESSIONAL' // 年轻白领
    | 'STUDENT'            // 学生群体
    | 'RENT_STABILIZER'    // 长期租客
    | 'BARGAIN_HUNTER'     // 价格敏感型
    | 'LUXURY_SEEKER'      // 高端追求者
    | 'PET_OWNER'          // 养宠人士
    | 'NEAR_METRO';        // 交通优先

// 用户标签显示名称映射
export const USER_TAG_LABELS: Record<UserTagType, string> = {
    FIRST_TIME_BUYER: '刚需族',
    INVESTOR: '投资者',
    FAMILY_ORIENTED: '家庭导向',
    YOUNG_PROFESSIONAL: '年轻白领',
    STUDENT: '学生群体',
    RENT_STABILIZER: '长期租客',
    BARGAIN_HUNTER: '价格敏感型',
    LUXURY_SEEKER: '高端追求者',
    PET_OWNER: '养宠人士',
    NEAR_METRO: '交通优先',
};

// 浏览历史
export interface ViewHistory {
    id: string;
    userId: string;
    listingId: string;
    listing: Listing;
    viewedAt: string;
}

// 搜索历史
export interface SearchHistory {
    id: string;
    userId: string;
    keyword?: string;
    rentType?: RentType;
    minRent?: number;
    maxRent?: number;
    searchCount: number;
    lastSearchedAt: string;
}

// 用户标签
export interface UserTag {
    id: string;
    userId: string;
    tag: UserTagType;
    confidence: number;
    assignedAt: string;
}

// 用户画像（包含标签和行为统计）
export interface UserProfile {
    user: User;
    tags: UserTag[];
    viewCount: number;
    searchCount: number;
    favoriteRentType?: RentType;
    averageRent?: number;
}

// 记录浏览历史输入
export interface RecordViewInput {
    listingId: string;
}

// 记录搜索历史输入
export interface RecordSearchInput {
    keyword?: string;
    rentType?: RentType;
    minRent?: number;
    maxRent?: number;
}
