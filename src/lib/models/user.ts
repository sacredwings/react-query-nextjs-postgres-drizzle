// src/core/user.ts
import { getDb } from "@/src/lib/mongodb";
import bcrypt from 'bcrypt';
import { ObjectId } from 'mongodb';

export async function findUserByLogin(login: string) {
    const db = await getDb();
    return db.collection('users').findOne({ login });
}

export async function verifyUserPassword(password: string, passwordHash: string) {
    return bcrypt.compare(password, passwordHash);
}

export async function findUserById(id: ObjectId) {
    const db = await getDb();
    return db.collection('users').findOne(
        { _id: id },
        { projection: { passwordHash: 0 } }
    );
}

export async function createUser(login: string, password: string) {
    const db = await getDb();

    // Хешируем пароль
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Создаем пользователя
    const now = new Date();
    const user = {
        login,
        passwordHash,
        createdAt: now,
        updatedAt: now,
    };

    const result = await db.collection('users').insertOne(user);

    // Возвращаем созданного пользователя (без пароля)
    return {
        _id: result.insertedId,
        login,
        createdAt: now,
        updatedAt: now,
    };
}