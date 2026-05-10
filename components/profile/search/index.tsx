/**
 * 搜索历史 - 容器组件
 * 负责连接 useSearchHistory（逻辑）与 SearchHistoryUI（展示）
 */

'use client';

import { useRouter } from 'next/navigation';
import { useSearchHistory } from './useSearchHistory';
import SearchHistoryUI from './SearchHistoryUI';
import { SearchHistoryItem } from '@/lib/types';

export default function SearchHistory() {
    const { searchHistory, removeRecord, clearAll } = useSearchHistory();
    const router = useRouter();

    /** 点击搜索历史项，复用搜索条件 */
    const handleItemClick = (item: SearchHistoryItem) => {
        const params = new URLSearchParams();
        if (item.keyword) params.set('keyword', item.keyword);
        if (item.rentType) params.set('rentType', item.rentType);
        if (item.minRent !== undefined) params.set('minRent', String(item.minRent));
        if (item.maxRent !== undefined) params.set('maxRent', String(item.maxRent));
        params.set('page', '1');
        router.push(`/?${params.toString()}`);
    };

    return (
        <SearchHistoryUI
            items={searchHistory}
            onRemove={removeRecord}
            onClearAll={clearAll}
            onItemClick={handleItemClick}
        />
    );
}
