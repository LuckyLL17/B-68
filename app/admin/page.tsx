'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { Listing, PaginationInfo, PaginatedResponse, ListingStatus } from '@/lib/types';
import Pagination from '@/components/common/Pagination';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Trash2, ExternalLink, CheckCircle, XCircle } from 'lucide-react';

export default function AdminPage() {
    const { user, isAdmin, loading: authLoading } = useAuth();
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [page, setPage] = useState(1);
    const [currentStatus, setCurrentStatus] = useState<ListingStatus>('PENDING');

    // 审核相关的状态
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewingListing, setReviewingListing] = useState<Listing | null>(null);
    const [reviewForm, setReviewForm] = useState({
        status: 'APPROVED' as 'APPROVED' | 'REJECTED',
        rejectReason: '',
    });
    const [reviewLoading, setReviewLoading] = useState(false);

    const fetchListings = async (p: number, status: ListingStatus) => {
        setLoading(true);
        try {
            const res = await apiClient.get<PaginatedResponse<Listing>>(`/admin/listings?page=${p}&limit=10&status=${status}`);
            setListings(res.data);
            setPagination(res.pagination);
        } catch (error: any) {
            toast.error(error.message || '加载失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchListings(page, currentStatus);
        }
    }, [isAdmin, page, currentStatus]);

    const handleDelete = async (id: string) => {
        if (!confirm('确定要删除这个房源吗？此操作不可撤销。')) return;

        try {
            await apiClient.delete(`/admin/listings/${id}`);
            toast.success('删除成功');
            fetchListings(page, currentStatus);
        } catch (error: any) {
            toast.error(error.message || '删除失败');
        }
    };

    const openReviewModal = (listing: Listing) => {
        setReviewingListing(listing);
        setReviewForm({ status: 'APPROVED', rejectReason: '' });
        setShowReviewModal(true);
    };

    const submitReview = async () => {
        if (!reviewingListing) return;
        if (reviewForm.status === 'REJECTED' && !reviewForm.rejectReason.trim()) {
            toast.error('请填写驳回原因');
            return;
        }

        setReviewLoading(true);
        try {
            await apiClient.post(`/admin/listings/${reviewingListing.id}/review`, reviewForm);
            toast.success(reviewForm.status === 'APPROVED' ? '已通过该房源' : '已驳回该房源');
            setShowReviewModal(false);
            fetchListings(page, currentStatus);
        } catch (error: any) {
            toast.error(error.message || '操作失败');
        } finally {
            setReviewLoading(false);
        }
    };

    if (authLoading) return null;
    if (!isAdmin) return <div className="p-8 text-center text-red-500">权限不足</div>;

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-6xl mx-auto px-4 py-8 w-full">
                <h1 className="text-2xl font-bold mb-8 text-gray-900">房源审核管理</h1>

                {/* 状态筛选 */}
                <div className="flex space-x-2 mb-8 bg-gray-100 p-1.5 rounded-xl self-start w-fit">
                    {(['PENDING', 'APPROVED', 'REJECTED'] as ListingStatus[]).map((status) => (
                        <button
                            key={status}
                            onClick={() => {
                                setCurrentStatus(status);
                                setPage(1);
                            }}
                            className={`px-6 py-2 rounded-lg font-medium transition-all ${currentStatus === status
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {status === 'PENDING' ? '待审核' : status === 'APPROVED' ? '已通过' : '已驳回'}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <p className="text-gray-500">加载中...</p>
                    </div>
                ) : listings.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <p className="text-gray-500">暂无{currentStatus === 'PENDING' ? '待审核' : currentStatus === 'APPROVED' ? '已通过' : '已驳回'}的房源</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {listings.map((listing) => (
                            <div key={listing.id} className="card border-l-4 border-l-primary-500">
                                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                                    <div className="flex-1 space-y-3">
                                        <h3 className="text-lg font-bold text-gray-900">{listing.title}</h3>

                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                                            <div>
                                                <span className="text-gray-400">租金：</span>
                                                <span className="text-primary-600 font-bold">¥{listing.rent}/月</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">类型：</span>
                                                {listing.rentType === 'WHOLE' ? '整租' : '合租'}
                                            </div>
                                            {listing.area && (
                                                <div>
                                                    <span className="text-gray-400">面积：</span>
                                                    {listing.area}㎡
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-gray-400">时间：</span>
                                                {new Date(listing.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>

                                        <p className="text-sm text-gray-600">
                                            <span className="text-gray-400">地址：</span>
                                            {listing.address}
                                        </p>

                                        {listing.author && (
                                            <p className="text-xs text-gray-500 flex items-center">
                                                <span className="text-gray-400">发布者：</span>
                                                <span className="font-medium mr-2">{listing.author.nickname}</span>
                                                <span className="text-gray-400">({listing.author.email})</span>
                                            </p>
                                        )}

                                        {listing.status === 'REJECTED' && listing.rejectReason && (
                                            <div className="p-3 bg-red-50 rounded-lg text-red-600 text-sm italic">
                                                驳回原因：{listing.rejectReason}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-2 w-full md:w-auto">
                                        <Link
                                            href={`/listings/${listing.id}`}
                                            className="btn btn-secondary text-sm py-2"
                                        >
                                            <ExternalLink className="w-4 h-4 mr-1" />
                                            查看详情
                                        </Link>
                                        {listing.status === 'PENDING' && (
                                            <button
                                                onClick={() => openReviewModal(listing)}
                                                className="btn btn-primary text-sm py-2"
                                            >
                                                <CheckCircle className="w-4 h-4 mr-1" />
                                                立即审核
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(listing.id)}
                                            className="btn bg-red-50 text-red-600 hover:bg-red-100 text-sm py-2"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            删除
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {pagination && pagination.totalPages > 1 && (
                            <div className="mt-8 flex justify-center">
                                <Pagination current={pagination.page} total={pagination.totalPages} />
                            </div>
                        )}
                    </div>
                )}
            </main>

            <Footer />

            {/* 审核弹窗 */}
            {showReviewModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold mb-2">房源审核</h2>
                        <p className="text-gray-500 mb-6 line-clamp-1">{reviewingListing?.title}</p>

                        <div className="space-y-6">
                            <div className="flex p-1 bg-gray-100 rounded-lg">
                                <button
                                    onClick={() => setReviewForm({ ...reviewForm, status: 'APPROVED' })}
                                    className={`flex-1 flex items-center justify-center py-2 rounded-md font-medium transition-all ${reviewForm.status === 'APPROVED' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'
                                        }`}
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    通过
                                </button>
                                <button
                                    onClick={() => setReviewForm({ ...reviewForm, status: 'REJECTED' })}
                                    className={`flex-1 flex items-center justify-center py-2 rounded-md font-medium transition-all ${reviewForm.status === 'REJECTED' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500'
                                        }`}
                                >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    驳回
                                </button>
                            </div>

                            {reviewForm.status === 'REJECTED' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        驳回原因 <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={reviewForm.rejectReason}
                                        onChange={(e) => setReviewForm({ ...reviewForm, rejectReason: e.target.value })}
                                        rows={4}
                                        className="input min-h-[100px]"
                                        placeholder="请向发布者说明驳回的具体原因..."
                                    ></textarea>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="btn btn-secondary flex-1 py-3"
                            >
                                取消
                            </button>
                            <button
                                onClick={submitReview}
                                disabled={reviewLoading}
                                className={`btn flex-1 py-3 ${reviewForm.status === 'APPROVED' ? 'btn-primary' : 'bg-red-600 text-white hover:bg-red-700'
                                    }`}
                            >
                                {reviewLoading ? '提交中...' : '确认提交'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
