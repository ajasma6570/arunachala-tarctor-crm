import { LoginData, LoginResponse, LogOutResponse } from "@/types/user";
import { apiRequest } from "../axios/apiRequest";
import { Endpoints } from "../endpoints";

export const login = (data: LoginData) => {
    return apiRequest<LoginResponse>(
        Endpoints.AUTH.LOGIN,
        "POST",
        data
    );
};

export const logout = () =>
    apiRequest<LogOutResponse>(Endpoints.AUTH.LOGOUT, "POST");
