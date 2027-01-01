import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';

function GoogleAccess() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mt-6">
      <div className="flex justify-center">
        <GoogleLogin
          text="continue_with"
          onSuccess={async ({ credential }) => {
            if (!credential) return;
            setError(null);
            try {
              await loginWithGoogle(credential);
              navigate('/catalogo');
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Error al iniciar sesión con Google');
            }
          }}
          onError={() => setError('No se pudo conectar con Google')}
        />
      </div>
      {error && <p className="mt-2 text-center text-xs text-red-700">{error}</p>}
      <div className="mt-5 flex items-center gap-3 text-xs text-neutral-500">
        <hr className="flex-1 border-neutral-200" />
        o usa tu correo
        <hr className="flex-1 border-neutral-200" />
      </div>
    </div>
  );
}

export function AuthLayout({ title, subtitle, children, google = true }: {
  title: string;
  subtitle: string;
  children: ReactNode;
  google?: boolean;
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="grid overflow-hidden rounded-2xl border border-neutral-200 bg-white md:grid-cols-2">
        <aside className="hidden flex-col justify-end bg-neutral-900 p-10 text-white md:flex">
          <p className="font-display text-4xl font-bold">Polos de algodón peruano</p>
          <p className="mt-3 text-sm text-neutral-200">Envíos a todo Lima por S/ 10.00.</p>
        </aside>
        <section className="p-6 sm:p-10">
          <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
          <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>
          {google && <GoogleAccess />}
          {children}
        </section>
      </div>
    </main>
  );
}