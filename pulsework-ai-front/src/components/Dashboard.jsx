import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import api from '../config/api'

function Dashboard() {
  const [counts, setCounts] = useState({ tasks: 0, employees: 0, uploads: 0 })

  useEffect(() => {
    let active = true
    Promise.allSettled([
      api.get('/tasks'),
      api.get('/employees'),
      api.get('/upload'),
    ]).then(([tasksRes, empRes, uploadRes]) => {
      if (!active) return
      setCounts({
        tasks: tasksRes.status === 'fulfilled' && Array.isArray(tasksRes.value.data) ? tasksRes.value.data.length : 0,
        employees: empRes.status === 'fulfilled' && Array.isArray(empRes.value.data) ? empRes.value.data.length : 0,
        uploads: uploadRes.status === 'fulfilled' && Array.isArray(uploadRes.value.data) ? uploadRes.value.data.length : 0,
      })
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="max-w-5xl mx-auto py-10 px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm">Overview of your workspace</p>
        </div>
        <Link to="/create-task">
          <Button>Create New Task</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-purple-600">Tasks ({counts.tasks})</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm mb-4">
              Create, update, summarize, and manage team tasks.
            </p>
            <Link to="/create-task" className="text-sm text-purple-600 hover:underline">
              Go to Tasks
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-purple-600">Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm mb-4">View all ongoing projects.</p>
            <Link to="/projects" className="text-sm text-purple-600 hover:underline">
              Go to Projects
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-purple-600">Employees ({counts.employees})</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm mb-4">Check and manage your team directory.</p>
            <Link to="/employees" className="text-sm text-purple-600 hover:underline">
              Go to Employees
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-purple-600">File Uploads ({counts.uploads})</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm mb-4">Upload and manage files in Cloudinary.</p>
            <Link to="/upload" className="text-sm text-purple-600 hover:underline">
              Go to Uploads
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
