import axios from "axios";
import { getSession, signOut } from "next-auth/react";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
});

// 🟢 Attach token — NextAuth's jwt callback proactively refreshes the
// access token before expiry, so getSession() always returns a valid token.
api.interceptors.request.use(async (config) => {
    const session = await getSession();
    const token = (session as any)?.accessToken;

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// 🔵 Safety net: if a 401 still slips through (e.g. refresh also failed),
// sign the user out immediately instead of looping.
api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const isRefreshError =
            error.config?.url?.includes("/api/auth/refresh");

        if (error.response?.status === 401 && !isRefreshError) {
            // The proactive NextAuth refresh failed — force sign-out
            await signOut({ callbackUrl: "/login" });
        }

        return Promise.reject(error);
    },
);

export default api;