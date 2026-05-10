/**
 * 用户画像卡片组件 - UI 展示层
 * 负责展示用户画像信息、行为统计和标签
 */
import {
    User,
    Eye,
    Search,
    TrendingUp,
    Home,
    Wallet,
    X,
    RefreshCw,
} from 'lucide-react';
import {
    UserProfile,
    UserTag,
    USER_TAG_LABELS,
    UserTagType,
    RentType,
} from '@/lib/types';

interface UserProfileCardProps {
    profile: UserProfile | null;
    loading: boolean;
    onAnalyze: () => void;
    onRemoveTag: (tag: UserTagType) => void;
    analyzing: boolean;
}

// 辅助函数：获取租房类型显示文本
function getRentTypeText(type: RentType | undefined) {
    if (type === 'WHOLE') return '整租';
    if (type === 'SHARED') return '合租';
    return '--';
}

// 获取标签对应的颜色
function getTagColor(tag: UserTagType): string {
    const colorMap: Record<UserTagType, string> = {
        FIRST_TIME_BUYER: 'bg-sky-100 text-sky-700 border-sky-200',
        INVESTOR: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        FAMILY_ORIENTED: 'bg-rose-100 text-rose-700 border-rose-200',
        YOUNG_PROFESSIONAL: 'bg-violet-100 text-violet-700 border-violet-200',
        STUDENT: 'bg-amber-100 text-amber-700 border-amber-200',
        RENT_STABILIZER: 'bg-teal-100 text-teal-700 border-teal-200',
        BARGAIN_HUNTER: 'bg-orange-100 text-orange-700 border-orange-200',
        LUXURY_SEEKER: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
        PET_OWNER: 'bg-lime-100 text-lime-700 border-lime-200',
        NEAR_METRO: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    };
    return colorMap[tag] || 'bg-slate-100 text-slate-700 border-slate-200';
}

export default function UserProfileCard({
    profile,
    loading,
    onAnalyze,
    onRemoveTag,
    analyzing,
}: UserProfileCardProps) {
    // 加载状态
    if (loading) {
        return (
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-8 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur">
                <p className="text-center text-slate-500">加载中...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-8 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur">
                <p className="text-center text-slate-500">用户信息加载失败</p>
            </div>
        );
    }

    return (
        <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
            {/* 用户头像和昵称 */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg">
                        <User className="h-8 w-8" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-semibold text-slate-950">
                            {profile.user.nickname}
                        </h2>
                        <p className="text-sm text-slate-500">{profile.user.email}</p>
                    </div>
                </div>
                <button
                    onClick={onAnalyze}
                    disabled={analyzing}
                    className="flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
                >
                    <RefreshCw className={`h-4 w-4 ${analyzing ? 'animate-spin' : ''}`} />
                    {analyzing ? '分析中...' : '重新分析'}
                </button>
            </div>

            {/* 行为统计 */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Eye className="h-4 w-4" />
                        浏览房源
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {profile.viewCount}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Search className="h-4 w-4" />
                        搜索次数
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {profile.searchCount}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Home className="h-4 w-4" />
                        偏好类型
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {getRentTypeText(profile.favoriteRentType)}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Wallet className="h-4 w-4" />
                        平均租金
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {profile.averageRent ? `¥${profile.averageRent}` : '--'}
                    </p>
                </div>
            </div>

            {/* 用户标签 */}
            <div className="mt-6">
                <div className="mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-sky-600" />
                    <h3 className="text-lg font-semibold text-slate-950">用户标签</h3>
                    <span className="text-sm text-slate-500">
                        (基于您的浏览行为分析)
                    </span>
                </div>

                {profile.tags.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center">
                        <p className="text-slate-500">
                            暂无标签，点击"重新分析"或继续浏览房源以生成用户标签
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-3">
                        {profile.tags.map((tagItem: UserTag) => (
                            <div
                                key={tagItem.tag}
                                className={`group relative flex items-center gap-2 rounded-full border px-4 py-2 transition ${getTagColor(
                                    tagItem.tag
                                )}`}
                            >
                                <span className="font-medium">
                                    {USER_TAG_LABELS[tagItem.tag]}
                                </span>
                                <span className="text-xs opacity-70">
                                    {Math.round(tagItem.confidence * 100)}%
                                </span>
                                <button
                                    onClick={() => onRemoveTag(tagItem.tag)}
                                    className="ml-1 rounded-full p-0.5 transition hover:bg-black/10"
                                    title="移除标签"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
