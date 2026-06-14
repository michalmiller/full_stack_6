import { Link, useNavigate } from 'react-router-dom';
import { clearSession, getUser } from '../services/storage';

function Navbar() {
  const user = getUser();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const base = `/users/${user.username}`;

  const logout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="brand">MyPlace</div>
      <nav>
        <Link to={`${base}/home`}>בית</Link>
        <Link to={`${base}/info`}>Info</Link>
        <Link to={`${base}/todos`}>Todos</Link>
        <Link to={`${base}/posts`}>Posts</Link>
      </nav>
      <div className="nav-user">
        <span>{user.name}</span>
        <button onClick={logout} type="button">
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
