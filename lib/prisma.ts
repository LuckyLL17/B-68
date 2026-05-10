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

      // 如果需要选择特定字段
      if (select) {
        return selectFields(userWithoutPassword, select);
      }

      return userWithoutPassword;
    },
    findFirst: async ({ where }: { where: { email?: string; id?: string } }) => {
      const user = await memoryDB.findUniqueUser(where);
      if (!user) return null;
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    },
    create: async ({ data }: { data: any }) => {
      const user = await memoryDB.createUser(data);
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    },
    count: async () => {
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

  // 浏览历史
  viewHistory: {
    findFirst: async (options: {
      where?: Record<string, unknown>;
    } = {}) => {
      const results = await memoryDB.findManyViewHistory({ ...options, take: 1 });
      return results[0] || null;
    },

    findMany: async (options: {
      where?: Record<string, unknown>;
      orderBy?: Record<string, string>;
      skip?: number;
      take?: number;
      include?: Record<string, unknown>;
    } = {}) => {
      return memoryDB.findManyViewHistory(options);
    },

    create: async ({ data }: { data: any }) => {
      return memoryDB.createViewHistory(data);
    },

    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      return memoryDB.updateViewHistory(where.id, data);
    },

    deleteMany: async ({ where }: { where: { id?: string; userId?: string } }) => {
      if (where.id && where.userId) {
        const count = await memoryDB.deleteViewHistory(where.id, where.userId);
        return { count };
      }
      if (where.userId) {
        const count = await memoryDB.clearViewHistoryByUserId(where.userId);
        return { count };
      }
      return { count: 0 };
    },

    count: async (args?: { where?: Record<string, unknown> }) => {
      return memoryDB.countViewHistory(args?.where);
    },
  },

  // 搜索历史
  searchHistory: {
    findFirst: async (options: {
      where?: Record<string, unknown>;
    } = {}) => {
      const results = await memoryDB.findManySearchHistory({ ...options, take: 1 });
      return results[0] || null;
    },

    findMany: async (options: {
      where?: Record<string, unknown>;
      orderBy?: Record<string, string>;
      take?: number;
    } = {}) => {
      return memoryDB.findManySearchHistory(options);
    },

    create: async ({ data }: { data: any }) => {
      return memoryDB.createSearchHistory(data);
    },

    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      return memoryDB.updateSearchHistory(where.id, data);
    },

    deleteMany: async ({ where }: { where: { id?: string; userId?: string } }) => {
      if (where.id && where.userId) {
        const count = await memoryDB.deleteSearchHistory(where.id, where.userId);
        return { count };
      }
      if (where.userId) {
        const count = await memoryDB.clearSearchHistoryByUserId(where.userId);
        return { count };
      }
      return { count: 0 };
    },

    count: async (args?: { where?: Record<string, unknown> }) => {
      return memoryDB.countSearchHistory(args?.where);
    },
  },

  // 用户标签
  userTag: {
    findUnique: async (options: {
      where: { userId_tag?: { userId: string; tag: string }; id?: string };
    }) => {
      if (options.where.userId_tag) {
        return memoryDB.findUserTagByUserAndTag(
          options.where.userId_tag.userId,
          options.where.userId_tag.tag as any
        );
      }
      return null;
    },

    findMany: async (options: {
      where?: Record<string, unknown>;
      orderBy?: Record<string, string>;
    } = {}) => {
      return memoryDB.findManyUserTags(options);
    },

    create: async ({ data }: { data: any }) => {
      return memoryDB.createUserTag(data);
    },

    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      return memoryDB.updateUserTag(where.id, data);
    },

    deleteMany: async ({ where }: { where: { userId?: string; tag?: string } }) => {
      if (where.userId && where.tag) {
        const count = await memoryDB.deleteUserTagByUserAndTag(where.userId, where.tag as any);
        return { count };
      }
      return { count: 0 };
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
