// app/api/auth/session/route.ts
import { NextResponse } from 'next/server';
import { verifySession } from '@/src/lib/models/session';
import { response } from '@/src/lib/response';

export async function GET() {
    try {
        const session = await verifySession();

        if (!session || !session.user) {
            return NextResponse.json(
                response.ok({ isAuthenticated: false }),
                { status: 200 }
            );
        }

        return NextResponse.json(
            response.ok({
                isAuthenticated: true,
                user: session.user,
                expiresAt: session.expiresAt,
            }),
            { status: 200 }
        );

    } catch (error) {
        console.error('Session error:', error);
        return NextResponse.json(
            response.error(500, 'Internal server error'),
            { status: 500 }
        );
    }
}