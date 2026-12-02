// src/app/(dashboard)/history/page.jsx
import { Suspense } from 'react';
import { connection } from 'next/server';
import HistoryTable from '@/components/main/HistoryTable';
import { getAttendanceHistory } from '@/lib/getrequest/historyData';

async function HistoryData({ searchParams }) {
    const params = await searchParams;

    // প্রতি request-এ চালাতে হবে, তাই new Date() এর আগে connection()
    await connection();

    const month = params.month || new Date().toLocaleDateString('en-CA').slice(0, 7);

    const filters = {
        name: params.name || "",
        studentId: params.studentId || "",
        className: params.className || "",
        batchName: params.batchName || "",
    };

    const result = await getAttendanceHistory({
        month,
        ...filters,
        page: params.page || "1",
        limit: params.limit || "25",
    });

    return <HistoryTable {...result} month={month} filters={filters} />;
}

const HistoryPage = ({ searchParams }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading...</p>}>
            <HistoryData searchParams={searchParams} />
        </Suspense>
    );
};

export default HistoryPage;