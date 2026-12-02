import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/getrequest/absentData.js
export const getAbsentStudents = async ({ date, batchName = "", className = "" }) => {
    const params = new URLSearchParams({ date });

    if (batchName) params.set("batchName", batchName);
    if (className) params.set("className", className);

    const res = await fetch(`http://localhost:4000/api/absent?${params.toString()}`, {
        headers: await getAuthHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
        return { students: [], batches: [], classes: [] };
    }

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to load absent students");
    }

    return {
        students: data.data || [],
        batches: data.batches || [],
        classes: data.classes || [],
    };
};
