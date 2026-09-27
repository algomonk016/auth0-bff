import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import Users from './pages/Users';
import Todos from './pages/Todos';
import Posts from './pages/Posts';
import './App.css';

export default function App() {
  return (
    <main>
      <h1>JSONPlaceholder explorer</h1>
      <p>Users, todos, and posts through the Fastify backend.</p>
      <p className="note">Writes are simulated by JSONPlaceholder and do not persist.</p>
      <nav aria-label="Resources">
        <NavLink to="/users">Users</NavLink>
        <NavLink to="/todos">Todos</NavLink>
        <NavLink to="/posts">Posts</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/users" replace />} />
        <Route path="/users" element={<Users />} />
        <Route path="/todos" element={<Todos />} />
        <Route path="/posts" element={<Posts />} />
        <Route path="*" element={<section><h2>Page not found</h2><Link to="/users">Go to users</Link></section>} />
      </Routes>
    </main>
  );
}
