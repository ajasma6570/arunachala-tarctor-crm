import { NextAuthOptions } from "next-auth";
import { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { login } from "./api/auth";

function getTokenExpiry(token: string): number {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64").toString(),
    );
    return payload.exp ? payload.exp * 1000 : 0; // convert to ms
  } catch {
    return 0;
  }
}

async function doRefreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: token.refreshToken }),
      },
    );

    const data = await res.json();

    if (!res.ok || !data?.data) {
      throw new Error("Refresh failed");
    }

    const newAccessToken: string = data.data;
    return {
      ...token,
      accessToken: newAccessToken,
      accessTokenExpires: getTokenExpiry(newAccessToken),
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        try {
          const response = await login({
            username: credentials.username,
            password: credentials.password,
          });

          if (!response.success || !response.data) {
            throw new Error("Login failed");
          }

          return {
            id: response.data.user.id,
            email: response.data.user.email,
            username: response.data.user.username,
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
            role: response.data.user.role,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            throw new Error(error.message);
          }
          throw new Error("Something went wrong");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: getTokenExpiry(user.accessToken),
        };
      }

      if (Date.now() < token.accessTokenExpires - 30_000) {
        return token;
      }

      return doRefreshAccessToken(token);
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.email = token.email;
      session.user.username = token.username;
      session.user.role = token.role;
      session.accessToken = token.accessToken;
      session.error = token.error;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
};
