import { useState, useEffect } from 'react'
import './App.css'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import AssistantPanel from './components/AssistantPanel'
import AILearningScore from './components/AILearningScore'
import UserProfileCard from './components/UserProfileCard'
import UpcomingMeetings from './components/UpcomingMeetings'
import UIShowcase from './components/ui/UIShowcase'
import GmailPage from './pages/GmailPage'

function getPage() {
  if (window.location.pathname.startsWith('/gmail')) return 'gmail'
  return window.location.hash === '#/components' ? 'components' : 'dashboard'
}

export default function App() {
  const [page, setPage] = useState(getPage)

  useEffect(() => {
    const onHash = () => setPage(getPage())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (page === 'gmail') {
    return <GmailPage />
  }

  if (page === 'components') {
    return (
      <div style={{ fontFamily: "'Poppins', sans-serif" }}>
        <UIShowcase />
      </div>
    )
  }

  return (
    <div
      className="flex h-screen w-screen overflow-hidden bg-[#f5f7fa]"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <Sidebar />

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Header />

        {/* Main content area */}
        <div
          className="flex flex-1 overflow-hidden"
          style={{ padding: 16, gap: 16 }}
        >
          {/* Assistant panel — takes all remaining space */}
          <AssistantPanel />

          {/* Right sidebar — fixed width */}
          <div
            className="flex flex-col overflow-hidden shrink-0"
            style={{ width: 380, gap: 16 }}
          >
            <UpcomingMeetings />
            <UserProfileCard />
            <AILearningScore />
          </div>
        </div>
      </div>
    </div>
  )
}
