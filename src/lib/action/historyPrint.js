'use server'

import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/action/historyPrint.js
// Print-এর জন্য ফিল্টার অনুযায়ী সব student একসাথে আনে (পেজ ভাগ ছাড়া)
export const getHistoryForPrint = async ({
    month,
    name = "",
    studentId = "",
    className = "",
    batchName = "",
}) => {
    const params = new URLSearchParams({ month, page: "1", limit: "1500" });

    if (name) params.set("name", name);
    if (studentId) params.set("studentId", studentId);
    if (className) params.set("className", className);
    if (batchName) params.set("batchName", batchName);

    const res = await fetch(`http://localhost:4000/api/history?${params.toString()}`, {
        headers: await getAuthHeaders(),
    })

    return res.json();
}