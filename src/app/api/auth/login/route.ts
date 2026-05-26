// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { response } from '@/src/lib/response';
import { findUserByLogin, verifyUserPassword } from '@/src/lib/models/user';
import { createSession } from '@/src/lib/models/session';
import { z } from 'zod';

const loginSchema = z.object({
    login: z.string().min(3).max(32),
    password: z.string().min(8).max(32),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { login, password } = loginSchema.parse(body);

        const user = await findUserByLogin(login);
        if (!user) {
            return NextResponse.json(
                response.error(401, 'Invalid login or password'),
                { status: 401 }
            );
        }

        const isValid = await verifyUserPassword(password, user.passwordHash);
        if (!isValid) {
            return NextResponse.json(
                response.error(401, 'Invalid login or password'),
                { status: 401 }
            );
        }

        const session = await createSession(user._id, user.login);

        const cookieStore = await cookies();
        cookieStore.set('sessionId', session._id, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
        });

        cookieStore.set('sessionSecret', session.secret, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
        });

        return NextResponse.json(
            response.ok({
                user: {
                    id: user._id.toString(),
                    login: user.login,
                    email: user.email,
                    role: user.role,
                }
            }),
            { status: 200 }
        );

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            response.error(500, 'Internal server error'),
            { status: 500 }
        );
    }
}