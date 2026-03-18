import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ApiResponse, ValidationError } from "@/types/common";

export async function serverApi<T>(
    endpoint: string,
    method: string = "GET",
    body?: unknown
): Promise<ApiResponse<T>> {
    const session = await getServerSession(authOptions);

    const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
        {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session?.accessToken ?? ""}`,
            },
            body: body ? JSON.stringify(body) : undefined,
            cache: "no-store",
        }
    );

    const data = await res.json();

    // ✅ Only normalize return structure here
    if (!res.ok) {
        const backendErrors: ValidationError[] | undefined =
            data?.errors;

        const firstErrorMessage =
            backendErrors?.[0]?.message;

        return {
            success: false,
            message:
                firstErrorMessage ||
                data?.message ||
                "Something went wrong",
            data: null,
            errors: backendErrors?.length
                ? [backendErrors[0]]
                : undefined,
        };
    }

    // ✅ Success case
    return {
        success: true,
        message: data?.message ?? "Success",
        data: data?.data ?? null,
    };
}