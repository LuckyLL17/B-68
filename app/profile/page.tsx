/**
 * 用户画像与行为分析页面
 */

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProfilePanel from '@/components/profile/ProfilePanel';

export default function ProfilePage() {
    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.14),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
                <ProfilePanel />
            </main>

            <Footer />
        </div>
    );
}
