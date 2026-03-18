import api from "@/lib/axios/api";
import { AxiosRequestConfig, AxiosError } from "axios";
import { ApiResponse } from "@/types/common";
import { ValidationError } from "@/types/common";

export async function apiRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET',
    body?: unknown,
    config?: AxiosRequestConfig
): Promise<ApiResponse<T>> {

    try {
        const res = await api({
            url: endpoint,
            method,
            data: body,
            ...config,
        });

        return res.data;

    } catch (err) {

        const error = err as AxiosError<ApiResponse<T>>;
        const backendErrors: ValidationError[] | undefined =
            error.response?.data?.errors;

        const firstErrorMessage =
            backendErrors?.[0]?.message;

        return {
            success: false,
            message:
                firstErrorMessage || // 👈 validation message priority
                error.response?.data?.message ||
                error.message ||
                "Something went wrong",
            data: null,
            errors: backendErrors?.length
                ? [backendErrors[0]]
                : undefined,
        };

    }
}