
import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
    interface Session {
        user: {
            id?: number;
            organization?: string;
            designation?: string;
            error?: string;
        } & DefaultSession["user"]
    }
}
