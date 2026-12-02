// src/lib/getrequest/examData.js
import { notFound } from "next/navigation";
import { getAuthHeaders } from "@/lib/serverFetchHeaders";

const BASE = "http://localhost:4000/api/exams";

export const getExams = async ({
    search = "",
    examType = "",
    className = "",
    batchName = "",
    month = "",
    page = "1",
    limit = "25",
}) => {
    const params = new URLSearchParams({ page, limit });

    if (search) params.set("search", search);
    if (examType) params.set("examType", examType);
    if (className) params.set("className", className);
    if (batchName) params.set("batchName", batchName);
    if (month) params.set("month", month);

    const res = await fetch(`${BASE}?${params.toString()}`, {
        headers: await getAuthHeaders(),
    });

    if (res.status === 401 || res.status === 403) {
        return { data: [], total: 0, page: 1, totalPages: 1 };
    }

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to load exams");
    }

    return data;
};

// খাতা ইনপুটের জন্য: exam + student তালিকা
export const getExamSheet = async (id) => {
    const res = await fetch(`${BASE}/${id}/sheet`, {
        headers: await getAuthHeaders(),
    });

    if (res.status === 401 || res.status === 403) return null;
    if (res.status === 404 || res.status === 400) notFound();

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to load exam sheet");
    }

    return data;
};

// ফলাফল: exam + মেধাক্রম অনুযায়ী rows + পরিসংখ্যান
export const getExamResult = async (id) => {
    const res = await fetch(`${BASE}/${id}/result`, {
        headers: await getAuthHeaders(),
    });

    if (res.status === 401 || res.status === 403) return null;
    if (res.status === 404 || res.status === 400) notFound();

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to load result");
    }

    return data;
};
