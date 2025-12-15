import { useState } from 'react';
import SearchPage from './pages/SearchPage';
import ChatPage from './pages/ChatPage';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function App() {
  const [currentPage, setCurrentPage] = useState<'search' | 'chat'>('search');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  const handleSearch = (query: string, initialAnswer: string) => {
    setChatHistory([
      { role: 'user', content: query },
      { role: 'assistant', content: initialAnswer }
    ]);
    setCurrentPage('chat');
  };

  const handleBackToSearch = () => {
    setCurrentPage('search');
    // Clear chat history for the new search
    setChatHistory([]);
    // Clear redis_id from localStorage for a completely fresh session
    localStorage.removeItem('redis_id');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {currentPage === 'search' ? (
        <SearchPage onSearch={handleSearch} />
      ) : (
        <ChatPage
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
          onBackToSearch={handleBackToSearch}
        />
      )}
    </div>
  );
}

export default App;