import { useState, useEffect } from 'react'

function SystemBanner() {
  const appName = 'PulseWorks-AI'
  const environment = 'Development'
  const status = 'online'

  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className={`system-banner ${status}`}>
      <span><strong>{appName}</strong></span>
      <span>Env: {environment}</span>
      <span>
        Status: {status === 'online' ? 'Online' : 'Offline'}
      </span>
      <span>{currentTime.toLocaleString()}</span>
    </div>
  )
}

export default SystemBanner
