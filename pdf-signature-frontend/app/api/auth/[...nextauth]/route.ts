
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        }),
    ],
    pages: {
        signIn: '/login',
    },
    callbacks: {
        async session({ session, token }: { session: any, token: any }) {
            // Send user to backend to sync/get DB ID
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/auth`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: session.user?.email,
                        fullName: session.user?.name,
                        image: session.user?.image
                    })
                });

                if (!res.ok) {
                    throw new Error(`Backend responded with ${res.status}`);
                }

                const dbUser = await res.json();
                session.user.id = dbUser.id;
                session.user.organization = dbUser.organization;
                session.user.designation = dbUser.designation;
                session.user.error = undefined; // Clear error if successful
            } catch (e: any) {
                console.error("Backend sync failed", e);
                session.user.error = "Backend connection failed. Feature availability may be limited.";
            }
            return session;
        }
    }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
