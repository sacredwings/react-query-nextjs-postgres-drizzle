// components/RegisterForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRegister } from '@/src/shared/hooks/useAuth';

interface RegisterFormData {
    login: string;

    password: string;
    confirmPassword: string;
}

interface FormErrors {
    login?: string;

    password?: string;
    confirmPassword?: string;
    general?: string;
}

export function RegisterForm() {
    const router = useRouter();
    const { register, isRegistering, error, reset, isSuccess } = useRegister();

    const [formData, setFormData] = useState<RegisterFormData>({
        login: '',
        password: '',
        confirmPassword: '',
    });

    const [errors, setErrors] = useState<FormErrors>({});

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Валидация логина
        if (!formData.login.trim()) {
            newErrors.login = 'Login is required';
        } else if (formData.login.length < 3) {
            newErrors.login = 'Login must be at least 3 characters';
        } else if (formData.login.length > 20) {
            newErrors.login = 'Login must be less than 20 characters';
        }

        // Валидация пароля
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        } else if (formData.password.length > 50) {
            newErrors.password = 'Password must be less than 50 characters';
        }

        // Подтверждение пароля
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Очищаем ошибку поля при изменении
        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
        // Очищаем общую ошибку при изменении любого поля
        if (errors.general) {
            setErrors(prev => ({ ...prev, general: undefined }));
        }
        // Сбрасываем состояние мутации
        reset();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            await register({
                login: formData.login,
                password: formData.password,
            });

            // Успешная регистрация - редирект на дашборд или страницу приветствия
            router.push('/dashboard');
        } catch (err) {
            // Ошибка уже в error из хука
            console.error('Registration error:', err);
        }
    };

    // Если регистрация успешна, можно показать сообщение
    if (isSuccess) {
        return (
            <div className="register-success">
                <h2>Registration successful!</h2>
                <p>Welcome aboard! Redirecting to dashboard...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="register-form">
            <h2>Create Account</h2>

            {/* Логин */}
            <div className="form-group">
                <label htmlFor="login">Login</label>
                <input
                    id="login"
                    name="login"
                    type="text"
                    value={formData.login}
                    onChange={handleChange}
                    disabled={isRegistering}
                    placeholder="Enter your login"
                    className={errors.login ? 'error' : ''}
                />
                {errors.login && <span className="error-message">{errors.login}</span>}
            </div>


            {/* Пароль */}
            <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isRegistering}
                    placeholder="Enter your password"
                    className={errors.password ? 'error' : ''}
                />
                {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            {/* Подтверждение пароля */}
            <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isRegistering}
                    placeholder="Confirm your password"
                    className={errors.confirmPassword ? 'error' : ''}
                />
                {errors.confirmPassword && (
                    <span className="error-message">{errors.confirmPassword}</span>
                )}
            </div>

            {/* Общая ошибка */}
            {error && (
                <div className="error-message general">
                    {error.message}
                </div>
            )}

            {/* Кнопка отправки */}
            <button
                type="submit"
                disabled={isRegistering}
                className="submit-btn"
            >
                {isRegistering ? 'Creating account...' : 'Register'}
            </button>

            {/* Ссылка на логин */}
            <div className="login-link">
                Already have an account? <a href="/login">Login here</a>
            </div>
        </form>
    );
}