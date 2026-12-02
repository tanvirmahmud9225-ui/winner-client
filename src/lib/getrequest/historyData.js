import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/getrequest/historyData.js
export const getAttendanceHistory = async ({
    month,
    name = "",
    studentId = "",
    className = "",
    batchName = "",
    page = "1",
    limit = "25",
}) => {
    const params = new URLSearchParams({ month, page, limit });

    if (name) params.set("name", name);
    if (studentId) params.set("studentId", studentId);
    if (className) params.set("className", className);
    if (batchName) params.set("batchName", batchName);

    const res = await fetch(`http://localhost:4000/api/history?${params.toString()}`, {
        headers: await getAuthHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
        return { data: [], summary: {}, total: 0, page: 1, totalPages: 1 };
    }

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to load attendance history");
    }

    return data;
};
