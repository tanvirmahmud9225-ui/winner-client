import { getAuthHeaders } from "@/lib/serverFetchHeaders";

export const getAllStudent = async (batchname = "") => {
    const res = await fetch(`http://localhost:4000/api/get/allstudent?batchName=${batchname}`, {
        headers: await getAuthHeaders(),
    });
    if (!res.ok) {
        return [];
    }
    const data = await res.json();
    return data.data || [];
};
