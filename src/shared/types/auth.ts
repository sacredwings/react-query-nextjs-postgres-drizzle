// shared/types/auth.ts
import { ApiResponse } from './api';

export interface Session {
    isAuthenticated: boolean;
    user: {
        id: string;
        login: string;
    } | null;
    expiresAt: string;
}

export interface LoginRequest {
    login: string;
    password: string;
}

export interface LoginResponseData {
    session: {
        id: string;
        secret: string;
        expiresAt: Date
    }
    user: {
        id: string;
        login: string;
    }
}

export interface RegisterRequest {
    login: string;
    password: string;
}

export interface RegisterResponseData {
    session: {
        id: string;
        secret: string;
        expiresAt: Date
    }
    user: {
        id: string;
        login: string;
    }
}

// Используем ApiResponse как обертку
export type LoginResponse = ApiResponse<LoginResponseData>;
export type RegisterResponse = ApiResponse<RegisterResponseData>;
export type SessionResponse = ApiResponse<Session>;
