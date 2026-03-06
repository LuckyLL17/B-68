import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SearchFilter from '@/components/home/SearchFilter';
import ListingCard from '@/components/listing/ListingCard';
import Pagination from '@/components/common/Pagination';
import { getListings } from '@/lib/services/listing-service';
import { RentType } from '@/lib/types';

export default async function Home({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const query = {
    page: searchParams.page ? parseInt(searchParams.page as string) : 1,
    limit: 12,
    keyword: searchParams.keyword as string | undefined,
    rentType: searchParams.rentType as RentType | undefined,
    minRent: searchParams.minRent ? parseInt(searchParams.minRent as string) : undefined,
    maxRent: searchParams.maxRent ? parseInt(searchParams.maxRent as string) : undefined,
  };

  const { listings, pagination } = await getListings(query);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {/* 顶部标题区 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">发现理想居所</h1>
          <p className="text-gray-500 mt-2">为您精选优质房源，让租房简单又省心</p>
        </div>

        {/* 筛选区 */}
        <SearchFilter />

        {/* 列表区 */}
        {listings.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">没有找到符合条件的房源</p>
            <p className="text-gray-400 mt-2">请尝试调整搜索条件</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {listings.map((listing: any) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <Pagination current={pagination.page} total={pagination.totalPages} />
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
