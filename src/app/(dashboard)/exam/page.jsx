// src/app/(dashboard)/exam/page.jsx
import { Suspense } from 'react';
import ExamList from '@/components/main/ExamList';
import { getExams } from '@/lib/getrequest/examData';

async function ExamData({ searchParams }) {
    const params = await searchParams;

    const filters = {
        search: params.search || "",
        examType: params.examType || "",
        className: params.className || "",
        batchName: params.batchName || "",
        month: params.month || "",
    };

    const result = await getExams({
        ...filters,
        page: params.page || "1",
        limit: params.limit || "25",
    });

    return <ExamList {...result} filters={filters} />;
}

const ExamPage = ({ searchParams }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading...</p>}>
            <ExamData searchParams={searchParams} />
        </Suspense>
    );
};

export default ExamPage;
