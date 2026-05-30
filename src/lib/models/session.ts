import { cookies } from 'next/headers';
import { db } from '@/src/lib/db';
import { sessions, users } from '@/src/lib/schema';
import crypto from 'crypto';
import { eq, and, gt } from 'drizzle-orm';

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    const sessionSecret = crypto.randomBytes(64).toString('hex');
    const secretHash = crypto
        .createHash('sha256')
        .update(sessionSecret)
        .digest('hex');

    const [result] = await db
        .insert(sessions)
        .values({
            secretHash,
            userId,
            expiresAt: expiresAt,
        })
        .returning({ id: sessions.id });

    return { id: result.id, secret: sessionSecret, expiresAt };
}

export async function verifySession() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('sessionId')?.value;
    const sessionSecret = cookieStore.get('sessionSecret')?.value;

    if (!sessionId || !sessionSecret) return null;

    // 1. Находим сессию по ID и проверяем срок действия
    const [session] = await db
        .select()
        .from(sessions)
        .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, new Date())))
        .limit(1);

    if (!session) return null;

    // 2. Проверяем секрет (constant-time сравнение)
    const secretHash = crypto
        .createHash('sha256')
        .update(sessionSecret)
        .digest('hex');

    if (
        !crypto.timingSafeEqual(
            Buffer.from(secretHash),
            Buffer.from(session.secretHash)
        )
    ) {
        return null;
    }

    // 3. Получаем пользователя (без пароля)
    const [user] = await db
        .select({ id: users.id, login: users.login })
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

    if (!user) return null;

    return {
        secretHash: session.secretHash,
        user: {
            id: user.id,
            login: user.login,
        },
        expiresAt: session.expiresAt,
    };
}

export async function deleteSession(sessionId: string) {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
}