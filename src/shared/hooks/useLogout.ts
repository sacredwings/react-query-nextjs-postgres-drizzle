// hooks/useLogout.ts
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

async function logoutUser(): Promise<void> {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error?.message || 'Logout failed');
    }
}

export function useLogout() {
    const queryClient = useQueryClient();

    const mutation =  useMutation({
        mutationFn: logoutUser,
        onSuccess: () => {
            // Очищаем сессию после логаута
            queryClient.setQueryData(['session'], {
                isAuthenticated: false,
                user: null,
            });
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });

    return {
        // Действия
        logout: mutation.mutateAsync,

        // Состояния (с понятными именами)
        isLoggingOut: mutation.isPending,
        isSuccess: mutation.isSuccess,
        isError: mutation.isError,

        // Данные
        error: mutation.error,

        // Вспомогательные функции
        reset: mutation.reset,
    };
}