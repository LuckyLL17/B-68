import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getListingById } from '@/lib/services/listing-service';
import { notFound } from 'next/navigation';
import { MapPin, User, Calendar, Tag } from 'lucide-react';

export default async function ListingDetailPage({
    params,
}: {
    params: { id: string };
}) {
    const listing = await getListingById(params.id);

    if (!listing) {
        notFound();
    }

    // 非审核通过的房源，只有作者和管理员可以查看（简化逻辑，实际上应该在 Server Action 或中间件校验）
    // 这里作为展示，简单处理

    const getRentTypeText = (type: string) => {
        return type === 'WHOLE' ? '整租' : '合租';
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 左侧详情 */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 标题和价格 */}
                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                            <h1 className="text-3xl font-bold text-gray-900">{listing.title}</h1>
                            <div className="mt-4 flex items-center justify-between">
                                <div className="text-primary-600 font-bold text-3xl">
                                    ¥{listing.rent}
                                    <span className="text-lg font-normal text-gray-500 ml-1">/月</span>
                                </div>
                                <div className="flex space-x-2">
                                    <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm font-medium">
                                        {getRentTypeText(listing.rentType)}
                                    </span>
                                    {listing.status === 'PENDING' && (
                                        <span className="px-3 py-1 bg-yellow-50 text-yellow-600 rounded-full text-sm font-medium">
                                            审核中
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 flex items-center text-gray-500">
                                <MapPin className="w-5 h-5 mr-2" />
                                <span className="text-lg">{listing.address}</span>
                            </div>
                        </div>

                        {/* 图片区域 */}
                        <div className="bg-gray-100 rounded-xl h-[400px] flex items-center justify-center">
                            <span className="text-6xl">🏠</span>
                        </div>

                        {/* 详细属性 */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <div className="text-gray-500 text-sm">面积</div>
                                <div className="text-xl font-bold mt-1">{listing.area || '--'} ㎡</div>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <div className="text-gray-500 text-sm">楼层</div>
                                <div className="text-xl font-bold mt-1">{listing.floor || '--'} 层</div>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <div className="text-gray-500 text-sm">类型</div>
                                <div className="text-xl font-bold mt-1">{getRentTypeText(listing.rentType)}</div>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <div className="text-gray-500 text-sm">发布时间</div>
                                <div className="text-base font-bold mt-1">{new Date(listing.createdAt).toLocaleDateString()}</div>
                            </div>
                        </div>

                        {/* 描述 */}
                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-bold mb-4">房源描述</h2>
                            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                                {listing.description || '暂无详细描述'}
                            </p>
                        </div>

                        {/* 标签 */}
                        {listing.tags && listing.tags.length > 0 && (
                            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                <h2 className="text-xl font-bold mb-4 flex items-center">
                                    <Tag className="w-5 h-5 mr-2" />
                                    房源亮点
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {listing.tags.map((tag: string) => (
                                        <span key={tag} className="px-4 py-2 bg-gray-50 text-gray-700 rounded-lg text-sm border border-gray-100">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 右侧边栏 */}
                    <div className="space-y-6">
                        {/* 发布者信息 */}
                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                            <h2 className="text-lg font-bold mb-4">发布者信息</h2>
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
                                    <User className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900">{listing.author?.nickname}</div>
                                    <div className="text-sm text-gray-500">发布了 {listing.author?.nickname === 'Admin' ? '管理' : '个人'} 房源</div>
                                </div>
                            </div>
                            <button className="btn btn-primary w-full mt-6 py-3">
                                立即联系
                            </button>
                        </div>

                        {/* 安全提示 */}
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                            <h2 className="text-blue-800 font-bold mb-2">安全提示</h2>
                            <ul className="text-blue-700 text-sm space-y-2 list-disc list-inside">
                                <li>线下看房请结伴而行</li>
                                <li>签订合同前请核实房东身份</li>
                                <li>请勿在未看房前支付任何定金</li>
                                <li>如有违规信息请及时举报</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
