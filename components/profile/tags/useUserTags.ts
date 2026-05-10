/**
 * 用户标签 - 逻辑 Hook
 * 封装用户标签的查询与定义匹配操作
 */

'use client';

import { useMemo } from 'react';
import { useProfileStore, USER_TAG_DEFINITIONS } from '@/stores/profile-store';
import { UserTagDef } from '@/lib/types';

export function useUserTags() {
    const userTagIds = useProfileStore((s) => s.userTagIds);
    const computeUserTags = useProfileStore((s) => s.computeUserTags);

    /** 根据标签 ID 列表获取完整的标签定义 */
    const activeTags: UserTagDef[] = useMemo(() => {
        return userTagIds
            .map((id) => USER_TAG_DEFINITIONS.find((def) => def.id === id))
            .filter((def): def is UserTagDef => def !== undefined);
    }, [userTagIds]);

    /** 获取所有可用标签定义（含激活状态） */
    const allTagsWithStatus = useMemo(() => {
        return USER_TAG_DEFINITIONS.map((def) => ({
            ...def,
            isActive: userTagIds.includes(def.id),
        }));
    }, [userTagIds]);

    return {
        activeTags,
        allTagsWithStatus,
        computeUserTags,
    };
}
