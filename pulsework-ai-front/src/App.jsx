import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import Home from './components/Home.jsx'
import Projects from './components/Projects.jsx'
import Employee from './components/Employee.jsx'
import SystemBanner from './components/SystemBanner.jsx'
import LandingPage from './components/LandingPage.jsx'
import LoginPage from './components/LoginPage.jsx'
import RegisterPage from './components/RegisterPage.jsx'
import CreateTask from './components/CreateTask.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <SystemBanner />
      <nav aria-label="Main navigation">
        <Link to="/">Home</Link>
        {' | '}
        <Link to="/projects">Projects</Link>
        {' | '}
        <Link to="/employees">Employees</Link>
        {' | '}
        <Link to="/landing">Landing</Link>
        {' | '}
        <Link to="/login">Login</Link>
        {' | '}
        <Link to="/register">Register</Link>
        {' | '}
        <Link to="/create-task">Create Task</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/employees" element={<Employee />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/create-task" element={<CreateTask />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App