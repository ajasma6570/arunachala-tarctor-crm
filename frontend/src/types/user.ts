export type UserRole = "ADMIN" | "STAFF"

export interface User {
    id: string
    name: string
    username: string
    email: string
    phone: string
    role: UserRole
    password?: string
    isActive: boolean
}


export interface LoginData {
    username: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        role: UserRole;
        username: string;
        phone: string;
    };
}


export interface LogOutResponse {
    success: boolean;
    message: string;
}