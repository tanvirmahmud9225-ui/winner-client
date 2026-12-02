import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/getrequest/studentsData.js
export const getStudents = async ({
    search = "",
    className = "",
    batchName = "",
    status = "",
    page = "1",
    limit = "25",
}) => {
    const params = new URLSearchParams({ page, limit });

    if (search) params.set("search", search);
    if (className) params.set("className", className);
    if (batchName) params.set("batchName", batchName);
    if (status) params.set("status", status);

    const res = await fetch(`http://localhost:4000/api/students?${params.toString()}`, {
        headers: await getAuthHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
        return { data: [], total: 0, page: 1, totalPages: 1 };
    }

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to load students");
    }

    return data;
};
