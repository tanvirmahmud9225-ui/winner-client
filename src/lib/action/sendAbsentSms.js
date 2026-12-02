'use server'

import { getAuthHeaders } from "@/lib/serverFetchHeaders";

// src/lib/action/sendAbsentSms.js
export const sendAbsentSms = async ({ date, batchName = "", className = "" }) => {
    const res = await fetch('http://localhost:4000/api/absent/send-sms', {
        method: "POST",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify({ date, batchName, className })
    })

    return res.json();
}