// core/session.ts
import { cookies } from 'next/headers';
import { getDb } from '@/src/lib/mongodb';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';

export async function createSession(userId: ObjectId, login: string) {
    //const sessionId = crypto.randomBytes(32).toString('hex');
    const sessionSecret = crypto.randomBytes(64).toString('hex');

    const secretHash = crypto
        .createHash('sha256')
        .update(sessionSecret)
        .digest('hex');

    const db = await getDb();

    const result = await db.collection('sessions').insertOne({
        //_id: sessionId,
        secretHash: secretHash,
        userId: userId,
        login: login,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return { _id: result.insertedId.toString(), secret: sessionSecret };
}

export async function verifySession() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('sessionId')?.value;
    const sessionSecret = cookieStore.get('sessionSecret')?.value;

    if (!sessionId || !sessionSecret) return null;

    const db = await getDb();

    // 1. Сначала находим сессию по ID
    const session = await db.collection('sessions').findOne({
        _id: new ObjectId(sessionId),
        expiresAt: { $gt: new Date() }
    });

    if (!session) return null;

    // 2. Потом проверяем секрет constant-time сравнением
    const secretHash = crypto
        .createHash('sha256')
        .update(sessionSecret)
        .digest('hex');

    // Constant-time сравнение (важно для безопасности!)
    if (!crypto.timingSafeEqual(
        Buffer.from(secretHash),
        Buffer.from(session.secretHash)
    )) {
        return null;
    }

    // 3. Получаем пользователя
    const user = await db.collection('users').findOne(
        { _id: session.userId },
        { projection: { passwordHash: 0 } }
    );

    if (!user) return null;

    return {
        secretHash: session.secretHash,
        user: user ? {
            id: user._id.toString(),
            login: user.login,
        } : null,
        expiresAt: session.expiresAt,
    };
}

export async function deleteSession(sessionId: string) {
    const db = await getDb();
    await db.collection('sessions').deleteOne({ _id: new ObjectId(sessionId) });
}