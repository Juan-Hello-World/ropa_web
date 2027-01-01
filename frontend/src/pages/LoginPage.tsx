import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/AuthLayout';


export function LoginPage() {
  const { login } = useAuth();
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
      navigate('/catalogo');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Correo o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  }

  return (
  <AuthLayout title="Iniciar sesión" subtitle="Ingresa para agilizar tus compras.">
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">
        Correo
        <input className="campo" type="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        Contraseña
        <input className="campo" type="password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button className="boton" disabled={loading}>
        {loading ? 'Ingresando...' : 'Ingresar'}
      </button>
      <p className="text-center text-sm">
        ¿No tienes cuenta? <Link to="/register" className="font-semibold underline">Regístrate</Link>
      </p>
      <Link to="/forgot-password" className="block text-right text-sm underline">
  ¿Olvidaste tu contraseña?
</Link>
    </form>
  </AuthLayout>
);
}