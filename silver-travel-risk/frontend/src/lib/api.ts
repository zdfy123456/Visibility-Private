/** API 客户端 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type APIResponse<T = unknown> = {
  success: boolean;
  data: T | null;
  error: string | null;
  meta: Record<string, unknown> | null;
};

export async function uploadFile(
  file: File,
  ageGroup: string,
  healthTags: string[]
): Promise<APIResponse<{ itinerary_id: string }>> {
  const form = new FormData();
  form.append("file", file);
  form.append("age_group", ageGroup);
  healthTags.forEach((tag) => form.append("health_tags", tag));

  const res = await fetch(`${BASE_URL}/api/upload`, { method: "POST", body: form });
  return res.json();
}

export async function assessItinerary(
  itineraryId: string
): Promise<APIResponse<unknown>> {
  const res = await fetch(`${BASE_URL}/api/assess/${itineraryId}`, { method: "POST" });
  return res.json();
}

export async function getReport(
  itineraryId: string
): Promise<APIResponse<unknown>> {
  const res = await fetch(`${BASE_URL}/api/report/${itineraryId}`);
  return res.json();
}
