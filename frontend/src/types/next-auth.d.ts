import { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface User {
        id: string;
        email: string;
        username: string;
        accessToken: string;
        refreshToken: string;
        role: string;
    }

    interface Session {
        user: {
            id: string;
            email: string;
            username: string;
            role: string;
        } & DefaultSession["user"];
        accessToken: string;
        error?: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        email: string;
        username: string;
        accessToken: string;
        refreshToken: string;
        accessTokenExpires: number;
        role: string;
        error?: string;
    }
}