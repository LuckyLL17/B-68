'use client';

import { useState } from 'react';
import { Sparkles, Info, TrendingUp, Wallet, Target, Heart, Activity } from 'lucide-react';
import { UserProfileTag, UserTagType, TAG_TYPE_CONFIGS } from '@/lib/types';
import { useUserProfile } from '@/hooks/useUserProfile';

interface UserProfileTagsProps {
    /** 标题 */
    title?: string;
}

/**
 * 用户画像标签组件
 * UI 展示层，负责渲染用户画像标签
 */
export default function UserProfileTags({ title = '用户画像' }: UserProfileTagsProps) {
    const { tags, loading } = useUserProfile();
    const [hoveredTag, setHoveredTag] = useState<string | null>(null);

    if (loading && tags.length === 0) {
        return (
            <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <p className="text-center text-slate-500">加载中...</p>
            </div>
        );
    }

    if (tags.length === 0) {
        return (
            <div className="rounded-[28px] border border-white/70 bg-white/92 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                        <Sparkles className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="mt-4 text-slate-500">暂无用户画像</p>
                    <p className="mt-2 text-sm text-slate-400">多浏览和搜索房源，系统会为您生成专属画像</p>
                </div>
            </div>
        );
    }

    const groupedTags = tags.reduce((acc, tag) => {
        if (!acc[tag.tagType]) {
            acc[tag.tagType] = [];
        }
        acc[tag.tagType].push(tag);
        return acc;
    }, {} as Record<UserTagType, UserProfileTag[]>);

    const getTagIcon = (type: UserTagType) => {
        switch (type) {
            case 'DEMAND':
                return <Target className="h-4 w-4" />;
            case 'INVESTMENT':
                return <TrendingUp className="h-4 w-4" />;
            case 'BUDGET':
                return <Wallet className="h-4 w-4" />;
            case 'PREFERENCE':
                return <Heart className="h-4 w-4" />;
            case 'BEHAVIOR':
                return <Activity className="h-4 w-4" />;
            default:
                return <Sparkles className="h-4 w-4" />;
        }
    };

    const getTypeConfig = (type: UserTagType) => {
        return TAG_TYPE_CONFIGS.find(c => c.type === type) || TAG_TYPE_CONFIGS[0];
    };

    return (
        <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-6 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                    <Sparkles className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
            </div>

            <div className="space-y-6">
                {Object.entries(groupedTags).map(([type, typeTags]) => {
                    const config = getTypeConfig(type as UserTagType);
                    return (
                        <div key={type}>
                            <div className="mb-3 flex items-center gap-2">
                                {getTagIcon(type as UserTagType)}
                                <span className="text-sm font-medium text-slate-600">
                                    {config.label}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {typeTags.map((tag) => (
                                    <div
                                        key={tag.id}
                                        className="relative"
                                        onMouseEnter={() => setHoveredTag(tag.id)}
                                        onMouseLeave={() => setHoveredTag(null)}
                                    >
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all cursor-default ${config.color}`}
                                        >
                                            {tag.tagName}
                                            <span className="ml-1 text-xs opacity-70">
                                                {tag.confidence}%
                                            </span>
                                        </span>

                                        {hoveredTag === tag.id && tag.source && (
                                            <div className="absolute bottom-full left-1/2 z-10 mb-2 w-56 -translate-x-1/2 transform rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-lg">
                                                <div className="flex items-start gap-2">
                                                    <Info className="mt-0.5 h-3.5 w-3.5 flex-none text-sky-400" />
                                                    <span>{tag.source}</span>
                                                </div>
                                                <div className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-slate-900" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                <Info className="h-4 w-4 flex-none text-slate-400" />
                <span>标签会根据您的浏览和搜索行为自动更新，置信度越高表示标签越准确</span>
            </div>
        </div>
    );
}
