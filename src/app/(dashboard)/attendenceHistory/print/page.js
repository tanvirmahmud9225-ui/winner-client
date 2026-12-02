// src/app/(dashboard)/history/print/page.jsx
// (history পেজের ফোল্ডারের ভেতরেই "print" ফোল্ডার থাকতে হবে)
import { Suspense } from 'react';
import { connection } from 'next/server';
import HistoryPrint from '@/components/main/HistoryPrint';
import { getAttendanceHistory } from '@/lib/getrequest/historyData';

async function PrintData({ searchParams }) {
    const params = await searchParams;

    // প্রতি request-এ চালাতে হবে, তাই new Date() এর আগে connection()
    await connection();

    const now = new Date();
    const todayKey = now.toLocaleDateString('en-CA'); // 2026-11-29
    const month = params.month || todayKey.slice(0, 7);

    const filters = {
        name: params.name || "",
        studentId: params.studentId || "",
        className: params.className || "",
        batchName: params.batchName || "",
    };

    // সব মিলে যাওয়া student একসাথে (পেজ ভাগ ছাড়া)
    const { rows, total, daysInMonth } = await getAttendanceHistory({
        month,
        ...filters,
        page: "1",
        limit: "1500",
    });

    const printedAt = now.toLocaleString('bn-BD', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });

    return (
        <HistoryPrint
            rows={rows}
            total={total}
            daysInMonth={daysInMonth}
            month={month}
            filters={filters}
            printedAt={printedAt}
            todayKey={todayKey}
        />
    );
}

const HistoryPrintPage = ({ searchParams }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading report...</p>}>
            <PrintData searchParams={searchParams} />
        </Suspense>
    );
};

export default HistoryPrintPage;