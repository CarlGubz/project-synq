import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Button, TextField } from '@/components/ui';
import { ThemeButton } from '@/components/layout/ThemeButton';
import { useAuth } from '@/store/useAuth';

export function LoginPage() {
  const token = useAuth((s) => s.token);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to="/" replace />;

  const isRegister = mode === 'register';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { login, register } = useAuth.getState();
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app">
      <main id="main">
        <form className="stack" onSubmit={submit} style={{ paddingTop: 24 }}>
          <div className="row between">
            <div>
              <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
              <div className="sub">
                {isRegister ? 'Find the next time everyone is free.' : 'Log in to see when your friends are free.'}
              </div>
            </div>
            <ThemeButton />
          </div>

          {isRegister && (
            <TextField
              id="name"
              label="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={80}
              required
            />
          )}
          <TextField
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <TextField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined}
            required
          />
          {isRegister && <div className="sub">At least 8 characters.</div>}

          {error && (
            <div role="alert" style={{ color: 'var(--deal)', fontWeight: 600 }}>
              {error}
            </div>
          )}

          <Button type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setMode(isRegister ? 'login' : 'register');
              setError('');
            }}
          >
            {isRegister ? 'I already have an account' : 'Create an account'}
          </Button>
        </form>
      </main>
    </div>
  );
}
