// shared/hooks/use-users.ts
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, type GetUsersParams, type CreateUserDto, type UpdateUserDto } from '@/shared/api/users';

// Ключи запросов для инвалидации
export const userKeys = {
    all: ['users'] as const,
    lists: () => [...userKeys.all, 'list'] as const,
    list: (params: GetUsersParams) => [...userKeys.lists(), params] as const,
    details: () => [...userKeys.all, 'detail'] as const,
    detail: (id: string) => [...userKeys.details(), id] as const,
};

// Хук для получения всех пользователей
export const useUsers = (params?: GetUsersParams) => {
    return useQuery({
        queryKey: userKeys.list(params || {}),
        queryFn: () => usersApi.getAll(params),
    });
};

// Хук для получения одного пользователя
export const useUser = (id: string) => {
    return useQuery({
        queryKey: userKeys.detail(id),
        queryFn: () => usersApi.getById(id),
        enabled: !!id, // Не выполняем запрос если нет id
    });
};

// Хук для создания пользователя
export const useCreateUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateUserDto) => usersApi.create(data),
        onSuccess: () => {
            // Инвалидируем список пользователей
            queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        },
    });
};

// Хук для обновления пользователя
export const useUpdateUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateUserDto }) =>
            usersApi.update(id, data),
        onSuccess: (_, { id }) => {
            // Инвалидируем конкретного пользователя и список
            queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        },
    });
};

// Хук для удаления пользователя
export const useDeleteUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => usersApi.delete(id),
        onSuccess: () => {
            // Инвалидируем список пользователей
            queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        },
    });
};