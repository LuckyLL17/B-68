import { Listing } from '@/lib/types';
import Link from 'next/link';
import { MapPin } from 'lucide-react';

interface ListingCardProps {
    listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
    const getRentTypeText = (type: string) => {
        return type === 'WHOLE' ? '整租' : '合租';
    };

    return (
        <Link href={`/listings/${listing.id}`} className="card cursor-pointer hover:shadow-md transition-shadow block">
            {/* 图片占位 */}
            <div className="bg-gray-100 h-40 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-4xl text-gray-400">🏠</span>
            </div>

            {/* 内容 */}
            <div>
                <h3 className="font-medium text-lg mb-2 line-clamp-1">{listing.title}</h3>

                <div className="flex items-center justify-between mb-2">
                    <span className="text-primary-600 font-bold text-xl">
                        ¥{listing.rent}
                        <span className="text-sm font-normal text-gray-500">/月</span>
                    </span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-600 text-sm">
                        {getRentTypeText(listing.rentType)}
                    </span>
                </div>

                <div className="text-gray-500 text-sm space-y-1">
                    {(listing.area || listing.floor) && (
                        <p className="flex items-center space-x-2">
                            {listing.area && <span>{listing.area}㎡</span>}
                            {listing.area && listing.floor && <span>|</span>}
                            {listing.floor && <span>{listing.floor}层</span>}
                        </p>
                    )}
                    <p className="line-clamp-1 flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {listing.address}
                    </p>
                </div>

                {/* 标签 */}
                {listing.tags && listing.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                        {listing.tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded text-xs"
                            >
                                {tag}
                            </span>
                        ))}
                        {listing.tags.length > 3 && (
                            <span className="text-gray-400 text-xs">
                                +{listing.tags.length - 3}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </Link>
    );
}
