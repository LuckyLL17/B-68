/**
 * 内存数据库 - 替代 MongoDB/Prisma
 * 数据存储在内存中，服务器重启后数据会丢失
 */

import {
  Role,
  RentType,
  ListingStatus,
  User,
  Listing,
  BrowsingHistory,
  SearchHistory,
  UserProfileTag,
  UserBehaviorStats,
  UserTagType,
} from './types';

// 内存数据存储
class MemoryDB {
  private users: Map<string, UserWithPassword> = new Map();
  private listings: Map<string, Listing> = new Map();
  private browsingHistories: Map<string, any> = new Map();
  private searchHistories: Map<string, any> = new Map();
  private userProfileTags: Map<string, any> = new Map();
  private userBehaviorStatsMap: Map<string, any> = new Map();
  private userIdCounter = 1;
  private listingIdCounter = 1;
  private browsingHistoryIdCounter = 1;
  private searchHistoryIdCounter = 1;
  private userProfileTagIdCounter = 1;
  private userBehaviorStatsIdCounter = 1;

  // ==================== 用户相关操作 ====================

  async createUser(data: { email: string; password: string; nickname: string; role?: Role }): Promise<UserWithPassword> {
    const id = `user_${this.userIdCounter++}`;
    const now = new Date().toISOString();
    const user: UserWithPassword = {
      id,
      email: data.email,
      password: data.password,
      nickname: data.nickname,
      role: data.role || 'USER',
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(id, user);
    return user;
  }

  async findUserByEmail(email: string): Promise<UserWithPassword | null> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  async findUserById(id: string): Promise<UserWithPassword | null> {
    return this.users.get(id) || null;
  }

  async findUniqueUser(where: { email?: string; id?: string }): Promise<UserWithPassword | null> {
    if (where.email) {
      return this.findUserByEmail(where.email);
    }
    if (where.id) {
      return this.findUserById(where.id);
    }
    return null;
  }

  // ==================== 房源相关操作 ====================

  async createListing(data: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>): Promise<Listing> {
    const id = `listing_${this.listingIdCounter++}`;
    const now = new Date().toISOString();
    const listing: Listing = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.listings.set(id, listing);
    return listing;
  }

  async findListingById(id: string): Promise<Listing | null> {
    return this.listings.get(id) || null;
  }

  async findUniqueListing(where: { id?: string }): Promise<Listing | null> {
    if (where.id) {
      return this.findListingById(where.id);
    }
    return null;
  }

  async findManyListings(options: {
    where?: Record<string, unknown>;
    orderBy?: Record<string, string>;
    skip?: number;
    take?: number;
    select?: Record<string, boolean | Record<string, unknown>>;
  } = {}): Promise<Listing[]> {
    let results = Array.from(this.listings.values());

    // 应用 where 条件
    if (options.where) {
      results = results.filter(item => this.matchesWhere(item, options.where!));
    }

    // 排序
    if (options.orderBy) {
      const [field, order] = Object.entries(options.orderBy)[0];
      results.sort((a: any, b: any) => {
        if (order === 'desc') {
          return new Date(b[field]).getTime() - new Date(a[field]).getTime();
        }
        return new Date(a[field]).getTime() - new Date(b[field]).getTime();
      });
    }

    // 分页
    const skip = options.skip || 0;
    const take = options.take || results.length;
    results = results.slice(skip, skip + take);

    return results;
  }

  async countListings(where?: Record<string, unknown>): Promise<number> {
    if (!where) {
      return this.listings.size;
    }
    return Array.from(this.listings.values()).filter(item => 
      this.matchesWhere(item, where)
    ).length;
  }

  async updateListing(id: string, data: Partial<Listing>): Promise<Listing | null> {
    const listing = this.listings.get(id);
    if (!listing) return null;
    
    const updated = {
      ...listing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    this.listings.set(id, updated);
    return updated;
  }

  async deleteListing(id: string): Promise<boolean> {
    return this.listings.delete(id);
  }

  // ==================== 辅助方法 ====================

  private matchesWhere(item: any, where: Record<string, unknown>): boolean {
    for (const [key, condition] of Object.entries(where)) {
      if (key === 'OR' && Array.isArray(condition)) {
        const orConditions = condition as Record<string, unknown>[];
        const matches = orConditions.some(cond => {
          return Object.entries(cond).every(([k, v]) => this.matchesCondition(item[k], v));
        });
        if (!matches) return false;
      } else if (key === 'AND' && Array.isArray(condition)) {
        const andConditions = condition as Record<string, unknown>[];
        const matches = andConditions.every(cond => {
          return Object.entries(cond).every(([k, v]) => this.matchesCondition(item[k], v));
        });
        if (!matches) return false;
      } else {
        if (!this.matchesCondition(item[key], condition)) {
          return false;
        }
      }
    }
    return true;
  }

  private matchesCondition(value: any, condition: unknown): boolean {
    if (condition === undefined || condition === null) {
      return value === condition;
    }

    if (typeof condition === 'object' && condition !== null) {
      const cond = condition as Record<string, unknown>;
      
      // gte - 大于等于
      if ('gte' in cond && value < (cond.gte as number)) return false;
      
      // lte - 小于等于
      if ('lte' in cond && value > (cond.lte as number)) return false;
      
      // gt - 大于
      if ('gt' in cond && value <= (cond.gt as number)) return false;
      
      // lt - 小于
      if ('lt' in cond && value >= (cond.lt as number)) return false;
      
      // contains - 包含（不区分大小写）
      if ('contains' in cond) {
        const strValue = String(value).toLowerCase();
        const strCond = String(cond.contains).toLowerCase();
        if (!strValue.includes(strCond)) return false;
      }
      
      // in - 在数组中
      if ('in' in cond && Array.isArray(cond.in)) {
        if (!cond.in.includes(value)) return false;
      }
      
      return true;
    }

    return value === condition;
  }

  // ==================== 初始化管理员 ====================

  async initAdmin(email: string, password: string, nickname: string): Promise<void> {
    const existing = await this.findUserByEmail(email);
    if (!existing) {
      await this.createUser({
        email,
        password,
        nickname,
        role: 'ADMIN',
      });
      console.log(`[MemoryDB] 管理员账号已创建: ${email}`);
    }
  }

  // ==================== 浏览历史相关操作 ====================

  async createBrowsingHistory(data: any): Promise<any> {
    const id = `browsing_${this.browsingHistoryIdCounter++}`;
    const now = new Date().toISOString();
    const history: any = {
      id,
      userId: data.userId,
      listingId: data.listingId,
      listingTitle: data.listingTitle,
      listingRent: data.listingRent,
      listingAddress: data.listingAddress,
      listingCoverImage: data.listingCoverImage || null,
      viewDuration: data.viewDuration || 0,
      isFavorited: data.isFavorited || false,
      viewedAt: now,
    };
    this.browsingHistories.set(id, history);
    return history;
  }

  async findFirstBrowsingHistory(where: any): Promise<any | null> {
    for (const history of this.browsingHistories.values()) {
      if (this.matchesWhere(history, where)) {
        return history;
      }
    }
    return null;
  }

  async findManyBrowsingHistories(options: {
    where?: any;
    orderBy?: any;
    skip?: number;
    take?: number;
  } = {}): Promise<any[]> {
    let results = Array.from(this.browsingHistories.values());

    if (options.where) {
      results = results.filter(item => this.matchesWhere(item, options.where!));
    }

    if (options.orderBy) {
      const [field, order] = Object.entries(options.orderBy)[0];
      results.sort((a: any, b: any) => {
        if (order === 'desc') {
          return new Date(b[field]).getTime() - new Date(a[field]).getTime();
        }
        return new Date(a[field]).getTime() - new Date(b[field]).getTime();
      });
    }

    const skip = options.skip || 0;
    const take = options.take || results.length;
    results = results.slice(skip, skip + take);

    return results;
  }

  async updateBrowsingHistory(id: string, data: any): Promise<any | null> {
    const history = this.browsingHistories.get(id);
    if (!history) return null;

    const updated = {
      ...history,
      ...data,
    };
    this.browsingHistories.set(id, updated);
    return updated;
  }

  async updateManyBrowsingHistories(where: any, data: any): Promise<{ count: number }> {
    let count = 0;
    for (const [id, history] of this.browsingHistories.entries()) {
      if (this.matchesWhere(history, where)) {
        this.browsingHistories.set(id, { ...history, ...data });
        count++;
      }
    }
    return { count };
  }

  async deleteManyBrowsingHistories(where: any): Promise<{ count: number }> {
    let count = 0;
    for (const [id, history] of this.browsingHistories.entries()) {
      if (this.matchesWhere(history, where)) {
        this.browsingHistories.delete(id);
        count++;
      }
    }
    return { count };
  }

  async countBrowsingHistories(where?: any): Promise<number> {
    if (!where) {
      return this.browsingHistories.size;
    }
    return Array.from(this.browsingHistories.values()).filter(item =>
      this.matchesWhere(item, where)
    ).length;
  }

  // ==================== 搜索历史相关操作 ====================

  async createSearchHistory(data: any): Promise<any> {
    const id = `search_${this.searchHistoryIdCounter++}`;
    const now = new Date().toISOString();
    const history: any = {
      id,
      userId: data.userId,
      keyword: data.keyword || null,
      searchParams: data.searchParams,
      resultCount: data.resultCount || 0,
      searchedAt: now,
    };
    this.searchHistories.set(id, history);
    return history;
  }

  async findManySearchHistories(options: {
    where?: any;
    orderBy?: any;
    skip?: number;
    take?: number;
  } = {}): Promise<any[]> {
    let results = Array.from(this.searchHistories.values());

    if (options.where) {
      results = results.filter(item => this.matchesWhere(item, options.where!));
    }

    if (options.orderBy) {
      const [field, order] = Object.entries(options.orderBy)[0];
      results.sort((a: any, b: any) => {
        if (order === 'desc') {
          return new Date(b[field]).getTime() - new Date(a[field]).getTime();
        }
        return new Date(a[field]).getTime() - new Date(b[field]).getTime();
      });
    }

    const skip = options.skip || 0;
    const take = options.take || results.length;
    results = results.slice(skip, skip + take);

    return results;
  }

  async deleteManySearchHistories(where: any): Promise<{ count: number }> {
    let count = 0;
    for (const [id, history] of this.searchHistories.entries()) {
      if (this.matchesWhere(history, where)) {
        this.searchHistories.delete(id);
        count++;
      }
    }
    return { count };
  }

  async countSearchHistories(where?: any): Promise<number> {
    if (!where) {
      return this.searchHistories.size;
    }
    return Array.from(this.searchHistories.values()).filter(item =>
      this.matchesWhere(item, where)
    ).length;
  }

  // ==================== 用户画像标签相关操作 ====================

  async createUserProfileTag(data: any): Promise<any> {
    const id = `tag_${this.userProfileTagIdCounter++}`;
    const now = new Date().toISOString();
    const tag: any = {
      id,
      userId: data.userId,
      tagName: data.tagName,
      tagType: data.tagType,
      confidence: data.confidence || 50,
      source: data.source || null,
      createdAt: now,
      updatedAt: now,
    };
    this.userProfileTags.set(id, tag);
    return tag;
  }

  async findFirstUserProfileTag(where: any): Promise<any | null> {
    for (const tag of this.userProfileTags.values()) {
      if (this.matchesWhere(tag, where)) {
        return tag;
      }
    }
    return null;
  }

  async findManyUserProfileTags(options: {
    where?: any;
    orderBy?: any;
  } = {}): Promise<any[]> {
    let results = Array.from(this.userProfileTags.values());

    if (options.where) {
      results = results.filter(item => this.matchesWhere(item, options.where!));
    }

    if (options.orderBy) {
      const entries = Object.entries(options.orderBy);
      results.sort((a: any, b: any) => {
        for (const [field, order] of entries) {
          const aVal = a[field];
          const bVal = b[field];
          if (aVal !== bVal) {
            if (order === 'desc') {
              return bVal > aVal ? 1 : -1;
            }
            return aVal > bVal ? 1 : -1;
          }
        }
        return 0;
      });
    }

    return results;
  }

  async updateUserProfileTag(id: string, data: any): Promise<any | null> {
    const tag = this.userProfileTags.get(id);
    if (!tag) return null;

    const updated = {
      ...tag,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    this.userProfileTags.set(id, updated);
    return updated;
  }

  async deleteManyUserProfileTags(where: any): Promise<{ count: number }> {
    let count = 0;
    for (const [id, tag] of this.userProfileTags.entries()) {
      if (this.matchesWhere(tag, where)) {
        this.userProfileTags.delete(id);
        count++;
      }
    }
    return { count };
  }

  // ==================== 用户行为统计相关操作 ====================

  async findUniqueUserBehaviorStats(where: any): Promise<any | null> {
    for (const stats of this.userBehaviorStatsMap.values()) {
      if (stats.userId === where.userId) {
        return stats;
      }
    }
    return null;
  }

  async upsertUserBehaviorStats(userId: string, create: any, update: any): Promise<any> {
    const existing = await this.findUniqueUserBehaviorStats({ userId });

    if (existing) {
      const updated = {
        ...existing,
        ...update,
        updatedAt: new Date().toISOString(),
      };
      this.userBehaviorStatsMap.set(existing.id, updated);
      return updated;
    }

    const id = `stats_${this.userBehaviorStatsIdCounter++}`;
    const now = new Date().toISOString();
    const stats: any = {
      id,
      userId,
      ...create,
      createdAt: now,
      updatedAt: now,
    };
    this.userBehaviorStatsMap.set(id, stats);
    return stats;
  }
}

// 扩展 User 类型包含密码
interface UserWithPassword extends User {
  password: string;
  updatedAt?: string;
}

// 单例导出
const memoryDB = new MemoryDB();
export default memoryDB;
