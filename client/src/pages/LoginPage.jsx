import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { saveSession } from '../services/storage';

function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/login', form);
      saveSession(data.token, data.user);
      navigate(`/users/${data.user.username}/home`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="card" onSubmit={onSubmit}>
        <h1>התחברות</h1>
        <label htmlFor="username">username</label>
        <input id="username" name="username" value={form.username} onChange={onChange} required />

        <label htmlFor="password">password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
          required
        />

        {error && <p className="error">{error}</p>}

        <button disabled={loading} type="submit">
          {loading ? 'טוען...' : 'Login'}
        </button>

        <p>
          אין לך משתמש? <Link to="/register">להרשמה</Link>
        </p>
      </form>
    </section>
  );
}

export default LoginPage;
