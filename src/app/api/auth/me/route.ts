// app/api/auth/me/route.ts
import { NextResponse } from 'next/server';
import { response } from "@/src/lib/response";
import { verifySession } from "@/src/lib/models/session";
import { findUserById } from "@/src/lib/models/user";

export async function GET() {
    try {
        // Проверяем сессию
        const session = await verifySession();

        if (!session) {
            return NextResponse.json(
                response.error(401, 'No active session'),
                { status: 401 }
            );
        }

        // Получаем данные пользователя
        const user = await findUserById(session.user.id);

        if (!user) {
            return NextResponse.json(
                response.error(404, 'User not found'),
                { status: 404 }
            );
        }

        // Возвращаем данные пользователя
        return NextResponse.json(
            response.ok({
                user: {
                    id: user.id,
                    login: user.login,
                    createdAt: user.createdAt
                }
            }),
            { status: 200 }
        );

    } catch (err) {
        console.error('Get current user error:', err);
        return NextResponse.json(
            response.error(500, 'Internal server error'),
            { status: 500 }
        );
    }
}