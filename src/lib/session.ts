// src/core/session.ts
import { cookies } from 'next/headers';
import { getDb } from "@/src/lib/mongodb";
import crypto from 'crypto';
import { ObjectId } from 'mongodb';

export async function createSession(userId: ObjectId, login: string) {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const sessionSecret = crypto.randomBytes(64).toString('hex');

    // Храним ХЭШ secret в БД
    const secretHash = crypto
        .createHash('sha256')
        .update(sessionSecret)
        .digest('hex');

    const db = await getDb();

    await db.collection('sessions').insertOne({
        _id: sessionId,
        secretHash: secretHash,
        userId: userId,
        login: login,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 дней
    });

    // В cookies отправляем plain secret
    return { _id: sessionId, secret: sessionSecret };
}

export async function verifySession() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('sessionId')?.value;
    const sessionSecret = cookieStore.get('sessionSecret')?.value;

    if (!sessionId || !sessionSecret) return null;

    // Хэшируем secret из cookie
    const secretHash = crypto
        .createHash('sha256')
        .update(sessionSecret)
        .digest('hex');

    const db = await getDb();

    const session = await db.collection('sessions').findOne({
        _id: sessionId,
        secretHash: secretHash,
        expiresAt: { $gt: new Date() }
    });

    return session;
}

export async function deleteSession(sessionId: string) {
    const db = await getDb();
    await db.collection('sessions').deleteOne({ _id: sessionId });
}