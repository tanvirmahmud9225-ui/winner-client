// src/app/(dashboard)/absent/page.jsx
import { Suspense } from 'react';
import { connection } from 'next/server';
import AbsentList from '@/components/main/AbsentList';
import { getAbsentStudents } from '@/lib/getrequest/absentData';

async function AbsentData({ searchParams }) {
    const { date: queryDate, batchName = "", className = "" } = await searchParams;

    // প্রতি request-এ চালাতে হবে, তাই new Date() এর আগে connection()
    await connection();

    const date = queryDate || new Date().toLocaleDateString('en-CA');

    const { students, batches, classes } = await getAbsentStudents({ date, batchName, className });

    return (
        <AbsentList
            students={students}
            batches={batches}
            classes={classes}
            date={date}
            batchName={batchName}
            className={className}
        />
    );
}

const AbsentPage = ({ searchParams }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading...</p>}>
            <AbsentData searchParams={searchParams} />
        </Suspense>
    );
};

export default AbsentPage;