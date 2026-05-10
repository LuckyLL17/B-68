/**
 * 用户画像面板 - 主组件
 * 整合浏览历史、搜索历史、用户标签三个子模块
 */

'use client';

import { useState } from 'react';
import { Clock, Eye, Search, Tag, Trash2 } from 'lucide-react';
import BrowsingHistory from './browsing';
import SearchHistory from './search';
import UserTags from './tags';
import { useProfileStore } from '@/stores/profile-store';

/** Tab 选项定义 */
const TABS = [
    { id: 'browsing', label: '浏览历史', icon: Eye },
    { id: 'search', label: '搜索历史', icon: Search },
    { id: 'tags', label: '用户标签', icon: Tag },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function ProfilePanel() {
    const [activeTab, setActiveTab] = useState<TabId>('browsing');
    const clearAllProfileData = useProfileStore((s) => s.clearAllProfileData);
    const browsingHistory = useProfileStore((s) => s.browsingHistory);
    const searchHistory = useProfileStore((s) => s.searchHistory);
    const userTagIds = useProfileStore((s) => s.userTagIds);

    // 判断是否有任何数据
    const hasAnyData =
        browsingHistory.length > 0 ||
        searchHistory.length > 0 ||
        userTagIds.length > 0;

    return (
        <div className="space-y-6">
            {/* 面板头部 */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg">
                        <Clock className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                            用户画像与行为分析
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            基于你的浏览和搜索行为，自动分析偏好并生成标签
                        </p>
                    </div>
                </div>
                {hasAnyData && (
                    <button
                        onClick={clearAllProfileData}
                        className="btn btn-secondary flex items-center gap-2 text-sm"
                    >
                        <Trash2 className="h-4 w-4" />
                        重置全部
                    </button>
                )}
            </div>

            {/* 数据概览 */}
            {hasAnyData && (
                <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-[24px] border border-slate-200 bg-white/90 px-5 py-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
                        <div className="text-xs uppercase tracking-[0.15em] text-sky-600">浏览</div>
                        <div className="mt-2 text-2xl font-semibold text-slate-950">
                            {browsingHistory.length}
                        </div>
                    </div>
                    <div className="rounded-[24px] border border-slate-200 bg-white/90 px-5 py-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
                        <div className="text-xs uppercase tracking-[0.15em] text-amber-600">搜索</div>
                        <div className="mt-2 text-2xl font-semibold text-slate-950">
                            {searchHistory.length}
                        </div>
                    </div>
                    <div className="rounded-[24px] border border-slate-200 bg-white/90 px-5 py-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
                        <div className="text-xs uppercase tracking-[0.15em] text-emerald-600">标签</div>
                        <div className="mt-2 text-2xl font-semibold text-slate-950">
                            {userTagIds.length}
                        </div>
                    </div>
                </div>
            )}

            {/* Tab 切换 */}
            <div className="flex gap-2 rounded-[20px] border border-slate-200 bg-white/80 p-1.5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                isActive
                                    ? 'bg-slate-950 text-white shadow-[0_8px_30px_rgba(15,23,42,0.2)]'
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab 内容区 */}
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
                {activeTab === 'browsing' && <BrowsingHistory />}
                {activeTab === 'search' && <SearchHistory />}
                {activeTab === 'tags' && <UserTags />}
            </div>
        </div>
    );
}
