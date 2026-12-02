import { cookies } from "next/headers";

export async function getAuthHeaders(extraHeaders = {}) {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  return {
    ...extraHeaders,
    ...(cookieHeader ? { Cookie: cookieHeader } : {}),
  };
}
