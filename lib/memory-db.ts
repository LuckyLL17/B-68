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
    ViewHistory,
    SearchHistory,
    UserTag,
    UserTagType,
} from './types';

// 内存数据存储
class MemoryDB {
  private users: Map<string, UserWithPassword> = new Map();
  private listings: Map<string, Listing> = new Map();
  private viewHistory: Map<string, any> = new Map();
  private searchHistory: Map<string, SearchHistory> = new Map();
  private userTags: Map<string, UserTag> = new Map();
  private userIdCounter = 1;
  private listingIdCounter = 1;
  private viewHistoryIdCounter = 1;
  private searchHistoryIdCounter = 1;
  private userTagIdCounter = 1;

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
      if ('gte' in cond && value < cond.gte) return false;
      
      // lte - 小于等于
      if ('lte' in cond && value > cond.lte) return false;
      
      // gt - 大于
      if ('gt' in cond && value <= cond.gt) return false;
      
      // lt - 小于
      if ('lt' in cond && value >= cond.lt) return false;
      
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

  // ==================== 浏览历史相关操作 ====================

  async createViewHistory(data: { userId: string; listingId: string }): Promise<any> {
    const id = `view_${this.viewHistoryIdCounter++}`;
    const now = new Date().toISOString();
    const record = {
      id,
      userId: data.userId,
      listingId: data.listingId,
      viewedAt: now,
    };
    this.viewHistory.set(id, record);
    return record;
  }

  async updateViewHistory(id: string, data: Partial<any>): Promise<any | null> {
    const record = this.viewHistory.get(id);
    if (!record) return null;

    const updated = {
      ...record,
      ...data,
    };
    this.viewHistory.set(id, updated);
    return updated;
  }

  async findViewHistoryByUserAndListing(userId: string, listingId: string): Promise<any | null> {
    for (const record of this.viewHistory.values()) {
      if (record.userId === userId && record.listingId === listingId) {
        return record;
      }
    }
    return null;
  }

  async findManyViewHistory(options: {
    where?: Record<string, unknown>;
    orderBy?: Record<string, string>;
    skip?: number;
    take?: number;
    include?: Record<string, unknown>;
  } = {}): Promise<any[]> {
    let results = Array.from(this.viewHistory.values());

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

    // 关联查询
    if (options.include?.listing) {
      results = results.map(record => {
        const listing = this.listings.get(record.listingId);
        return {
          ...record,
          listing: listing || null,
        };
      });
    }

    return results;
  }

  async countViewHistory(where?: Record<string, unknown>): Promise<number> {
    if (!where) {
      return this.viewHistory.size;
    }
    return Array.from(this.viewHistory.values()).filter(item =>
      this.matchesWhere(item, where)
    ).length;
  }

  async deleteViewHistory(id: string, userId?: string): Promise<number> {
    if (userId) {
      // 删除指定用户的指定记录
      const record = this.viewHistory.get(id);
      if (record && record.userId === userId) {
        this.viewHistory.delete(id);
        return 1;
      }
      return 0;
    }
    // 清空指定用户的所有记录
    let count = 0;
    for (const [id, record] of this.viewHistory.entries()) {
      if (record.userId === id) {
        this.viewHistory.delete(id);
        count++;
      }
    }
    return count;
  }

  async clearViewHistoryByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, record] of [...this.viewHistory.entries()]) {
      if (record.userId === userId) {
        this.viewHistory.delete(id);
        count++;
      }
    }
    return count;
  }

  // ==================== 搜索历史相关操作 ====================

  async createSearchHistory(data: {
    userId: string;
    keyword?: string;
    rentType?: RentType;
    minRent?: number;
    maxRent?: number;
  }): Promise<SearchHistory> {
    const id = `search_${this.searchHistoryIdCounter++}`;
    const now = new Date().toISOString();
    const record: SearchHistory = {
      id,
      userId: data.userId,
      keyword: data.keyword,
      rentType: data.rentType,
      minRent: data.minRent,
      maxRent: data.maxRent,
      searchCount: 1,
      lastSearchedAt: now,
    };
    this.searchHistory.set(id, record);
    return record;
  }

  async updateSearchHistory(id: string, data: Partial<SearchHistory>): Promise<SearchHistory | null> {
    const record = this.searchHistory.get(id);
    if (!record) return null;

    // 处理 searchCount，确保它是数字而不是对象
    let processedData = { ...data };
    if ('searchCount' in data) {
      if (typeof data.searchCount === 'object' && data.searchCount !== null && 'increment' in data.searchCount) {
        processedData.searchCount = (record.searchCount || 0) + (data.searchCount as any).increment;
      }
    }

    const updated: SearchHistory = {
      ...record,
      ...processedData,
      lastSearchedAt: new Date().toISOString(),
    } as SearchHistory;
    this.searchHistory.set(id, updated);
    return updated;
  }

  async findSearchHistoryByCondition(
    userId: string,
    keyword?: string,
    rentType?: RentType,
    minRent?: number,
    maxRent?: number
  ): Promise<SearchHistory | null> {
    for (const record of this.searchHistory.values()) {
      if (
        record.userId === userId &&
        record.keyword === (keyword || null) &&
        record.rentType === (rentType || null) &&
        record.minRent === (minRent || null) &&
        record.maxRent === (maxRent || null)
      ) {
        return record;
      }
    }
    return null;
  }

  async findManySearchHistory(options: {
    where?: Record<string, unknown>;
    orderBy?: Record<string, string>;
    take?: number;
  } = {}): Promise<SearchHistory[]> {
    let results = Array.from(this.searchHistory.values());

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

    // 限制数量
    if (options.take) {
      results = results.slice(0, options.take);
    }

    return results;
  }

  async countSearchHistory(where?: Record<string, unknown>): Promise<number> {
    if (!where) {
      return this.searchHistory.size;
    }
    return Array.from(this.searchHistory.values()).filter(item =>
      this.matchesWhere(item, where)
    ).length;
  }

  async deleteSearchHistory(id: string, userId?: string): Promise<number> {
    if (userId) {
      const record = this.searchHistory.get(id);
      if (record && record.userId === userId) {
        this.searchHistory.delete(id);
        return 1;
      }
      return 0;
    }
    return this.searchHistory.delete(id) ? 1 : 0;
  }

  async clearSearchHistoryByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, record] of [...this.searchHistory.entries()]) {
      if (record.userId === userId) {
        this.searchHistory.delete(id);
        count++;
      }
    }
    return count;
  }

  // ==================== 用户标签相关操作 ====================

  async createUserTag(data: {
    userId: string;
    tag: UserTagType;
    confidence?: number;
  }): Promise<UserTag> {
    const id = `tag_${this.userTagIdCounter++}`;
    const now = new Date().toISOString();
    const record: UserTag = {
      id,
      userId: data.userId,
      tag: data.tag,
      confidence: data.confidence ?? 1.0,
      assignedAt: now,
    };
    this.userTags.set(id, record);
    return record;
  }

  async updateUserTag(id: string, data: Partial<UserTag>): Promise<UserTag | null> {
    const record = this.userTags.get(id);
    if (!record) return null;

    const updated: UserTag = {
      ...record,
      ...data,
      assignedAt: new Date().toISOString(),
    } as UserTag;
    this.userTags.set(id, updated);
    return updated;
  }

  async findUserTagByUserAndTag(userId: string, tag: UserTagType): Promise<UserTag | null> {
    for (const record of this.userTags.values()) {
      if (record.userId === userId && record.tag === tag) {
        return record;
      }
    }
    return null;
  }

  async findManyUserTags(options: {
    where?: Record<string, unknown>;
    orderBy?: Record<string, string>;
  } = {}): Promise<UserTag[]> {
    let results = Array.from(this.userTags.values());

    // 应用 where 条件
    if (options.where) {
      results = results.filter(item => this.matchesWhere(item, options.where!));
    }

    // 排序
    if (options.orderBy) {
      const [field, order] = Object.entries(options.orderBy)[0];
      results.sort((a: any, b: any) => {
        if (order === 'desc') {
          return b[field] - a[field];
        }
        return a[field] - b[field];
      });
    }

    return results;
  }

  async deleteUserTagByUserAndTag(userId: string, tag: UserTagType): Promise<number> {
    let count = 0;
    for (const [id, record] of [...this.userTags.entries()]) {
      if (record.userId === userId && record.tag === tag) {
        this.userTags.delete(id);
        count++;
      }
    }
    return count;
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
}

// 扩展 User 类型包含密码
interface UserWithPassword extends User {
  password: string;
}

// 单例导出
const memoryDB = new MemoryDB();
export default memoryDB;
