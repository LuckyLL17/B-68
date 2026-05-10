/**
 * 浏览历史 - 逻辑 Hook
 * 封装浏览历史的增删查操作，供组件使用
 */

'use client';

import { useCallback } from 'react';
import { useProfileStore } from '@/stores/profile-store';
import { Listing } from '@/lib/types';

export function useBrowsingHistory() {
    const browsingHistory = useProfileStore((s) => s.browsingHistory);
    const addBrowsingRecord = useProfileStore((s) => s.addBrowsingRecord);
    const removeBrowsingRecord = useProfileStore((s) => s.removeBrowsingRecord);
    const clearBrowsingHistory = useProfileStore((s) => s.clearBrowsingHistory);

    /** 记录一次房源浏览 */
    const recordBrowsing = useCallback(
        (listing: Listing) => {
            addBrowsingRecord(listing);
        },
        [addBrowsingRecord]
    );

    /** 删除指定浏览记录 */
    const removeRecord = useCallback(
        (listingId: string) => {
            removeBrowsingRecord(listingId);
        },
        [removeBrowsingRecord]
    );

    /** 清空全部浏览历史 */
    const clearAll = useCallback(() => {
        clearBrowsingHistory();
    }, [clearBrowsingHistory]);

    return {
        browsingHistory,
        recordBrowsing,
        removeRecord,
        clearAll,
    };
}
