import { Suspense } from 'react';
import Present from '@/components/main/Present';
import { getAllStudent } from '@/lib/getrequest/allStudentData';
import { createAttendence } from '@/lib/action/attendencePost';

async function PresentData({ searchParams }) {
    const { batchName } = await searchParams;
    const data = await getAllStudent(batchName);
    return <Present students={data} createStudentData={createAttendence} />;
}

const StudentPresentPage = ({ searchParams }) => {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <PresentData searchParams={searchParams} />
        </Suspense>
    );
};

export default StudentPresentPage;