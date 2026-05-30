// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { response } from '@/src/lib/response';
import { findUserByLogin, verifyUserPassword } from '@/src/lib/models/user';
import { createSession } from '@/src/lib/models/session';
import Joi from "joi"

const schema = Joi.object({
    login: Joi.string().min(3).max(32).required(),
    password: Joi.string().min(8).max(32).required(),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Валидация
        const { error } = schema.validate(body)
        if (error) {
            return NextResponse.json(
                response.error(400, error.details[0].message),
                { status: 400 }
            )
        }

        const { login, password } = body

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

        const session = await createSession( user.id )

        const cookieStore = await cookies();
        cookieStore.set('sessionId', session.id, {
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
                session: {
                    sessionId: session.id,
                    sessionSecret: session.secret,
                    expiresAt: session.expiresAt,
                },
                user: {
                    id: user.id,
                    login: user.login,
                }
            }),
            { status: 200 }
        );

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            response.error(500, 'Internal server error'),
            { status: 500 }
        );
    }
}