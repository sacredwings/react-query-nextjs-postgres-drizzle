// hooks/useSession.ts
'use client';

import { useQuery } from '@tanstack/react-query';
import type { Session } from '@/src/types/auth';
import { api } from '@/src/lib/apiClient';

const UNAUTHENTICATED_SESSION: Session = {
    isAuthenticated: false,
    user: null,
    expiresAt: new Date().toISOString(),
};

export async function fetchSession(): Promise<Session> {
    //const res = await fetch('/api/auth/session');
    const data = await api.get('/api/auth/session');

    if (!data.success) {
        return UNAUTHENTICATED_SESSION;
    }

    return {
        isAuthenticated: true,
        user: data.data.user,
        expiresAt: data.data.expiresAt,
    };
}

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