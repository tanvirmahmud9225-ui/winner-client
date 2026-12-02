// src/app/(dashboard)/exam/[id]/marks/page.jsx
import { Suspense } from 'react';
import MarksEntry from '@/components/main/MarksEntry';
import { getExamSheet } from '@/lib/getrequest/examData';

async function MarksData({ params }) {
    const { id } = await params;
    const { exam, students } = await getExamSheet(id);

    return <MarksEntry exam={exam} students={students} />;
}

const MarksPage = ({ params }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading...</p>}>
            <MarksData params={params} />
        </Suspense>
    );
};

export default MarksPage;
