'use server'

import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/action/studentActions.js
export const updateStudent = async (id, studentData) => {
    const res = await fetch(`http://localhost:4000/api/students/${id}`, {
        method: "PUT",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify(studentData)
    })

    return res.json();
}

export const deleteStudent = async (id) => {
    const res = await fetch(`http://localhost:4000/api/students/${id}`, {
        method: "DELETE",
        headers: await getAuthHeaders(),
    })

    return res.json();
}