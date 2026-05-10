/**
 * 用户标签 - 容器组件
 * 负责连接 useUserTags（逻辑）与 UserTagsUI（展示）
 */

'use client';

import { useUserTags } from './useUserTags';
import UserTagsUI from './UserTagsUI';

export default function UserTags() {
    const { activeTags, allTagsWithStatus } = useUserTags();

    return (
        <UserTagsUI
            activeTags={activeTags}
            allTagsWithStatus={allTagsWithStatus}
        />
    );
}
