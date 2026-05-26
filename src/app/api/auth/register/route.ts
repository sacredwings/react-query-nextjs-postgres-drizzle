// app/api/auth/register/route.ts
import { NextResponse } from 'next/server'
import { response } from "@/src/lib/response"
import Joi from "joi"
import {createUser, findUserByLogin} from "@/src/lib/models/user"
import {createSession} from "@/src/lib/session";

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
        const session = await createSession( user._id )

        // Ответ
        return NextResponse.json(
            response.ok({ sessionId: session._id, sessionSecret: session.secret }),
            { status: 201 }
        )

    } catch (e) {
        console.error(e);
        const err = e as { code?: number; msg?: string };
        return NextResponse.json(
            response.error(err.code || 500, err.msg || 'Internal error'),
            { status: err.code || 500 }
        );
    }
}