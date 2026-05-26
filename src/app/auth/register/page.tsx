// app/register/page.tsx
'use client';

import { RegisterForm } from '@/src/components/auth/RegisterForm';

export default function RegisterPage() {
    return (
        <div className="register-page">
            <div className="register-container">
                <RegisterForm />
            </div>
        </div>
    );
}