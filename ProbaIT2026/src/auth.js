import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api.js";

async function fetchCurrentUser() {
    if (!localStorage.getItem("token")) return null;
    try {
        return await apiFetch("/api/auth/me");
    } catch (err) {
        if (err.status === 401) {
            localStorage.removeItem("token");
            return null;
        }
        throw err;
    }
}

export function useCurrentUser() {
    return useQuery({ queryKey: ["me"], queryFn: fetchCurrentUser, retry: false });
}

export async function signIn(queryClient, token) {
    localStorage.setItem("token", token);
    await queryClient.invalidateQueries({ queryKey: ["me"] });
}

export function signOut(queryClient) {
    localStorage.removeItem("token");
    queryClient.setQueryData(["me"], null);
    queryClient.removeQueries({ predicate: query => query.queryKey[0] !== "me" });
}
