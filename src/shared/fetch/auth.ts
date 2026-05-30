// shared/fetch/auth.ts
import { apiClient } from './apiClient';
import {
    LoginRequest,
    LoginResponseData,
    RegisterRequest,
    RegisterResponseData,
    Session
} from "@/src/shared/types/auth";

export async function fetchSession(): Promise<Session> {
    return await apiClient.get<Session>('/api/auth/session');
}

export async function fetchLogin(data: LoginRequest): Promise<LoginResponseData> {
    return apiClient.post<LoginResponseData>('/api/auth/login', data);
}

export async function fetchLogout(): Promise<void> {
    await apiClient.post('/api/auth/logout');
}

export async function fetchRegister(data: RegisterRequest): Promise<RegisterResponseData> {
    return apiClient.post<RegisterResponseData>('/api/auth/register', data);
}