import DashboardNavBar from '@/components/main/DashboardNavBar';
import DashboardGuard from '@/components/main/DashboardGuard';
import SidebarContent from '@/components/main/SidebarContent';
import React from 'react';

const layout = ({ children }) => {
    return (
        <div className='min-h-screen bg-[#F3F6F4] text-slate-900 lg:grid lg:grid-cols-[264px_1fr]'>
            {/* Sidebar (desktop) */}
            <aside className='sticky top-0 hidden h-screen flex-col bg-[#0F2A24] px-5 py-6 text-white lg:flex'>
                <SidebarContent />
            </aside>

            {/* Main area */}
            <div className='flex min-w-0 flex-col'>
                <DashboardNavBar />
                <main className='flex-1 p-4 sm:p-6 lg:p-8 '>
                    <DashboardGuard>{children}</DashboardGuard>
                </main>
            </div>
        </div>
    );
};

export default layout;
