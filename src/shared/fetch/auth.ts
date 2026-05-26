// shared/fetch/auth.ts
import { apiClient } from './apiClient';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, Session } from "@/src/shared/types/auth";

export async function fetchSession(): Promise<Session> {
    return await apiClient.get<Session>('/api/auth/session');
}

export async function fetchLogin(data: LoginRequest): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>('/api/auth/login', data);
}

export async function fetchLogout(): Promise<void> {
    await apiClient.post('/api/auth/logout');
}

export async function fetchRegister(data: RegisterRequest): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>('/api/auth/register', data);
}