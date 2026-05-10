/**
 * 用户标签 - 纯 UI 展示组件
 * 不包含任何业务逻辑，仅负责渲染用户标签
 */

'use client';

import {
    Home,
    TrendingUp,
    Users,
    Building2,
    TrainFront,
    Crown,
    Wallet,
    GraduationCap,
    Flame,
    Tag,
} from 'lucide-react';
import { UserTagDef } from '@/lib/types';

/** 图标名称到组件的映射 */
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
    Home,
    TrendingUp,
    Users,
    Building2,
    TrainFront,
    Crown,
    Wallet,
    GraduationCap,
    Flame,
};

interface UserTagsUIProps {
    /** 当前激活的标签列表 */
    activeTags: UserTagDef[];
    /** 所有标签（含激活状态） */
    allTagsWithStatus: (UserTagDef & { isActive: boolean })[];
}

export default function UserTagsUI({ activeTags, allTagsWithStatus }: UserTagsUIProps) {
    // 没有任何标签时的空状态
    if (activeTags.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-12">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Tag className="h-7 w-7" />
                    </div>
                    <p className="mt-4 text-sm text-slate-400">暂无用户标签</p>
                    <p className="mt-1 text-xs text-slate-300">浏览和搜索房源后会自动生成行为标签</p>
                </div>

                {/* 展示所有可用标签（灰色未激活态） */}
                <div>
                    <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                        可解锁标签
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {allTagsWithStatus.map((tag) => {
                            const Icon = ICON_MAP[tag.icon] || Tag;
                            return (
                                <div
                                    key={tag.id}
                                    className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-400"
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    {tag.label}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* 已激活标签展示 */}
            <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                    已获得标签
                </p>
                <div className="flex flex-wrap gap-3">
                    {activeTags.map((tag) => {
                        const Icon = ICON_MAP[tag.icon] || Tag;
                        return (
                            <div
                                key={tag.id}
                                className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium ${tag.color}`}
                            >
                                <Icon className="h-4 w-4" />
                                {tag.label}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 标签详情说明 */}
            <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                    标签详情
                </p>
                {activeTags.map((tag) => {
                    const Icon = ICON_MAP[tag.icon] || Tag;
                    return (
                        <div
                            key={tag.id}
                            className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3"
                        >
                            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tag.color}`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-700">{tag.label}</p>
                                <p className="mt-0.5 text-xs text-slate-400">{tag.description}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* 未激活标签预览 */}
            {allTagsWithStatus.filter((t) => !t.isActive).length > 0 && (
                <div>
                    <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                        待解锁标签
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {allTagsWithStatus
                            .filter((t) => !t.isActive)
                            .map((tag) => {
                                const Icon = ICON_MAP[tag.icon] || Tag;
                                return (
                                    <div
                                        key={tag.id}
                                        className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-400"
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                        {tag.label}
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}
        </div>
    );
}
