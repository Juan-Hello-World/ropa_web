import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { AuthLayout } from '../components/AuthLayout';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError('Las contraseñas no coinciden');
    setLoading(true);
    setError('');
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout google={false} title="Nueva contraseña" subtitle="Usa al menos 8 caracteres.">
      {done ? (
        <p className="mt-6 text-sm">Contraseña actualizada.</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-sm font-medium">
            Nueva contraseña
            <input className="campo" type="password" required minLength={8} maxLength={72}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Repite la contraseña
            <input className="campo" type="password" required value={confirm}
              onChange={(e) => setConfirm(e.target.value)} />
          </label>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button className="boton" disabled={loading || !token}>
            {loading ? 'Guardando...' : 'Cambiar contraseña'}
          </button>
        </form>
      )}
      <Link to="/login" className="mt-5 block text-center text-sm underline">Ir al login</Link>
    </AuthLayout>
  );
}