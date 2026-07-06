import { useRef } from 'react'
import AboutSection from './components/AboutSection'
import ChatWindow, { type ChatWindowHandle } from './components/ChatWindow'

function App() {
  const chatRef = useRef<ChatWindowHandle>(null)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <h1 className="text-2xl font-bold text-slate-800">RAG Doc Chat</h1>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col bg-white shadow-sm">
        <AboutSection onExampleClick={(question) => chatRef.current?.askQuestion(question)} />
        <ChatWindow ref={chatRef} />
      </main>
    </div>
  )
}

export default App
