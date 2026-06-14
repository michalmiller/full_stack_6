import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import HomePage from '../pages/HomePage';
import InfoPage from '../pages/InfoPage';
import TodosPage from '../pages/TodosPage';
import PostsPage from '../pages/PostsPage';
import PostDetailsPage from '../pages/PostDetailsPage';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <Navbar />
      {children}
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/users/:username/home"
        element={
          <ProtectedLayout>
            <HomePage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/users/:username/info"
        element={
          <ProtectedLayout>
            <InfoPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/users/:username/todos"
        element={
          <ProtectedLayout>
            <TodosPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/users/:username/posts"
        element={
          <ProtectedLayout>
            <PostsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/users/:username/posts/:postId"
        element={
          <ProtectedLayout>
            <PostDetailsPage />
          </ProtectedLayout>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
