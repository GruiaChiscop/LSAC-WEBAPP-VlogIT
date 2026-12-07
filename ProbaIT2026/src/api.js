export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

export async function apiFetch(url, options = {}) {
    const token = localStorage.getItem("token");
    let res;
    try {
        res = await fetch(url, {
            ...options,
            headers: {
                ...(options.body && !(options.body instanceof FormData) && { "Content-Type": "application/json" }),
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
        });
    } catch {
        throw new ApiError("Serverul nu răspunde. Încearcă din nou.", 0);
    }
    if ([502, 503, 504].includes(res.status)) {
        throw new ApiError("Serverul nu răspunde. Încearcă din nou.", res.status);
    }
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(data?.message || "A apărut o eroare.", res.status);
    return data;
}
