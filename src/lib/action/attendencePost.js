
import { getAuthHeaders } from "@/lib/serverFetchHeaders";

export const createAttendence = async (studentData) => {
    'use server'


    const res = await fetch('http://localhost:4000/api/post/attendence', {
        method: "POST",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify(studentData)
    })

    const data = await res.json();

    return data;
}