import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import { AuthLayout } from "../components/AuthLayout";

export function ForgotPasswordPage(){
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e. preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await apiFetch<{message: string}>('/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({email}),
            });
            setMessage(res.message);
        } catch (err){
            setError(err instanceof Error ? err.message: 'No se pudo enviar. Intente nuevamente');
        } finally {
            setLoading(false);
        }
    }

    return (
    <AuthLayout google={false} title="Recuperar contraseña" subtitle="Te enviaremos un enlace a tu correo.">
      {message ? (
        <p className="mt-6 text-sm">{message} Revisa también la carpeta de spam.</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-sm font-medium">
            Correo
            <input className="campo" type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button className="boton" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </form>
      )}
      <Link to="/login" className="mt-5 block text-center text-sm underline">Volver al login</Link>
    </AuthLayout>
  );
}