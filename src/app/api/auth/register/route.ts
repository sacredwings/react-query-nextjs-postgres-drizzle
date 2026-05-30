// app/api/auth/register/route.ts
import { NextResponse } from 'next/server'
import { response } from "@/src/lib/response"
import Joi from "joi"
import {createUser, findUserByLogin} from "@/src/lib/models/user"
import {createSession} from "@/src/lib/models/session";
import {cookies} from "next/headers";

const schema = Joi.object({
    login: Joi.string().min(3).max(32).required(),
    password: Joi.string().min(8).max(32).required(),
})

export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Валидация
        const { error } = schema.validate(body)
        if (error) {
            return NextResponse.json(
                response.error(400, error.details[0].message),
                { status: 400 }
            )
        }

        const { login, password } = body

        // Проверка существования
        const exists = await findUserByLogin( login )
        if (exists) {
            return NextResponse.json(
                response.error(409, 'User already exists'),
                { status: 409 }
            )
        }

        // Создание пользователя
        const user = await createUser( login, password )

        // Делаем авторизацию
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

        // Ответ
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
            { status: 201 }
        )

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            response.error(500, 'Internal server error'),
            { status: 500 }
        );
    }
}