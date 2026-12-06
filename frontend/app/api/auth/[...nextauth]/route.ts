// frontend\app\api\auth\[...nextauth]\route.ts
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1`
  : 'http://localhost:4000/api/v1';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || "edificio_xyz_super_secure_jwt_secret_key_2026",
  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async signIn({ user, account, profile }: any) {
      if (account?.provider === 'google') {
        const email = profile?.email || user?.email;
        if (!email) {
          return `/login?error=${encodeURIComponent('No se pudo obtener el correo de Google.')}`;
        }

        try {
          const response = await fetch(`${BACKEND_URL}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              name: profile?.name || user?.name || email.split('@')[0],
              picture: profile?.picture || user?.image || undefined,
            }),
          });

          const data = await response.json().catch(() => ({}));

          if (response.ok && data?.token && data?.usuario?.rol) {
            user.backendToken = data.token;
            user.backendUser = data.usuario;
            return true;
          }

          const message =
            data?.message ||
            'Tu correo no está registrado o no tiene permisos para ingresar con Google.';
          return `/login?error=${encodeURIComponent(message)}`;
        } catch (error) {
          console.error('Error autenticando con Google en backend:', error);
          return `/login?error=${encodeURIComponent('No se pudo conectar con el servidor de autenticación.')}`;
        }
      }
      return true;
    },
    async jwt({ token, user }: any) {
      if (user) {
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image || user.picture;
        token.backendToken = user.backendToken;
        token.backendUser = user.backendUser;
        token.rol = user.backendUser?.rol;
      }
      return token;
    },
    async session({ session, token }: any) {
      session.backendToken = token.backendToken;
      session.backendUser = token.backendUser;
      session.user = {
        ...session.user,
        email: token.email,
        name: token.name,
        image: token.picture,
        rol: token.backendUser?.rol || token.rol,
        backendToken: token.backendToken,
        backendUser: token.backendUser,
      };
      return session;
    },
    async signOut({ token }: any) {
      const backendToken = token?.backendToken;
      if (backendToken) {
        try {
          await fetch(`${BACKEND_URL}/auth/logout`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${backendToken}`,
            },
          });
        } catch (error) {
          console.error('Error notifying backend logout:', error);
        }
      }
      return true;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

