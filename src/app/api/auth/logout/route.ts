// app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { response } from '@/src/lib/response';
import { deleteSession } from '@/src/lib/models/session';

export async function POST() {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get('sessionId')?.value;

        if (sessionId) {
            await deleteSession(sessionId);
        }

        cookieStore.delete('sessionId');
        cookieStore.delete('sessionSecret');

        return NextResponse.json(
            response.ok({ success: true }),
            { status: 200 }
        );

    } catch (error) {
        console.error('Logout error:', error);
        return NextResponse.json(
            response.error(500, 'Internal server error'),
            { status: 500 }
        );
    }
}