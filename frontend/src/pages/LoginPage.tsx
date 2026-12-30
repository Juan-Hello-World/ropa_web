import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';

export function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Correo o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-14">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
      >
        <h1 className="text-xl font-bold text-neutral-900">Iniciar sesión</h1>
        <p className="text-xs text-neutral-500">
          Ingresa con tu cuenta para agilizar tus compras.
        </p>

        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-700">Correo</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="cliente@correo.com"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div className='relative my-2 flex items-center justify-center'>
          <span className='bg-white px-2 text-xs text-neutral-400'> o continúa con</span>
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              if (!credentialResponse.credential) return;
              setError(null);
              setLoading(true);
              try {
                await loginWithGoogle(credentialResponse.credential);
                navigate('/');
              } catch (err){
                setError(err instanceof Error ? err.message : 'Error al iniciar sesión con Google');
              } finally {
                setLoading(false);
              }
            }}
            onError={() => setError("No se pudo conectar con Google")}
            /> 
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-700">Contraseña</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-neutral-900 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>

        <p className="text-center text-xs text-neutral-600">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="font-semibold text-neutral-900 underline">
            Regístrate aquí
          </Link>
        </p>
      </form>
    </main>
  );
}