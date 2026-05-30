// shared/hooks/useAuth.ts
'use client';

import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import { fetchSession, fetchLogin, fetchLogout, fetchRegister } from '@/src/shared/fetch/auth';
import {RegisterResponseData, LoginResponseData, Session} from '@/src/shared/types/auth';

export const UNAUTHENTICATED_SESSION: Session = {
    isAuthenticated: false,
    user: null,
    expiresAt: new Date().toISOString(),
};

export function useSession() {
    const query = useQuery({
        queryKey: ['session'],
        queryFn: fetchSession,
        staleTime: 5 * 60 * 1000,
        placeholderData: UNAUTHENTICATED_SESSION, // ✅ Ключевая строка
    });

    return {
        session: query.data,
        isAuthenticated: query.data?.isAuthenticated ?? false,
        user: query.data?.user,
        isLoading: query.isLoading && !query.data, // ✅ isLoading только если нет данных
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export function useLogin() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: fetchLogin,
        onSuccess: (response: LoginResponseData) => {
            // Обновляем сессию после успешного логина
            queryClient.setQueryData(['session'], {
                isAuthenticated: true,
                id: response.session.id,
                secret: response.session.secret,
                expiresAt: response.session.expiresAt,
            });

            queryClient.setQueryData(['me'], {
                id: response.user.id,
                login: response.user.login,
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

export function useLogout() {
    const queryClient = useQueryClient();

    const mutation =  useMutation({
        mutationFn: fetchLogout,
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

export function useRegister() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: fetchRegister,
        onSuccess: (response: RegisterResponseData) => {
            // Опционально: автоматически логиним после регистрации
            queryClient.setQueryData(['session'], {
                isAuthenticated: true,
                id: response.session.id,
                secret: response.session.secret,
                expiresAt: response.session.expiresAt,
            });

            queryClient.setQueryData(['me'], {
                id: response.user.id,
                login: response.user.login,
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