// components/LoginForm.tsx
'use client';

import { useLogin } from '@/src/shared/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LoginForm() {
    const { login, isLoggingIn, error } = useLogin();
    const router = useRouter();
    const [localError, setLocalError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLocalError(null);

        const formData = new FormData(e.currentTarget);

        try {
            await login({
                login: formData.get('login') as string,
                password: formData.get('password') as string,
            });
            //router.push('/dashboard');
            //router.refresh();
        } catch (err) {
            setLocalError(err instanceof Error ? err.message : 'Login failed');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="login-form">
            <div>
                <label htmlFor="login">Login</label>
                <input id="login" name="login" type="text" required />
            </div>
            <div>
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" required />
            </div>
            {(localError || error) && (
                <div className="error">
                    {localError || error?.message}
                </div>
            )}
            <button type="submit" disabled={isLoggingIn}>
                {isLoggingIn ? 'Logging in...' : 'Login'}
            </button>
        </form>
    );
}