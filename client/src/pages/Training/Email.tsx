import { useState } from "react";

export const EmailForm = ({ onSubmit }: { onSubmit: (email: string) => void }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return setError('Некорректный email');
    setError('');
    onSubmit(email);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <label>Email <input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <button type="submit">Отправить</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
};