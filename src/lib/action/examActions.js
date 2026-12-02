'use server'

import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/action/examActions.js
const BASE = 'http://localhost:4000/api/exams';

export const createExam = async (examData) => {
    const res = await fetch(BASE, {
        method: "POST",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify(examData)
    })

    return res.json();
}

export const updateExam = async (id, examData) => {
    const res = await fetch(`${BASE}/${id}`, {
        method: "PUT",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify(examData)
    })

    return res.json();
}

export const deleteExam = async (id) => {
    const res = await fetch(`${BASE}/${id}`, {
        method: "DELETE",
        headers: await getAuthHeaders(),
    })

    return res.json();
}

// marks: [{ studentId, marks: number | null, absent: boolean }]
export const saveExamMarks = async (id, marks) => {
    const res = await fetch(`${BASE}/${id}/marks`, {
        method: "PUT",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify({ marks })
    })

    return res.json();
}
