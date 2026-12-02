'use server'

import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/action/addStudent.js
export const addStudent = async (studentData) => {
    const res = await fetch('http://localhost:4000/api/post/allstudent', {
        method: "POST",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify(studentData)
    })

    return res.json();
}