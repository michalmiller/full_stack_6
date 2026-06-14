import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getUser } from '../services/storage';
import { EmptyState, ErrorState, Loader } from '../components/PageState';
import { removeById, upsertById } from '../services/listState';

function PostsPage() {
  const user = getUser();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', body: '' });
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/posts', { params: { userId: user.id } });
      setPosts(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'טעינת פוסטים נכשלה');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const createPost = async (event) => {
    event.preventDefault();
    try {
      setError('');
      const { data } = await api.post('/posts', { userId: user.id, title: form.title, body: form.body });
      setForm({ title: '', body: '' });
      setPosts((prev) => [data, ...prev]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'יצירת פוסט נכשלה');
    }
  };

  const editPost = async (post) => {
    const title = window.prompt('כותרת חדשה', post.title);
    const body = window.prompt('תוכן חדש', post.body);
    if (!title || !body) return;

    try {
      setError('');
      const { data } = await api.put(`/posts/${post.id}`, { title, body });
      setPosts((prev) => upsertById(prev, data));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'עריכת פוסט נכשלה');
    }
  };

  const removePost = async (postId) => {
    try {
      setError('');
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => removeById(prev, postId));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'מחיקת פוסט נכשלה');
    }
  };

  return (
    <section className="container card">
      <h1>Posts</h1>

      <form className="stack" onSubmit={createPost}>
        <input
          placeholder="כותרת"
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          required
        />
        <textarea
          placeholder="תוכן"
          value={form.body}
          onChange={(event) => setForm((prev) => ({ ...prev, body: event.target.value }))}
          required
        />
        <button type="submit">הוספת פוסט</button>
      </form>

      {loading ? <Loader /> : null}
      {!loading && error ? <ErrorState text={error} /> : null}
      {!loading && !posts.length ? <EmptyState text="אין פוסטים להצגה" /> : null}

      <ul className="list">
        {posts.map((post) => (
          <li key={post.id}>
            <div>
              <h3>{post.title}</h3>
              <p>{post.body.slice(0, 90)}...</p>
            </div>
            <div className="row gap-sm">
              <Link className="btn-link" to={`/users/${user.username}/posts/${post.id}`}>
                צפייה
              </Link>
              <button onClick={() => editPost(post)} type="button">
                עריכה
              </button>
              <button className="danger" onClick={() => removePost(post.id)} type="button">
                מחיקה
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PostsPage;
