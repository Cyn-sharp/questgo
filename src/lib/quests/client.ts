import { auth } from "@/lib/auth/firebase";

export async function apiRequest(url: string, method: "POST" | "DELETE" | "PATCH", body?: unknown) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in again.");
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.message || "Unable to complete this request."), { status: response.status });
  return result as { id?: string };
}

export function questRequest(path: string, body: unknown) {
  return apiRequest(`/api/quests${path}`, "POST", body);
}

export function setUserBlocked(userId: string, blocked: boolean) {
  return apiRequest(`/api/users/${encodeURIComponent(userId)}/block`, blocked ? "POST" : "DELETE");
}

export function updateMyProfile(fullName: string, course: string) {
  return apiRequest("/api/users/me", "PATCH", { fullName, course }) as Promise<{ fullName: string; course: string }>;
}
