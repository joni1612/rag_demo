import AboutSection from './components/AboutSection'
import ChatWindow from './components/ChatWindow'

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <h1 className="text-2xl font-bold text-slate-800">RAG Doc Chat</h1>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col bg-white shadow-sm">
        <AboutSection />
        <ChatWindow />
      </main>
    </div>
  )
}

export default App
