import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { getUser } from '../services/storage';
import { EmptyState, ErrorState, Loader } from '../components/PageState';
import { removeById, upsertById } from '../services/listState';

function PostDetailsPage() {
  const { postId } = useParams();
  const user = getUser();
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [{ data: postData }, { data: commentsData }] = await Promise.all([
        api.get(`/posts/${postId}`),
        api.get('/comments', { params: { postId } }),
      ]);

      setPost(postData);
      setComments(commentsData);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'טעינת פרטי פוסט נכשלה');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [postId]);

  const addComment = async (event) => {
    event.preventDefault();
    if (!newComment.trim()) return;

    try {
      setError('');
      const { data } = await api.post('/comments', { postId: Number(postId), body: newComment });
      setNewComment('');
      setComments((prev) => [...prev, data]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'הוספת תגובה נכשלה');
    }
  };

  const editComment = async (comment) => {
    const body = window.prompt('עריכת תגובה', comment.body);
    if (!body) return;

    try {
      setError('');
      const { data } = await api.put(`/comments/${comment.id}`, { body });
      setComments((prev) => upsertById(prev, data));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'עריכת תגובה נכשלה');
    }
  };

  const removeComment = async (commentId) => {
    try {
      setError('');
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => removeById(prev, commentId));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'מחיקת תגובה נכשלה');
    }
  };

  if (loading) return <Loader />;

  return (
    <section className="container card">
      <h1>{post?.title}</h1>
      <p>{post?.body}</p>

      <h2>תגובות</h2>
      <form className="row" onSubmit={addComment}>
        <input
          value={newComment}
          onChange={(event) => setNewComment(event.target.value)}
          placeholder="כתיבת תגובה"
        />
        <button type="submit">הוספה</button>
      </form>

      {error ? <ErrorState text={error} /> : null}
      {!comments.length ? <EmptyState text="אין תגובות להצגה" /> : null}
      <ul className="list">
        {comments.map((comment) => (
          <li key={comment.id}>
            <div>
              <strong>{comment.name}</strong>
              <p>{comment.email}</p>
              <p>{comment.body}</p>
            </div>
            {Number(comment.userId) === Number(user.id) ? (
              <div className="row gap-sm">
                <button onClick={() => editComment(comment)} type="button">
                  עריכה
                </button>
                <button className="danger" onClick={() => removeComment(comment.id)} type="button">
                  מחיקה
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PostDetailsPage;
