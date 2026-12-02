

import { getAuthHeaders } from "@/lib/serverFetchHeaders";

export const destinationPost = async (formdata) => {
    'use server'

    const res = await fetch('http://localhost:4000/api/post/create', {
        method: "POST",
        headers: await getAuthHeaders({
            'content-type': 'application/json'
        }),
        body: JSON.stringify(formdata)
    })

    const data = await res.json();

    console.log(data);

    return data;
}















