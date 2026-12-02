// src/app/(dashboard)/students/page.jsx
import { Suspense } from 'react';
import StudentList from '@/components/main/StudentList';
import { getStudents } from '@/lib/getrequest/studentsData';

async function StudentsData({ searchParams }) {
    const params = await searchParams;

    const filters = {
        search: params.search || "",
        className: params.className || "",
        batchName: params.batchName || "",
        status: params.status || "",
    };

    const result = await getStudents({
        ...filters,
        page: params.page || "1",
        limit: params.limit || "25",
    });

    return <StudentList {...result} filters={filters} />;
}

const StudentsPage = ({ searchParams }) => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading...</p>}>
            <StudentsData searchParams={searchParams} />
        </Suspense>
    );
};

export default StudentsPage;