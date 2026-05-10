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

/** 浏览历史记录项 */
export interface BrowsingHistoryItem {
    /** 房源 ID */
    listingId: string;
    /** 房源标题 */
    title: string;
    /** 租金 */
    rent: number;
    /** 地址 */
    address: string;
    /** 租房类型 */
    rentType: RentType;
    /** 封面图 */
    coverImage: string;
    /** 浏览时间戳 */
    viewedAt: number;
}

/** 搜索历史记录项 */
export interface SearchHistoryItem {
    /** 搜索关键词 */
    keyword: string;
    /** 租房类型筛选 */
    rentType?: RentType;
    /** 最低租金 */
    minRent?: number;
    /** 最高租金 */
    maxRent?: number;
    /** 搜索时间戳 */
    searchedAt: number;
}

/** 用户标签定义 */
export interface UserTagDef {
    /** 标签唯一标识 */
    id: string;
    /** 标签显示名称 */
    label: string;
    /** 标签描述说明 */
    description: string;
    /** 标签颜色（Tailwind 色值） */
    color: string;
    /** 标签图标名称 */
    icon: string;
}

export interface ApiError {
    success: false;
    error: string;
}
