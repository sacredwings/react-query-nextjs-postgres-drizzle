import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifySession } from '@/src/lib/models/session';

export async function proxy(request: NextRequest) {
    // verifySession() уже все проверяет внутри!
    const session = await verifySession();

    // Если сессия невалидна - просто пропускаем (без заголовков)
    if (!session || !session.user) {
        return NextResponse.next();
    }

    // Все ок, добавляем пользователя в headers
    const headers = new Headers(request.headers);
    headers.set('x-user-id', session.user.id);
    headers.set('x-user-login', session.user.login);

    return NextResponse.next({ request: { headers } });
}