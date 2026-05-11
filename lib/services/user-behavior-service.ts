import prisma from '@/lib/prisma';
import {
    CreateBrowsingHistoryInput,
    CreateSearchHistoryInput,
    ListingQuery,
    UserTagType,
} from '@/lib/types';

/**
 * 用户行为分析服务
 * 处理浏览历史、搜索历史、用户画像标签等功能
 */

// ==================== 浏览历史相关方法 ====================

/**
 * 创建浏览历史记录
 * @param userId 用户ID
 * @param data 浏览历史数据
 */
export async function createBrowsingHistory(userId: string, data: CreateBrowsingHistoryInput) {
    // 检查是否已存在相同的浏览记录（同一用户同一房源）
    const existingHistories = await prisma.browsingHistory.findMany({
        where: {
            userId,
            listingId: data.listingId,
        },
        orderBy: {
            viewedAt: 'desc',
        },
        take: 1,
    });
    const existingHistory = existingHistories.length > 0 ? existingHistories[0] : null;

    let browsingHistory;

    if (existingHistory) {
        // 如果存在，更新浏览时间
        browsingHistory = await prisma.browsingHistory.update({
            where: { id: existingHistory.id },
            data: {
                viewedAt: new Date(),
            },
        });
    } else {
        // 如果不存在，创建新记录
        browsingHistory = await prisma.browsingHistory.create({
            data: {
                userId,
                ...data,
            },
        });
    }

    // 更新用户行为统计并分析标签
    void updateBehaviorStatsAndAnalyzeTags(userId);

    return browsingHistory;
}

/**
 * 获取用户浏览历史列表
 * @param userId 用户ID
 * @param page 页码
 * @param limit 每页数量
 */
export async function getBrowsingHistories(userId: string, page = 1, limit = 20) {
    const [histories, total] = await Promise.all([
        prisma.browsingHistory.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.browsingHistory.count({ where: { userId } }),
    ]);

    return {
        histories,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}

/**
 * 更新浏览历史（如浏览时长、收藏状态）
 * @param historyId 浏览记录ID
 * @param userId 用户ID（用于验证）
 * @param data 更新数据
 */
export async function updateBrowsingHistory(
    historyId: string,
    userId: string,
    data: { viewDuration?: number; isFavorited?: boolean }
) {
    return prisma.browsingHistory.updateMany({
        where: {
            id: historyId,
            userId,
        },
        data,
    });
}

/**
 * 删除浏览历史记录
 * @param historyId 浏览记录ID
 * @param userId 用户ID（用于验证）
 */
export async function deleteBrowsingHistory(historyId: string, userId: string) {
    return prisma.browsingHistory.deleteMany({
        where: {
            id: historyId,
            userId,
        },
    });
}

/**
 * 清空用户所有浏览历史
 * @param userId 用户ID
 */
export async function clearBrowsingHistories(userId: string) {
    return prisma.browsingHistory.deleteMany({
        where: { userId },
    });
}

// ==================== 搜索历史相关方法 ====================

/**
 * 创建搜索历史记录
 * @param userId 用户ID
 * @param data 搜索历史数据
 */
export async function createSearchHistory(userId: string, data: CreateSearchHistoryInput) {
    const searchHistory = await prisma.searchHistory.create({
        data: {
            userId,
            keyword: data.keyword,
            searchParams: data.searchParams as any,
            resultCount: data.resultCount,
        },
    });

    // 更新用户行为统计并分析标签
    void updateBehaviorStatsAndAnalyzeTags(userId);

    return searchHistory;
}

/**
 * 获取用户搜索历史列表
 * @param userId 用户ID
 * @param page 页码
 * @param limit 每页数量
 */
export async function getSearchHistories(userId: string, page = 1, limit = 20) {
    const [histories, total] = await Promise.all([
        prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { searchedAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.searchHistory.count({ where: { userId } }),
    ]);

    return {
        histories,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}

/**
 * 删除搜索历史记录
 * @param historyId 搜索记录ID
 * @param userId 用户ID（用于验证）
 */
export async function deleteSearchHistory(historyId: string, userId: string) {
    return prisma.searchHistory.deleteMany({
        where: {
            id: historyId,
            userId,
        },
    });
}

/**
 * 清空用户所有搜索历史
 * @param userId 用户ID
 */
export async function clearSearchHistories(userId: string) {
    return prisma.searchHistory.deleteMany({
        where: { userId },
    });
}

// ==================== 用户画像标签相关方法 ====================

/**
 * 获取用户所有画像标签
 * @param userId 用户ID
 */
export async function getUserProfileTags(userId: string) {
    return prisma.userProfileTag.findMany({
        where: { userId },
        orderBy: [
            { tagType: 'asc' },
            { confidence: 'desc' },
        ],
    });
}

/**
 * 为用户添加标签
 * @param userId 用户ID
 * @param tagName 标签名称
 * @param tagType 标签类型
 * @param confidence 置信度
 * @param source 标签来源描述
 */
export async function addUserTag(
    userId: string,
    tagName: string,
    tagType: UserTagType,
    confidence = 50,
    source?: string
) {
    // 检查是否已存在相同标签
    const existingTag = await prisma.userProfileTag.findFirst({
        where: {
            userId,
            tagName,
            tagType,
        },
    });

    if (existingTag) {
        // 更新置信度
        return prisma.userProfileTag.update({
            where: { id: existingTag.id },
            data: {
                confidence: Math.min(100, existingTag.confidence + 10),
                source,
            },
        });
    }

    // 创建新标签
    return prisma.userProfileTag.create({
        data: {
            userId,
            tagName,
            tagType,
            confidence,
            source,
        },
    });
}

/**
 * 删除用户标签
 * @param tagId 标签ID
 * @param userId 用户ID（用于验证）
 */
export async function removeUserTag(tagId: string, userId: string) {
    return prisma.userProfileTag.deleteMany({
        where: {
            id: tagId,
            userId,
        },
    });
}

// ==================== 用户行为统计与标签分析 ====================

/**
 * 更新用户行为统计并分析生成标签
 * @param userId 用户ID
 */
export async function updateBehaviorStatsAndAnalyzeTags(userId: string) {
    // 获取用户所有浏览历史和搜索历史
    const [browsingHistories, searchHistories] = await Promise.all([
        prisma.browsingHistory.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' },
            take: 50,
        }),
        prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { searchedAt: 'desc' },
            take: 20,
        }),
    ]);

    // 计算统计数据
    const totalBrowsed = browsingHistories.length;
    const totalSearches = searchHistories.length;

    // 计算平均浏览时长
    const totalDuration = browsingHistories.reduce((sum: number, h: any) => sum + h.viewDuration, 0);
    const avgViewDuration = totalBrowsed > 0 ? totalDuration / totalBrowsed : 0;

    // 分析预算偏好
    const rents = browsingHistories.map((h: any) => h.listingRent);
    const minBudget = rents.length > 0 ? Math.min(...rents) : null;
    const maxBudget = rents.length > 0 ? Math.max(...rents) : null;
    const avgBudget = rents.length > 0 ? rents.reduce((a: number, b: number) => a + b, 0) / rents.length : null;

    // 分析区域偏好（从地址中提取区域信息）
    const locationMap = new Map<string, number>();
    browsingHistories.forEach((h: any) => {
        const location = extractLocation(h.listingAddress);
        if (location) {
            locationMap.set(location, (locationMap.get(location) || 0) + 1);
        }
    });
    const preferredLocations = Array.from(locationMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([loc]) => loc);

    // 更新或创建行为统计
    await prisma.userBehaviorStats.upsert({
        where: { userId },
        update: {
            totalBrowsed,
            avgViewDuration,
            totalSearches,
            minBudget,
            maxBudget,
            avgBudget,
            preferredLocations,
            lastActiveAt: new Date(),
        },
        create: {
            userId,
            totalBrowsed,
            avgViewDuration,
            totalSearches,
            minBudget,
            maxBudget,
            avgBudget,
            preferredLocations,
        },
    });

    // 分析并生成用户标签
    await analyzeAndGenerateTags(userId, browsingHistories, searchHistories);
}

/**
 * 分析用户行为并生成画像标签
 * @param userId 用户ID
 * @param browsingHistories 浏览历史
 * @param searchHistories 搜索历史
 */
async function analyzeAndGenerateTags(
    userId: string,
    browsingHistories: any[],
    searchHistories: any[]
) {
    const tagsToAdd: Array<{
        tagName: string;
        tagType: UserTagType;
        confidence: number;
        source: string;
    }> = [];

    // 1. 分析预算等级标签
    const rents = browsingHistories.map((h: any) => h.listingRent);
    if (rents.length >= 3) {
        const avgRent = rents.reduce((a: number, b: number) => a + b, 0) / rents.length;
        if (avgRent < 2000) {
            tagsToAdd.push({
                tagName: '经济型租客',
                tagType: 'BUDGET',
                confidence: Math.min(90, 50 + rents.length * 5),
                source: `基于${rents.length}次浏览，平均租金${Math.round(avgRent)}元`,
            });
        } else if (avgRent >= 2000 && avgRent < 5000) {
            tagsToAdd.push({
                tagName: '品质追求者',
                tagType: 'BUDGET',
                confidence: Math.min(90, 50 + rents.length * 5),
                source: `基于${rents.length}次浏览，平均租金${Math.round(avgRent)}元`,
            });
        } else {
            tagsToAdd.push({
                tagName: '轻奢型租客',
                tagType: 'BUDGET',
                confidence: Math.min(90, 50 + rents.length * 5),
                source: `基于${rents.length}次浏览，平均租金${Math.round(avgRent)}元`,
            });
        }
    }

    // 2. 分析需求类型标签
    if (browsingHistories.length >= 5) {
        // 高频浏览且有搜索行为 -> 刚需族
        if (searchHistories.length >= 3) {
            tagsToAdd.push({
                tagName: '刚需族',
                tagType: 'DEMAND',
                confidence: Math.min(95, 40 + browsingHistories.length * 5 + searchHistories.length * 3),
                source: `活跃用户，${browsingHistories.length}次浏览 + ${searchHistories.length}次搜索`,
            });
        }
        // 浏览大量房源 -> 改善型需求
        if (browsingHistories.length >= 10) {
            tagsToAdd.push({
                tagName: '改善型需求',
                tagType: 'DEMAND',
                confidence: Math.min(85, 30 + browsingHistories.length * 3),
                source: `浏览房源数量较多（${browsingHistories.length}套），可能在寻找更优质的房源`,
            });
        }
    }

    // 3. 分析投资倾向标签
    // 注：这里简化处理，实际可根据浏览的房源类型、价格波动关注等判断
    if (searchHistories.some((h: any) => {
        const params = h.searchParams as ListingQuery;
        return params.minRent && params.maxRent && params.maxRent - params.minRent > 3000;
    })) {
        tagsToAdd.push({
            tagName: '投资者',
            tagType: 'INVESTMENT',
            confidence: 60,
            source: '搜索时关注较大的价格区间，可能在进行投资对比',
        });
    } else if (browsingHistories.length >= 3) {
        tagsToAdd.push({
            tagName: '自住型',
            tagType: 'INVESTMENT',
            confidence: 70,
            source: '浏览行为符合自住需求特征',
        });
    }

    // 4. 分析行为特征标签
    if (browsingHistories.length >= 10) {
        tagsToAdd.push({
            tagName: '活跃用户',
            tagType: 'BEHAVIOR',
            confidence: Math.min(95, 50 + browsingHistories.length * 3),
            source: `累计浏览${browsingHistories.length}套房源`,
        });
    }

    const avgDuration = browsingHistories.length > 0
        ? browsingHistories.reduce((sum: number, h: any) => sum + h.viewDuration, 0) / browsingHistories.length
        : 0;

    if (avgDuration > 60 && browsingHistories.length >= 3) {
        tagsToAdd.push({
            tagName: '谨慎决策者',
            tagType: 'BEHAVIOR',
            confidence: Math.min(85, 40 + Math.floor(avgDuration / 30) * 10),
            source: `平均浏览时长${Math.round(avgDuration)}秒，决策较为谨慎`,
        });
    }

    // 批量添加标签
    for (const tag of tagsToAdd) {
        await addUserTag(userId, tag.tagName, tag.tagType, tag.confidence, tag.source);
    }
}

/**
 * 从地址中提取区域信息（简化实现）
 * @param address 完整地址
 */
function extractLocation(address: string): string | null {
    // 简单的地址提取逻辑，实际项目中可以使用地址解析服务
    if (!address) return null;

    // 提取常见区域关键词
    const patterns = [
        /(.+?)区/, // 提取XX区
        /(.+?)街道/, // 提取XX街道
        /(.+?)镇/, // 提取XX镇
    ];

    for (const pattern of patterns) {
        const match = address.match(pattern);
        if (match && match[1]) {
            return match[1] + (address.includes('区') ? '区' : '');
        }
    }

    // 如果没有匹配到，返回地址前几个字
    return address.length > 4 ? address.substring(0, 4) : address;
}

// ==================== 用户完整画像 ====================

/**
 * 获取用户完整画像数据
 * @param userId 用户ID
 */
export async function getUserProfile(userId: string) {
    const [tags, behaviorStats, recentBrowsing, recentSearches] = await Promise.all([
        getUserProfileTags(userId),
        prisma.userBehaviorStats.findUnique({ where: { userId } }),
        prisma.browsingHistory.findMany({
            where: { userId },
            orderBy: { viewedAt: 'desc' },
            take: 10,
        }),
        prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { searchedAt: 'desc' },
            take: 10,
        }),
    ]);

    return {
        tags,
        behaviorStats,
        recentBrowsing,
        recentSearches,
    };
}
