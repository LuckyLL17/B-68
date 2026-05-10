/**
 * 用户画像状态管理
 * 管理浏览历史、搜索历史、用户标签三大模块
 * 所有业务逻辑集中在此 store，UI 组件仅负责展示
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BrowsingHistoryItem, SearchHistoryItem, UserTagDef, RentType, Listing } from '@/lib/types';

/** 浏览历史上限 */
const MAX_BROWSING_HISTORY = 50;
/** 搜索历史上限 */
const MAX_SEARCH_HISTORY = 30;

/**
 * 全量用户标签定义表
 * 每个标签对应一套自动判定规则，在 computeUserTags 中执行
 */
export const USER_TAG_DEFINITIONS: UserTagDef[] = [
    {
        id: 'gangxuzhu',
        label: '刚需族',
        description: '频繁浏览中低价位房源，价格敏感度高',
        color: 'bg-sky-100 text-sky-700 border-sky-200',
        icon: 'Home',
    },
    {
        id: 'touzizhe',
        label: '投资者',
        description: '偏好高价位整租房源，关注核心地段',
        color: 'bg-amber-100 text-amber-700 border-amber-200',
        icon: 'TrendingUp',
    },
    {
        id: 'hezuolover',
        label: '合租达人',
        description: '多次搜索或浏览合租房源',
        color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        icon: 'Users',
    },
    {
        id: 'zhengzupianhao',
        label: '整租偏好',
        description: '多次搜索或浏览整租房源',
        color: 'bg-purple-100 text-purple-700 border-purple-200',
        icon: 'Building2',
    },
    {
        id: 'ditiesu',
        label: '地铁速通',
        description: '搜索或浏览的房源多含"地铁"相关标签',
        color: 'bg-rose-100 text-rose-700 border-rose-200',
        icon: 'TrainFront',
    },
    {
        id: 'haohuaxuangshou',
        label: '豪华选手',
        description: '频繁浏览高租金房源（≥5000元/月）',
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: 'Crown',
    },
    {
        id: 'dijiazhisha',
        label: '低价之友',
        description: '频繁浏览低租金房源（≤1500元/月）',
        color: 'bg-teal-100 text-teal-700 border-teal-200',
        icon: 'Wallet',
    },
    {
        id: 'xueqinqux',
        label: '学区关注',
        description: '搜索或浏览的房源多含"学区""学校"相关标签',
        color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        icon: 'GraduationCap',
    },
    {
        id: 'huopixuanze',
        label: '活跃用户',
        description: '近期搜索和浏览行为非常频繁',
        color: 'bg-orange-100 text-orange-700 border-orange-200',
        icon: 'Flame',
    },
];

/** Store 状态接口 */
interface ProfileState {
    /** 浏览历史列表 */
    browsingHistory: BrowsingHistoryItem[];
    /** 搜索历史列表 */
    searchHistory: SearchHistoryItem[];
    /** 当前用户标签 ID 集合 */
    userTagIds: string[];

    /** 添加浏览记录 */
    addBrowsingRecord: (listing: Listing) => void;
    /** 删除单条浏览记录 */
    removeBrowsingRecord: (listingId: string) => void;
    /** 清空浏览历史 */
    clearBrowsingHistory: () => void;

    /** 添加搜索记录 */
    addSearchRecord: (params: { keyword: string; rentType?: RentType; minRent?: number; maxRent?: number }) => void;
    /** 删除单条搜索记录 */
    removeSearchRecord: (searchedAt: number) => void;
    /** 清空搜索历史 */
    clearSearchHistory: () => void;

    /** 重新计算用户标签（核心逻辑） */
    computeUserTags: () => void;

    /** 重置全部画像数据 */
    clearAllProfileData: () => void;
}

export const useProfileStore = create<ProfileState>()(
    persist(
        (set, get) => ({
            browsingHistory: [],
            searchHistory: [],
            userTagIds: [],

            // ==================== 浏览历史操作 ====================

            addBrowsingRecord: (listing) => {
                set((state) => {
                    // 去重：若已有该房源，先移除旧记录
                    const filtered = state.browsingHistory.filter(
                        (item) => item.listingId !== listing.id
                    );

                    // 构造新的浏览记录
                    const newRecord: BrowsingHistoryItem = {
                        listingId: listing.id,
                        title: listing.title,
                        rent: listing.rent,
                        address: listing.address,
                        rentType: listing.rentType,
                        coverImage: listing.images?.[0] || '',
                        viewedAt: Date.now(),
                    };

                    // 添加到头部，超出上限则裁剪
                    const updated = [newRecord, ...filtered].slice(0, MAX_BROWSING_HISTORY);

                    return { browsingHistory: updated };
                });

                // 浏览记录变化后重新计算标签
                get().computeUserTags();
            },

            removeBrowsingRecord: (listingId) => {
                set((state) => ({
                    browsingHistory: state.browsingHistory.filter(
                        (item) => item.listingId !== listingId
                    ),
                }));
                get().computeUserTags();
            },

            clearBrowsingHistory: () => {
                set({ browsingHistory: [] });
                get().computeUserTags();
            },

            // ==================== 搜索历史操作 ====================

            addSearchRecord: ({ keyword, rentType, minRent, maxRent }) => {
                // 空关键词不记录
                if (!keyword?.trim()) return;

                set((state) => {
                    // 去重：相同关键词+筛选条件视为重复
                    const filtered = state.searchHistory.filter((item) => {
                        const isSameKeyword = item.keyword === keyword.trim();
                        const isSameRentType = item.rentType === rentType;
                        const isSameMinRent = item.minRent === minRent;
                        const isSameMaxRent = item.maxRent === maxRent;
                        return !(isSameKeyword && isSameRentType && isSameMinRent && isSameMaxRent);
                    });

                    const newRecord: SearchHistoryItem = {
                        keyword: keyword.trim(),
                        rentType,
                        minRent,
                        maxRent,
                        searchedAt: Date.now(),
                    };

                    const updated = [newRecord, ...filtered].slice(0, MAX_SEARCH_HISTORY);

                    return { searchHistory: updated };
                });

                get().computeUserTags();
            },

            removeSearchRecord: (searchedAt) => {
                set((state) => ({
                    searchHistory: state.searchHistory.filter(
                        (item) => item.searchedAt !== searchedAt
                    ),
                }));
                get().computeUserTags();
            },

            clearSearchHistory: () => {
                set({ searchHistory: [] });
                get().computeUserTags();
            },

            // ==================== 用户标签计算 ====================

            computeUserTags: () => {
                const { browsingHistory, searchHistory } = get();
                const tagIds: string[] = [];

                // 统计浏览中的整租/合租次数
                const wholeCount = browsingHistory.filter(
                    (item) => item.rentType === 'WHOLE'
                ).length;
                const sharedCount = browsingHistory.filter(
                    (item) => item.rentType === 'SHARED'
                ).length;

                // 统计搜索中的整租/合租次数
                const searchWholeCount = searchHistory.filter(
                    (item) => item.rentType === 'WHOLE'
                ).length;
                const searchSharedCount = searchHistory.filter(
                    (item) => item.rentType === 'SHARED'
                ).length;

                // 统计浏览中的租金分布
                const rents = browsingHistory.map((item) => item.rent);
                const avgRent = rents.length > 0
                    ? rents.reduce((sum, r) => sum + r, 0) / rents.length
                    : 0;
                const lowRentCount = rents.filter((r) => r <= 1500).length;
                const highRentCount = rents.filter((r) => r >= 5000).length;

                // 规则1：刚需族 — 平均浏览租金 ≤ 3000 且浏览 ≥ 3 次
                if (rents.length >= 3 && avgRent <= 3000) {
                    tagIds.push('gangxuzhu');
                }

                // 规则2：投资者 — 浏览高租金房源 ≥ 3 次或搜索指定高租金
                if (highRentCount >= 3) {
                    tagIds.push('touzizhe');
                }
                // 搜索中设定 maxRent ≥ 5000 也算投资者倾向
                const searchHighRent = searchHistory.filter(
                    (item) => item.maxRent !== undefined && item.maxRent >= 5000
                ).length;
                if (searchHighRent >= 2) {
                    if (!tagIds.includes('touzizhe')) tagIds.push('touzizhe');
                }

                // 规则3：合租达人 — 合租浏览+搜索合计 ≥ 3 次
                if (sharedCount + searchSharedCount >= 3) {
                    tagIds.push('hezuolover');
                }

                // 规则4：整租偏好 — 整租浏览+搜索合计 ≥ 3 次
                if (wholeCount + searchWholeCount >= 3) {
                    tagIds.push('zhengzupianhao');
                }

                // 规则5：地铁速通 — 浏览或搜索中含"地铁"关键词 ≥ 2 次
                const metroKeywordCount = searchHistory.filter(
                    (item) => item.keyword.includes('地铁')
                ).length;
                if (metroKeywordCount >= 2) {
                    tagIds.push('ditiesu');
                }

                // 规则6：豪华选手 — 浏览高租金房源 ≥ 4 次
                if (highRentCount >= 4) {
                    tagIds.push('haohuaxuangshou');
                }

                // 规则7：低价之友 — 浏览低租金房源 ≥ 4 次
                if (lowRentCount >= 4) {
                    tagIds.push('dijiazhisha');
                }

                // 规则8：学区关注 — 搜索中含"学区""学校"关键词
                const schoolKeywordCount = searchHistory.filter(
                    (item) => item.keyword.includes('学区') || item.keyword.includes('学校')
                ).length;
                if (schoolKeywordCount >= 2) {
                    tagIds.push('xueqinqux');
                }

                // 规则9：活跃用户 — 近7天浏览+搜索合计 ≥ 10 次
                const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
                const recentBrowsing = browsingHistory.filter(
                    (item) => item.viewedAt >= sevenDaysAgo
                ).length;
                const recentSearch = searchHistory.filter(
                    (item) => item.searchedAt >= sevenDaysAgo
                ).length;
                if (recentBrowsing + recentSearch >= 10) {
                    tagIds.push('huopixuanze');
                }

                set({ userTagIds: tagIds });
            },

            // ==================== 重置全部 ====================

            clearAllProfileData: () => {
                set({
                    browsingHistory: [],
                    searchHistory: [],
                    userTagIds: [],
                });
            },
        }),
        {
            name: 'profile-storage',
        }
    )
);
