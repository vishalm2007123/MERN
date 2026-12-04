import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-purple-600 font-semibold'
      : 'text-gray-600 hover:text-purple-600'

  return (
    <nav className="flex flex-wrap items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
      <Link to="/" className="text-xl font-bold text-purple-600">
        PulseWorks-AI
      </Link>
      <div className="flex flex-wrap items-center gap-5 text-sm">
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
        <NavLink to="/create-task" className={linkClass}>Create Task</NavLink>
        <NavLink to="/projects" className={linkClass}>Projects</NavLink>
        <NavLink to="/employees" className={linkClass}>Employees</NavLink>
        <NavLink to="/upload" className={linkClass}>Uploads</NavLink>
        <NavLink to="/login" className={linkClass}>Login</NavLink>
        <NavLink to="/register" className={linkClass}>Register</NavLink>
      </div>
    </nav>
  )
}

export default Navbar
