export interface User {
  id: string;
  name: string;
  email: string;
  role: "professor" | "student";
}
export interface Student {
  id: string;
  user_id: string;
  name: string;
  goal?: string;
  birthdate?: string | null;
  height?: number | null;
  weight?: number | null;
  medical_history?: string;
  emergency_contact_phone?: string;
}
export interface Training {
  id: string;
  student_id: string;
  date: string;
  type?: string;
  details?: string;
  shift?: string;
}
export interface Assessment {
  id: string;
  student_id: string;
  date: string;
  vo2max?: number;
  notes?: string;
}
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch("/api" + path, {
    ...options,
    credentials: "same-origin",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  }).catch(() => {
    throw new ApiError(0, "Não foi possível conectar ao servidor. Tente novamente.");
  });
  if (!response.ok) {
    const body = await response
      .json()
      .catch(() => ({ error: "Não foi possível concluir a operação." }));
    if (response.status === 401 && !path.startsWith("/auth/"))
      window.dispatchEvent(new Event("session-expired"));
    throw new ApiError(
      response.status,
      body.error || "Não foi possível concluir a operação.",
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}
