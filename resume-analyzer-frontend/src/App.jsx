import React, { useState } from 'react'
import UploadTab from './components/UploadTab'
import HistoryTab from './components/HistoryTab'

export default function App() {
  const [tab, setTab] = useState('upload')
  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="container">
        <header className="header">
          <h1>DeepKlarity — Resume Analyzer</h1>
          <div className="tabs">
            <button onClick={() => setTab('upload')} className={tab === 'upload' ? 'active' : 'btn'}>Live Analysis</button>
            <button onClick={() => setTab('history')} className={tab === 'history' ? 'active' : 'btn'}>History</button>
          </div>
        </header>

        <div className="card">
          {tab === 'upload' ? <UploadTab /> : <HistoryTab />}
        </div>
      </div>
    </div>
  )
}
