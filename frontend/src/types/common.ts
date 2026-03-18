export interface ValidationError {
    path: string;
    message: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T | null;
    errors?: ValidationError[];
    pagination?: PaginationMetadata;
}

export interface PaginationMetadata {
    total: number;
    limit: number;
    page: number;
    totalPages: number;
}

export interface PaginatedData<T> {
    data: T[];
    pagination: PaginationMetadata;
}