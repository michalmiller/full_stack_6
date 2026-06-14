import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const validate = () => {
    if (!form.username.trim()) {
      return 'username חובה';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return 'email לא תקין';
    }

    if (form.password.length < 6) {
      return 'סיסמה חייבת להכיל לפחות 6 תווים';
    }

    if (form.password !== form.confirmPassword) {
      return 'אימות סיסמה לא תואם';
    }

    return '';
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/register', {
        name: form.name,
        username: form.username,
        email: form.email,
        phone: form.phone,
        address: form.address,
        password: form.password,
      });
      navigate('/login');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="card" onSubmit={onSubmit}>
        <h1>הרשמה</h1>
        <label htmlFor="name">שם מלא</label>
        <input id="name" name="name" value={form.name} onChange={onChange} required />

        <label htmlFor="username">username</label>
        <input id="username" name="username" value={form.username} onChange={onChange} required />

        <label htmlFor="email">email</label>
        <input id="email" name="email" value={form.email} onChange={onChange} required />

        <label htmlFor="phone">phone</label>
        <input id="phone" name="phone" value={form.phone} onChange={onChange} />

        <label htmlFor="address">address</label>
        <input id="address" name="address" value={form.address} onChange={onChange} />

        <label htmlFor="password">password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
          required
        />

        <label htmlFor="confirmPassword">confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={onChange}
          required
        />

        {error && <p className="error">{error}</p>}

        <button disabled={loading} type="submit">
          {loading ? 'שולח...' : 'Register'}
        </button>

        <p>
          כבר רשומה? <Link to="/login">להתחברות</Link>
        </p>
      </form>
    </section>
  );
}

export default RegisterPage;
