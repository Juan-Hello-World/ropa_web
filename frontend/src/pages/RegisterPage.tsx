import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      navigate('/catalogo');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar el registro');
    } finally {
      setLoading(false);
    }
  }

  return (
  <AuthLayout title="Crear cuenta" subtitle="Tus datos se completarán solos al pagar.">
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">
        Nombre completo
        <input className="campo" required value={fullName}
          onChange={(e) => setFullName(e.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        Correo
        <input className="campo" type="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        Celular (opcional)
        <input className="campo" type="tel" value={phone}
          onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        Contraseña (mín. 8 caracteres)
        <input className="campo" type="password" required minLength={8} value={password}
          onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button className="boton" disabled={loading}>
        {loading ? 'Creando cuenta...' : 'Registrarme'}
      </button>
      <p className="text-center text-sm">
        ¿Ya tienes cuenta? <Link to="/login" className="font-semibold underline">Inicia sesión</Link>
      </p>
    </form>
  </AuthLayout>
);
}