// src/app/(dashboard)/addStudent/page.jsx
import { Suspense } from 'react';
import AddStudentForm from '@/components/main/AddStudentForm';
import { getStudents } from '@/lib/getrequest/studentsData';

async function AddStudentData() {
    // আগের class ও batch এর নাম ড্রপডাউনে সাজেশন হিসেবে দেখাতে (বানান ভুল এড়াতে)
    let classes = [];
    let batches = [];

    try {
        const data = await getStudents({ limit: "1" });
        classes = data.classes || [];
        batches = data.batches || [];
    } catch (error) {
        console.error(error);
    }

    return <AddStudentForm classes={classes} batches={batches} />;
}

const AddStudentPage = () => {
    return (
        <Suspense fallback={<p className='text-sm text-slate-500'>Loading...</p>}>
            <AddStudentData />
        </Suspense>
    );
};

export default AddStudentPage;