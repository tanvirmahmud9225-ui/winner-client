// src/app/(dashboard)/exam/[id]/result/page.jsx
import { Suspense } from 'react';
import ExamResult from '@/components/main/ExamResult';
import { getExamResult } from '@/lib/getrequest/examData';

async function ResultData({ params }) {
    const { id } = await params;
    const { exam, rows, stats } = await getExamResult(id);

    return <ExamResult exam={exam} rows={rows} stats={stats} />;
}

const ResultPage = ({ params }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading result...</p>}>
            <ResultData params={params} />
        </Suspense>
    );
};

export default ResultPage;
