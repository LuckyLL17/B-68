/**
 * Prisma 客户端适配器 - 使用内存数据库替代 MongoDB
 * 保持与原有 Prisma API 兼容，方便后续切换回真实数据库
 */
import memoryDB from './memory-db';

// 模拟 Prisma 的查询结果选择器
function selectFields<T extends Record<string, any>>(
  data: T,
  select?: Record<string, boolean | Record<string, unknown>>
): Partial<T> {
  if (!select) return data;
  
  const result: Partial<T> = {};
  for (const [key, value] of Object.entries(select)) {
    if (value === true) {
      (result as any)[key] = data[key];
    } else if (typeof value === 'object' && value !== null && data[key]) {
      // 处理关联字段
      if (Array.isArray(data[key])) {
        (result as any)[key] = data[key].map((item: any) => 
          selectFields(item, value as Record<string, boolean>)
        );
      } else {
        (result as any)[key] = selectFields(data[key], value as Record<string, boolean>);
      }
    }
  }
  return result;
}

// 模拟 Prisma Client API
export const prisma = {
  user: {
    findUnique: async ({ where, select }: { where: { email?: string; id?: string }; select?: any }) => {
      const user = await memoryDB.findUniqueUser(where);
      if (!user) return null;
      const { password, ...userWithoutPassword } = user;
      return select ? selectFields(userWithoutPassword, select) : userWithoutPassword;
    },
    findFirst: async ({ where, select }: { where: { email?: string; id?: string }; select?: any }) => {
      const user = await memoryDB.findUniqueUser(where);
      if (!user) return null;
      const { password, ...userWithoutPassword } = user;
      return select ? selectFields(userWithoutPassword, select) : userWithoutPassword;
    },
    create: async ({ data }: { data: any }) => {
      const user = await memoryDB.createUser(data);
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    },
    count: async () => {
      // 简化实现
      return 0;
    },
  },
  
  listing: {
    findUnique: async ({ where, select }: { where: { id: string }; select?: any }) => {
      const listing = await memoryDB.findUniqueListing(where);
      if (!listing) return null;
      
      // 添加 author 关联
      if (select?.author) {
        const author = await memoryDB.findUserById(listing.authorId);
        if (author) {
          const { password, ...authorWithoutPassword } = author;
          (listing as any).author = authorWithoutPassword;
        }
      }
      
      return select ? selectFields(listing, select) : listing;
    },
    
    findMany: async (options: {
      where?: Record<string, unknown>;
      orderBy?: Record<string, string>;
      skip?: number;
      take?: number;
      select?: any;
    } = {}) => {
      let listings = await memoryDB.findManyListings(options);
      
      // 处理 select 中的 author 关联
      if (options.select?.author) {
        listings = await Promise.all(listings.map(async (listing) => {
          const author = await memoryDB.findUserById(listing.authorId);
          if (author) {
            const { password, ...authorWithoutPassword } = author;
            (listing as any).author = authorWithoutPassword;
          }
          return listing;
        }));
      }
      
      return listings.map(l => options.select ? selectFields(l, options.select) : l);
    },
    
    create: async ({ data, select }: { data: any; select?: any }) => {
      const listing = await memoryDB.createListing(data);
      return select ? selectFields(listing, select) : listing;
    },
    
    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      const listing = await memoryDB.updateListing(where.id, data);
      return listing;
    },
    
    delete: async ({ where }: { where: { id: string } }) => {
      const success = await memoryDB.deleteListing(where.id);
      return success ? { id: where.id } : null;
    },
    
    count: async (args?: { where?: Record<string, unknown> }) => {
      return memoryDB.countListings(args?.where);
    },
  },
  
  // 浏览历史模拟
  browsingHistory: {
    findFirst: async ({ where }: { where: any }) => {
      return memoryDB.findFirstBrowsingHistory(where);
    },
    findMany: async ({ where, orderBy, skip, take }: any = {}) => {
      return memoryDB.findManyBrowsingHistories({ where, orderBy, skip, take });
    },
    create: async ({ data }: { data: any }) => {
      return memoryDB.createBrowsingHistory(data);
    },
    update: async ({ where, data }: { where: any; data: any }) => {
      return memoryDB.updateBrowsingHistory(where.id, data);
    },
    updateMany: async ({ where, data }: { where: any; data: any }) => {
      return memoryDB.updateManyBrowsingHistories(where, data);
    },
    deleteMany: async ({ where }: { where: any }) => {
      return memoryDB.deleteManyBrowsingHistories(where);
    },
    count: async ({ where }: { where?: any } = {}) => {
      return memoryDB.countBrowsingHistories(where);
    },
  },

  // 搜索历史模拟
  searchHistory: {
    findMany: async ({ where, orderBy, skip, take }: any = {}) => {
      return memoryDB.findManySearchHistories({ where, orderBy, skip, take });
    },
    create: async ({ data }: { data: any }) => {
      return memoryDB.createSearchHistory(data);
    },
    deleteMany: async ({ where }: { where: any }) => {
      return memoryDB.deleteManySearchHistories(where);
    },
    count: async ({ where }: { where?: any } = {}) => {
      return memoryDB.countSearchHistories(where);
    },
  },

  // 用户画像标签模拟
  userProfileTag: {
    findMany: async ({ where, orderBy }: any = {}) => {
      return memoryDB.findManyUserProfileTags({ where, orderBy });
    },
    findFirst: async ({ where }: { where: any }) => {
      return memoryDB.findFirstUserProfileTag(where);
    },
    create: async ({ data }: { data: any }) => {
      return memoryDB.createUserProfileTag(data);
    },
    update: async ({ where, data }: { where: any; data: any }) => {
      return memoryDB.updateUserProfileTag(where.id, data);
    },
    deleteMany: async ({ where }: { where: any }) => {
      return memoryDB.deleteManyUserProfileTags(where);
    },
  },

  // 用户行为统计模拟
  userBehaviorStats: {
    findUnique: async ({ where }: { where: any }) => {
      return memoryDB.findUniqueUserBehaviorStats(where);
    },
    upsert: async ({ where, create, update }: { where: any; create: any; update: any }) => {
      return memoryDB.upsertUserBehaviorStats(where.userId, create, update);
    },
  },

  // 模拟 $transaction
  $transaction: async <T>(promises: Promise<T>[]): Promise<T[]> => {
    return Promise.all(promises);
  },
  
  // 模拟 $connect/$disconnect（空实现）
  $connect: async () => {},
  $disconnect: async () => {},
};

// 为了兼容原有代码，提供默认导出
export default prisma;

// 重新导出 memoryDB 以便需要时直接使用
export { memoryDB };
