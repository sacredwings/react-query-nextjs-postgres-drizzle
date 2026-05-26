// components/Header.tsx
'use client';

import { useSession, useLogout } from '@/src/shared/hooks/useAuth';

export function Header() {
    const { session, isLoading } = useSession();
    const { logout, isLoggingOut } = useLogout();

    console.log(session)
    // ✅ Теперь isLoading будет false на сервере, так как есть placeholderData
    if (isLoading) {
        return <div className="header">Loading...</div>;
    }

    return (
        <header className="header">
            {session?.isAuthenticated ? (
                <div className="user-menu">
                    <span>Welcome, {session?.user?.login}!</span>
                    <button
                        onClick={() => logout()}
                        disabled={isLoggingOut}
                    >
                        {isLoggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                </div>
            ) : (
                <>
                    <a href="/auth/login" className="login-btn">Login</a>
                    <a href="/auth/register">Register</a>
                </>
            )}
        </header>
    );
}