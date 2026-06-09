import type {
  Category,
  MonthlyReport,
  TimelinePeriod,
  Transaction,
  TransactionType,
  User,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const data = await response.json();
      detail = data.detail ?? detail;
      if (Array.isArray(detail)) {
        detail = detail.map((item) => item.msg ?? item).join(", ");
      }
    } catch {
      // ignore parse errors
    }
    throw new ApiError(String(detail), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function registerUser(payload: {
  email: string;
  name: string;
  password: string;
}): Promise<User> {
  return request<User>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(email: string, password: string): Promise<string> {
  const body = new URLSearchParams();
  body.set("username", email);
  body.set("password", password);

  const data = await request<{ access_token: string }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return data.access_token;
}

export async function getMe(token: string): Promise<User> {
  return request<User>("/api/auth/me", {}, token);
}

export async function getTransactions(
  token: string,
  period: TimelinePeriod,
): Promise<Transaction[]> {
  return request<Transaction[]>(`/api/transactions?period=${period}`, {}, token);
}

export async function createTransaction(
  token: string,
  payload: {
    type: TransactionType;
    amount: number;
    category_id: number;
    subcategory_id?: number | null;
    date_time: string;
    note?: string | null;
  },
): Promise<Transaction> {
  return request<Transaction>(
    "/api/transactions",
    { method: "POST", body: JSON.stringify(payload) },
    token,
  );
}

export async function deleteTransaction(token: string, id: number): Promise<void> {
  return request<void>(`/api/transactions/${id}`, { method: "DELETE" }, token);
}

export async function getCategories(token: string): Promise<Category[]> {
  return request<Category[]>("/api/categories", {}, token);
}

export async function getMonthlyReport(
  token: string,
  year?: number,
  month?: number,
): Promise<MonthlyReport> {
  const params = new URLSearchParams();
  if (year) params.set("year", String(year));
  if (month) params.set("month", String(month));
  const query = params.toString();
  return request<MonthlyReport>(`/api/reports/monthly${query ? `?${query}` : ""}`, {}, token);
}

export { ApiError };
