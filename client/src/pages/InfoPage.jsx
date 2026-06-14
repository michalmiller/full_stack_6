import { useEffect, useState } from 'react';
import api from '../services/api';
import { getUser, saveSession, getToken } from '../services/storage';
import { Loader } from '../components/PageState';

function InfoPage() {
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const currentUser = getUser();
  const [form, setForm] = useState({
    name: currentUser.name || '',
    email: currentUser.email || '',
    phone: currentUser.phone || '',
    address: currentUser.address || '',
  });

  useEffect(() => {
    async function loadUser() {
      const { data } = await api.get(`/users/${currentUser.id}`);
      setForm({
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
      });
      setLoading(false);
    }

    loadUser();
  }, [currentUser.id]);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSave = async () => {
    const { data } = await api.put(`/users/${currentUser.id}`, form);
    saveSession(getToken(), {
      ...currentUser,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
    });
    setEditing(false);
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <section className="container card">
      <h1>Info</h1>
      <div className="info-grid">
        <label>שם</label>
        <input disabled={!editing} name="name" onChange={onChange} value={form.name} />

        <label>username</label>
        <input disabled value={currentUser.username} />

        <label>email</label>
        <input disabled={!editing} name="email" onChange={onChange} value={form.email} />

        <label>phone</label>
        <input disabled={!editing} name="phone" onChange={onChange} value={form.phone} />

        <label>address</label>
        <input disabled={!editing} name="address" onChange={onChange} value={form.address} />
      </div>
      {!editing ? (
        <button onClick={() => setEditing(true)} type="button">
          עריכת פרטים
        </button>
      ) : (
        <button onClick={onSave} type="button">
          שמירה
        </button>
      )}
    </section>
  );
}

export default InfoPage;
