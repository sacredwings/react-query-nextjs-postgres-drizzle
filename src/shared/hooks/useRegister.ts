// hooks/useRegister.ts
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { RegisterData, RegisterResponse } from '@/src/types/auth';

async function registerUser(data: RegisterData): Promise<RegisterResponse> {
    const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    const response = await res.json();

    if (!res.ok) {
        throw new Error(response.error?.message || 'Registration failed');
    }

    return response;
}

export function useRegister() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: registerUser,
        onSuccess: (data) => {
            // Опционально: автоматически логиним после регистрации
            queryClient.setQueryData(['session'], {
                isAuthenticated: true,
                user: data.data.user,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            });
        },
    });

    return {
        // Действие
        register: mutation.mutateAsync,

        // Состояния
        isRegistering: mutation.isPending,
        isSuccess: mutation.isSuccess,
        isError: mutation.isError,

        // Данные
        error: mutation.error,
        data: mutation.data,

        // Вспомогательные функции
        reset: mutation.reset,
    };
}