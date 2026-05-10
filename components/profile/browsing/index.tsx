/**
 * 浏览历史 - 容器组件
 * 负责连接 useBrowsingHistory（逻辑）与 BrowsingHistoryUI（展示）
 */

'use client';

import { useBrowsingHistory } from './useBrowsingHistory';
import BrowsingHistoryUI from './BrowsingHistoryUI';

export default function BrowsingHistory() {
    const { browsingHistory, removeRecord, clearAll } = useBrowsingHistory();

    return (
        <BrowsingHistoryUI
            items={browsingHistory}
            onRemove={removeRecord}
            onClearAll={clearAll}
        />
    );
}
