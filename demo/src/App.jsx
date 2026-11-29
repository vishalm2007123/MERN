import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import Home from './components/Home.jsx'
import Projects from './components/Projects.jsx'
import Employee from './components/Employee.jsx'
import SystemBanner from './components/SystemBanner.jsx'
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
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/employees" element={<Employee />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App