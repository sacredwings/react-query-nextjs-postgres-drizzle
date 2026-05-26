// shared/types/api.ts
export type ApiSuccess<T> = {
    success: true;
    data: T;
    timestamp: string;
}

export type ApiError = {
    success: false;
    error: {
        code: number;
        message: string;
    };
    timestamp: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;