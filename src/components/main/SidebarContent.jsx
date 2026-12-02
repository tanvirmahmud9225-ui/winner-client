import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import DashboardNav from './DashboardNav';

// Desktop sidebar আর Mobile drawer দুই জায়গায় একই কনটেন্ট
const SidebarContent = () => {
    return (
        <>
            <Link href='/' className='mb-10 flex items-center gap-3 px-2'>
                <span className='grid size-11 place-items-center rounded-xl bg-white'>
                    <Image
                        src='/winner-emblem.jpg'
                        alt='Logo'
                        width={500}
                        height={500}
                        className='w-8 h-8 rounded-lg object-cover'
                    />
                </span>
                <span className='text-lg font-bold tracking-tight'>Dashboard</span>
            </Link>

            <p className='mb-3 px-3 text-sm text-emerald-200/60'>Menu</p>
            <DashboardNav variant='sidebar' />

            <div className='mt-auto rounded-xl bg-white/5 p-4 text-sm text-emerald-100/80'>
                Need help? Contact the admin to manage services and attendance.
            </div>
        </>
    );
};

export default SidebarContent;