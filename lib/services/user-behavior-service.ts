/**
 * 用户行为分析服务层
 * 负责处理浏览历史、搜索历史、用户标签等用户行为相关的业务逻辑
 */
import prisma from '@/lib/prisma';
import {
    RecordSearchInput,
    UserProfile,
    UserTagType,
} from '@/lib/types';

// ==================== 浏览历史相关 ====================

/**
 * 记录用户浏览历史
 * @param userId 用户ID
 * @param listingId 房源ID
 */
export async function recordViewHistory(userId: string, listingId: string) {
    // 查找是否已有该浏览记录
    const existingView = await prisma.viewHistory.findFirst({
        where: {
            userId,
            listingId,
        },
    });

    if (existingView) {
        // 如果已有记录，更新浏览时间
        return prisma.viewHistory.update({
            where: {
                id: existingView.id,
            },
            data: {
                viewedAt: new Date(),
            },
        });
    }

    // 创建新的浏览记录
    return prisma.viewHistory.create({
        data: {
            userId,
            listingId,
        },
    });
}

/**
 * 获取用户浏览历史列表
 * @param userId 用户ID
 * @param limit 返回条数限制
 * @param offset 分页偏移量
 */
export async function getViewHistory(
    userId: string,
    limit: number = 20,
    offset: number = 0
) {
    const [viewHistory, total] = await Promise.all([
        prisma.viewHistory.findMany({
            where: { userId },
            include: {
                listing: {
                    select: {
                        id: true,
                        title: true,
                        rent: true,
                        address: true,
                        rentType: true,
                        area: true,
                        floor: true,
                        tags: true,
                        images: true,
                    },
                },
            },
            orderBy: { viewedAt: 'desc' },
            take: limit,
            skip: offset,
        }),
        prisma.viewHistory.count({ where: { userId } }),
    ]);

    return {
        viewHistory,
        pagination: {
            page: Math.floor(offset / limit) + 1,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}

/**
 * 删除单条浏览历史
 * @param userId 用户ID
 * @param viewId 浏览记录ID
 */
export async function deleteViewHistory(userId: string, viewId: string) {
    return prisma.viewHistory.deleteMany({
        where: {
            id: viewId,
            userId,
        },
    });
}

/**
 * 清空用户所有浏览历史
 * @param userId 用户ID
 */
export async function clearViewHistory(userId: string) {
    return prisma.viewHistory.deleteMany({
        where: { userId },
    });
}

// ==================== 搜索历史相关 ====================

/**
 * 记录用户搜索历史
 * @param userId 用户ID
 * @param input 搜索条件
 */
export async function recordSearchHistory(
    userId: string,
    input: RecordSearchInput
) {
    // 查找是否存在相似的搜索记录（关键词+租金类型+租金范围相同）
    const existingSearch = await prisma.searchHistory.findFirst({
        where: {
            userId,
            keyword: input.keyword || null,
            rentType: input.rentType || null,
            minRent: input.minRent || null,
            maxRent: input.maxRent || null,
        },
    });

    if (existingSearch) {
        // 如果已有记录，增加搜索次数并更新最后搜索时间
        return prisma.searchHistory.update({
            where: {
                id: existingSearch.id,
            },
            data: {
                searchCount: (existingSearch.searchCount || 0) + 1,
                lastSearchedAt: new Date(),
            },
        });
    }

    // 创建新的搜索记录
    return prisma.searchHistory.create({
        data: {
            userId,
            keyword: input.keyword || null,
            rentType: input.rentType || null,
            minRent: input.minRent || null,
            maxRent: input.maxRent || null,
        },
    });
}

/**
 * 获取用户搜索历史列表
 * @param userId 用户ID
 * @param limit 返回条数限制
 */
export async function getSearchHistory(userId: string, limit: number = 20) {
    return prisma.searchHistory.findMany({
        where: { userId },
        orderBy: { lastSearchedAt: 'desc' },
        take: limit,
    });
}

/**
 * 删除单条搜索历史
 * @param userId 用户ID
 * @param searchId 搜索记录ID
 */
export async function deleteSearchHistory(userId: string, searchId: string) {
    return prisma.searchHistory.deleteMany({
        where: {
            id: searchId,
            userId,
        },
    });
}

/**
 * 清空用户所有搜索历史
 * @param userId 用户ID
 */
export async function clearSearchHistory(userId: string) {
    return prisma.searchHistory.deleteMany({
        where: { userId },
    });
}

// ==================== 用户标签相关 ====================

/**
 * 分析用户行为并更新标签
 * @param userId 用户ID
 */
export async function analyzeAndUpdateUserTags(userId: string) {
    const tagsToAssign: { tag: UserTagType; confidence: number }[] = [];

    // 获取用户浏览历史进行分析
    const viewHistory = await prisma.viewHistory.findMany({
        where: { userId },
        include: { listing: true },
        take: 50,
        orderBy: { viewedAt: 'desc' },
    });

    if (viewHistory.length === 0) {
        return { assigned: [] };
    }

    const viewedListings = viewHistory.map((vh) => vh.listing);

    // 分析租金偏好
    const rents = viewedListings.map((l) => l.rent).filter((r): r is number => r !== null);
    const avgRent = rents.length > 0 ? rents.reduce((a, b) => a + b, 0) / rents.length : 0;

    // 分析租房类型偏好
    const wholeRentCount = viewedListings.filter((l) => l.rentType === 'WHOLE').length;
    const sharedRentCount = viewedListings.filter((l) => l.rentType === 'SHARED').length;

    // 分析标签偏好
    const allTags = viewedListings.flatMap((l) => l.tags || []);
    const tagFrequency: Record<string, number> = {};
    allTags.forEach((tag) => {
        tagFrequency[tag] = (tagFrequency[tag] || 0) + 1;
    });

    // 根据浏览数量判断用户活跃度
    const viewCount = viewHistory.length;

    // 规则1：浏览低价位房源多 -> 价格敏感型/刚需族
    if (avgRent > 0 && avgRent < 2000) {
        tagsToAssign.push({ tag: 'BARGAIN_HUNTER', confidence: 0.8 });
    }

    // 规则2：浏览高价位房源多 -> 高端追求者
    if (avgRent > 8000) {
        tagsToAssign.push({ tag: 'LUXURY_SEEKER', confidence: 0.7 });
    }

    // 规则3：偏好整租 -> 可能是家庭或刚需族
    if (wholeRentCount > sharedRentCount && wholeRentCount > 3) {
        tagsToAssign.push({ tag: 'FAMILY_ORIENTED', confidence: 0.6 });
        tagsToAssign.push({ tag: 'FIRST_TIME_BUYER', confidence: 0.5 });
    }

    // 规则4：偏好合租 -> 可能是年轻白领或学生
    if (sharedRentCount > wholeRentCount && sharedRentCount > 3) {
        tagsToAssign.push({ tag: 'YOUNG_PROFESSIONAL', confidence: 0.6 });
        tagsToAssign.push({ tag: 'STUDENT', confidence: 0.4 });
    }

    // 规则5：频繁浏览（大量历史记录）-> 投资者或长期租客
    if (viewCount > 30) {
        tagsToAssign.push({ tag: 'INVESTOR', confidence: 0.6 });
    }

    if (viewCount > 10 && viewCount <= 30) {
        tagsToAssign.push({ tag: 'RENT_STABILIZER', confidence: 0.5 });
    }

    // 规则6：经常看近地铁标签的房源 -> 交通优先
    if ((tagFrequency['近地铁'] || 0) > 2) {
        tagsToAssign.push({ tag: 'NEAR_METRO', confidence: 0.7 });
    }

    // 规则7：经常看可养宠标签的房源 -> 养宠人士
    if ((tagFrequency['可养宠'] || 0) > 1) {
        tagsToAssign.push({ tag: 'PET_OWNER', confidence: 0.8 });
    }

    // 批量更新或创建标签
    const results = [];
    for (const { tag, confidence } of tagsToAssign) {
        const existingTag = await prisma.userTag.findUnique({
            where: {
                userId_tag: { userId, tag },
            },
        });

        if (existingTag) {
            // 更新置信度（取平均值，偏向新的置信度）
            const newConfidence = (existingTag.confidence + confidence) / 2;
            results.push(
                await prisma.userTag.update({
                    where: { id: existingTag.id },
                    data: {
                        confidence: Math.min(newConfidence + 0.1, 1.0),
                        assignedAt: new Date(),
                    },
                })
            );
        } else {
            results.push(
                await prisma.userTag.create({
                    data: {
                        userId,
                        tag,
                        confidence,
                    },
                })
            );
        }
    }

    return { assigned: results };
}

/**
 * 获取用户的所有标签
 * @param userId 用户ID
 */
export async function getUserTags(userId: string) {
    return prisma.userTag.findMany({
        where: { userId },
        orderBy: { confidence: 'desc' },
    });
}

/**
 * 移除用户标签
 * @param userId 用户ID
 * @param tag 标签类型
 */
export async function removeUserTag(userId: string, tag: UserTagType) {
    return prisma.userTag.deleteMany({
        where: {
            userId,
            tag,
        },
    });
}

// ==================== 用户画像 ====================

/**
 * 获取用户完整画像
 * @param userId 用户ID
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            nickname: true,
            role: true,
            createdAt: true,
        },
    });

    if (!user) {
        return null;
    }

    // 并行获取各项数据
    const [tags, viewCount, searchCount, viewHistory] = await Promise.all([
        getUserTags(userId),
        prisma.viewHistory.count({ where: { userId } }),
        prisma.searchHistory.count({ where: { userId } }),
        prisma.viewHistory.findMany({
            where: { userId },
            include: { listing: true },
            take: 50,
        }),
    ]);

    // 计算偏好租房类型和平均租金
    const viewedListings = viewHistory.map((vh) => vh.listing);
    const rents = viewedListings.map((l) => l.rent).filter((r): r is number => r !== null);
    const averageRent = rents.length > 0
        ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length)
        : undefined;

    // 找出最喜欢的租房类型
    const typeCount: Record<string, number> = {};
    viewedListings.forEach((l) => {
        if (l.rentType) {
            typeCount[l.rentType] = (typeCount[l.rentType] || 0) + 1;
        }
    });
    const favoriteRentType = Object.entries(typeCount).sort((a, b) => b[1] - a[1])[0]?.[0] as
        | 'WHOLE'
        | 'SHARED'
        | undefined;

    return {
        user: {
            id: user.id as string,
            email: user.email as string,
            nickname: user.nickname as string,
            role: user.role as any,
            createdAt: typeof user.createdAt === 'string'
                ? user.createdAt
                : new Date(user.createdAt as unknown as Date).toISOString(),
        },
        tags,
        viewCount,
        searchCount,
        favoriteRentType,
        averageRent,
    };
}
