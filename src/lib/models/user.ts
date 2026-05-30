// src/core/user.ts
import { db } from "@/src/lib/db";
import { users } from "@/src/lib/schema";
import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';

export async function findUserByLogin(login: string) {
    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.login, login))
        .limit(1);
    return user;
}

export async function verifyUserPassword(password: string, passwordHash: string) {
    return bcrypt.compare(password, passwordHash);
}

export async function findUserById(id: string) {
    const [user] = await db
        .select({
            id: users.id,
            login: users.login,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
            // passwordHash исключаем
        })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);
    return user;
}

export async function createUser(login: string, password: string) {
    // Хешируем пароль
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const now = new Date();

    const [user] = await db
        .insert(users)
        .values({
            login,
            passwordHash,
            createdAt: now,
            updatedAt: now,
        })
        .returning({
            id: users.id,
            login: users.login,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
        });

    return user;
}