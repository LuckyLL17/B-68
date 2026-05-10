/**
 * 搜索历史 - 逻辑 Hook
 * 封装搜索历史的增删查操作，供组件使用
 */

'use client';

import { useCallback } from 'react';
import { useProfileStore } from '@/stores/profile-store';
import { RentType } from '@/lib/types';

export function useSearchHistory() {
    const searchHistory = useProfileStore((s) => s.searchHistory);
    const addSearchRecord = useProfileStore((s) => s.addSearchRecord);
    const removeSearchRecord = useProfileStore((s) => s.removeSearchRecord);
    const clearSearchHistory = useProfileStore((s) => s.clearSearchHistory);

    /** 记录一次搜索 */
    const recordSearch = useCallback(
        (params: { keyword: string; rentType?: RentType; minRent?: number; maxRent?: number }) => {
            addSearchRecord(params);
        },
        [addSearchRecord]
    );

    /** 删除指定搜索记录 */
    const removeRecord = useCallback(
        (searchedAt: number) => {
            removeSearchRecord(searchedAt);
        },
        [removeSearchRecord]
    );

    /** 清空全部搜索历史 */
    const clearAll = useCallback(() => {
        clearSearchHistory();
    }, [clearSearchHistory]);

    return {
        searchHistory,
        recordSearch,
        removeRecord,
        clearAll,
    };
}
