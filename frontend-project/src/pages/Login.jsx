import { useState } from 'react';

export default function Login({ onLogin, error }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold mb-4">BWS Login</h1>
        {error && <div className="mb-4 rounded border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">{error}</div>}
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium">Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
              placeholder="admin"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
              placeholder="Admin@123"
            />
          </label>
          <button
            onClick={() => onLogin({ username, password })}
            className="w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
