import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { getUser } from '../services/storage';
import { EmptyState, ErrorState, Loader } from '../components/PageState';
import { removeById, sortById, upsertById } from '../services/listState';

function TodosPage() {
  const user = getUser();
  const [loading, setLoading] = useState(true);
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('ASC');
  const [error, setError] = useState('');

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError('');
      const params = { userId: user.id, sort };
      if (filter === 'done') params.completed = true;
      if (filter === 'open') params.completed = false;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/todos', { params });
      setTodos(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'טעינת משימות נכשלה');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, [filter, sort]);

  const addTodo = async (event) => {
    event.preventDefault();
    if (!newTitle.trim()) return;

    try {
      setError('');
      const { data } = await api.post('/todos', { userId: user.id, title: newTitle.trim() });
      setNewTitle('');
      setTodos((prev) => sortById(upsertById(prev, data), sort));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'יצירת משימה נכשלה');
    }
  };

  const toggleCompleted = async (todo) => {
    try {
      setError('');
      const { data } = await api.put(`/todos/${todo.id}`, { completed: !todo.completed });
      setTodos((prev) => sortById(upsertById(prev, data), sort));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'עדכון משימה נכשל');
    }
  };

  const editTodo = async (todo) => {
    const nextTitle = window.prompt('עריכת כותרת', todo.title);
    if (!nextTitle) return;

    try {
      setError('');
      const { data } = await api.put(`/todos/${todo.id}`, { title: nextTitle });
      setTodos((prev) => sortById(upsertById(prev, data), sort));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'עריכת משימה נכשלה');
    }
  };

  const removeTodo = async (todoId) => {
    try {
      setError('');
      await api.delete(`/todos/${todoId}`);
      setTodos((prev) => removeById(prev, todoId));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'מחיקת משימה נכשלה');
    }
  };

  const searched = useMemo(() => {
    let next = [...todos];

    if (filter === 'done') {
      next = next.filter((todo) => Boolean(todo.completed));
    }

    if (filter === 'open') {
      next = next.filter((todo) => !Boolean(todo.completed));
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      next = next.filter((todo) => String(todo.title).toLowerCase().includes(term));
    }

    return sortById(next, sort);
  }, [todos, filter, search, sort]);

  return (
    <section className="container card">
      <h1>Todos</h1>

      <form className="row" onSubmit={addTodo}>
        <input
          placeholder="משימה חדשה"
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
        />
        <button type="submit">הוספה</button>
      </form>

      <div className="row">
        <select onChange={(event) => setFilter(event.target.value)} value={filter}>
          <option value="all">הכל</option>
          <option value="done">בוצעו</option>
          <option value="open">לא בוצעו</option>
        </select>

        <input
          placeholder="חיפוש לפי טקסט"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select onChange={(event) => setSort(event.target.value)} value={sort}>
          <option value="ASC">מיון id עולה</option>
          <option value="DESC">מיון id יורד</option>
        </select>

        <button onClick={fetchTodos} type="button">
          חיפוש
        </button>
      </div>

      {loading ? <Loader /> : null}
      {!loading && error ? <ErrorState text={error} /> : null}
      {!loading && !searched.length ? <EmptyState text="אין משימות להצגה" /> : null}

      <ul className="list">
        {searched.map((todo) => (
          <li key={todo.id}>
            <div className="todo-main">
              <input checked={Boolean(todo.completed)} onChange={() => toggleCompleted(todo)} type="checkbox" />
              <span>
                #{todo.id} - {todo.title}
              </span>
            </div>
            <div className="row gap-sm">
              <button onClick={() => editTodo(todo)} type="button">
                עריכה
              </button>
              <button className="danger" onClick={() => removeTodo(todo.id)} type="button">
                מחיקה
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default TodosPage;
