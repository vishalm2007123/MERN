import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import SystemBanner from './components/SystemBanner.jsx'
import Navbar from './components/Navbar.jsx'
import LandingPage from './components/LandingPage.jsx'
import LoginPage from './components/LoginPage.jsx'
import RegisterPage from './components/RegisterPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import CreateTask from './components/CreateTask.jsx'
import Projects from './components/Projects.jsx'
import Employee from './components/Employee.jsx'
import FileUpload from './components/FileUpload.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <SystemBanner />
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create-task" element={<CreateTask />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/employees" element={<Employee />} />
            <Route path="/upload" element={<FileUpload />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
