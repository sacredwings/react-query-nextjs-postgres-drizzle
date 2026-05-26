// shared/api/base.ts
type RequestOptions = {
    params?: Record<string, any>;
    headers?: HeadersInit;
};

const buildUrl = (url: string, params?: Record<string, any>) => {
    if (!params) return url;
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            searchParams.append(key, String(value));
        }
    });
    return searchParams.toString() ? `${url}?${searchParams}` : url;
};

// Фабрика для создания apiClient
export const createApiClient = () => {
    const baseFetch = async <T>(
        url: string,
        options?: {
            method?: string;
            body?: any;
            params?: Record<string, any>;
            headers?: HeadersInit;
        }
    ): Promise<T> => {
        const isServer = typeof window === 'undefined';

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options?.headers,
        };

        // Формируем полный URL
        let finalUrl = buildUrl(url, options?.params);

        // На сервере нужен полный URL
        if (isServer && !finalUrl.startsWith('http')) {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
            finalUrl = `${baseUrl}${finalUrl}`;
        }

        const fetchOptions: RequestInit = {
            method: options?.method || 'GET',
            headers,
            ...(isServer ? {} : { credentials: 'include' }),
        };

        // На сервере получаем cookies через next/headers
        if (isServer) {
            try {
                const { cookies } = await import('next/headers');
                const cookieStore = await cookies();
                const cookieHeader = cookieStore.getAll()
                    .map(({ name, value }) => `${name}=${value}`)
                    .join('; ');

                if (cookieHeader) {
                    fetchOptions.headers = {
                        ...headers,
                        'Cookie': cookieHeader,
                    };
                }
            } catch (error) {
                console.error('Failed to get server cookies:', error);
            }
        }

        if (options?.body) {
            fetchOptions.body = typeof options.body === 'string'
                ? options.body
                : JSON.stringify(options.body);
        }

        const response = await fetch(finalUrl, fetchOptions);

        // ✅ Сначала получаем данные
        const responseData = await response.json().catch(() => null);

        if (!response.ok) {
            const errorMessage = responseData?.error?.message || responseData?.message || `Request failed with status ${response.status}`;
            throw new Error(errorMessage);
        }

        if (response.status === 204) {
            return null as T;
        }

        // ✅ Теперь проверяем responseData, а не response
        if (responseData && 'data' in responseData) {
            return responseData.data as T;
        }

        return responseData as T;
    };

    return {
        get: <T>(url: string, options?: RequestOptions): Promise<T> =>
            baseFetch(url, { method: 'GET', ...options }),

        post: <T>(url: string, body?: any, options?: RequestOptions): Promise<T> =>
            baseFetch(url, { method: 'POST', body, ...options }),

        put: <T>(url: string, body?: any, options?: RequestOptions): Promise<T> =>
            baseFetch(url, { method: 'PUT', body, ...options }),

        patch: <T>(url: string, body?: any, options?: RequestOptions): Promise<T> =>
            baseFetch(url, { method: 'PATCH', body, ...options }),

        delete: <T>(url: string, options?: RequestOptions): Promise<T> =>
            baseFetch(url, { method: 'DELETE', ...options }),
    };
};

export const apiClient = createApiClient();