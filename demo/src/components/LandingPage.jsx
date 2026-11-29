import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

function LandingPage() {
  return (
    <div className="min-h-screen bg-white">

      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-200">
        <span className="text-xl font-bold text-purple-600">PulseWorks-AI</span>
        <div className="flex gap-4">
          <Link to="/login">
            <Button variant="outline">Login</Button>
          </Link>
          <Link to="/register">
            <Button>Register</Button>
          </Link>
        </div>
      </nav>

      <section className="text-center py-24 px-8">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">Welcome to PulseWorks-AI</h1>
        <p className="text-lg text-gray-500 mb-8">Manage your work smarter with AI-powered tools.</p>
        <div className="flex justify-center gap-4">
          <Link to="/register">
            <Button size="lg">Get Started</Button>
          </Link>
          <Link to="/login">
            <Button size="lg" variant="outline">Login</Button>
          </Link>
        </div>
      </section>

      <section className="py-16 px-8 bg-gray-50">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="p-6 bg-white rounded-lg border border-gray-200">
            <h3 className="text-xl font-semibold text-purple-600 mb-2">AI Assistance</h3>
            <p className="text-gray-500">Get intelligent suggestions to boost your productivity.</p>
          </div>
          <div className="p-6 bg-white rounded-lg border border-gray-200">
            <h3 className="text-xl font-semibold text-purple-600 mb-2">Project Tracking</h3>
            <p className="text-gray-500">Track your projects and tasks in one place.</p>
          </div>
          <div className="p-6 bg-white rounded-lg border border-gray-200">
            <h3 className="text-xl font-semibold text-purple-600 mb-2">Team Management</h3>
            <p className="text-gray-500">Manage your team and roles with ease.</p>
          </div>
        </div>
      </section>

    </div>
  )
}

export default LandingPage
