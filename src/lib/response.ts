// shared/fetch/api.ts
import { ApiSuccess, ApiError } from "@/src/shared/types/api";

export const response = {
    ok: <T>(data: T): ApiSuccess<T> => ({
        success: true,
        data,
        timestamp: new Date().toISOString()
    }),

    error: (code: number, message: string): ApiError => ({
        success: false,
        error: { code, message },
        timestamp: new Date().toISOString()
    })
};