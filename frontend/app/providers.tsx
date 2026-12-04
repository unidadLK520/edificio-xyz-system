// frontend\app\providers.tsx
'use client'

import { SessionProvider } from "next-auth/react";
import { FechaSistemaProvider } from '@/context/FechaSistemaContext';
import { useEffect } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <BackendTokenHandler />
      <FechaSistemaProvider>{children}</FechaSistemaProvider>
    </SessionProvider>
  );
}

function BackendTokenHandler() {
  useEffect(() => {
    const syncSession = async () => {
      try {
        const response = await fetch('/api/auth/session');
        if (!response.ok) return;

        const session = await response.json();
        const backendToken = session?.backendToken || session?.user?.backendToken;
        const backendUser = session?.backendUser || session?.user?.backendUser;
        const rol = backendUser?.rol || session?.user?.rol;

        if (backendToken && rol && typeof window !== 'undefined') {
          const currentToken = localStorage.getItem('auth_token');
          const currentRole = localStorage.getItem('user_role');

          if (currentToken !== backendToken || currentRole !== rol) {
            document.cookie = `auth_token=${backendToken}; path=/; max-age=28800; samesite=lax`;
            localStorage.setItem('auth_token', backendToken);
            localStorage.setItem('user_role', rol);
            localStorage.setItem(
              'user_profile',
              JSON.stringify({
                email: backendUser?.correo || session?.user?.email || '',
                nombre: backendUser?.nombreUsuario || session?.user?.name || 'Usuario',
                rolActivo: rol,
              })
            );
          }
        }
      } catch {
        // Silenciar errores transitorios de red
      }
    };

    syncSession();
    const interval = setInterval(syncSession, 30000);
    return () => clearInterval(interval);
  }, []);

  return null;
}
