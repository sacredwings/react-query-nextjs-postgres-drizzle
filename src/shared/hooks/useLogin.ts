// hooks/useLogin.ts
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {Login, LoginResponse} from '@/src/types/auth';

async function loginUser(credentials: Login): Promise<LoginResponse> {
    const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error?.message || 'Login failed');
    }

    return data;
}

export function useLogin() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: loginUser,
        onSuccess: (data) => {
            // Обновляем сессию после успешного логина
            queryClient.setQueryData(['session'], {
                isAuthenticated: true,
                user: data.data.user,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            });
        },
    });

    return {
        // Действия
        login: mutation.mutateAsync,

        // Состояния (с понятными именами)
        isLoggingIn: mutation.isPending,
        isSuccess: mutation.isSuccess,
        isError: mutation.isError,

        // Данные
        error: mutation.error,
        data: mutation.data,  // Добавьте, если нужны данные после логина

        // Вспомогательные функции
        reset: mutation.reset,
    };
}