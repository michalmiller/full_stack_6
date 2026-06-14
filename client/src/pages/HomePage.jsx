import { Link } from 'react-router-dom';
import { getUser } from '../services/storage';

function HomePage() {
  const user = getUser();
  const base = `/users/${user.username}`;

  return (
    <section className="container card">
      <h1>שלום, {user.name}</h1>
      <p>ברוכה הבאה למערכת MyPlace לניהול משימות ופוסטים.</p>
      <div className="action-grid">
        <Link className="tile" to={`${base}/info`}>
          Info
        </Link>
        <Link className="tile" to={`${base}/todos`}>
          Todos
        </Link>
        <Link className="tile" to={`${base}/posts`}>
          Posts
        </Link>
      </div>
    </section>
  );
}

export default HomePage;
