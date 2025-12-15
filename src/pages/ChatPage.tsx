import { useState, useRef, useEffect } from 'react';
import { Send, Search } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatPageProps {
  chatHistory: ChatMessage[];
  setChatHistory: (history: ChatMessage[]) => void;
  onBackToSearch: () => void;
}

export default function ChatPage({
  chatHistory,
  setChatHistory,
  onBackToSearch
}: ChatPageProps) {
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSendMessage = async () => {
    const redisId = localStorage.getItem('redis_id');
    if (!inputMessage.trim() || !redisId) return;

    const userMessage = { role: 'user' as const, content: inputMessage };
    
    // Use functional update to add user message and ensure it's based on the latest state
    setChatHistory(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/question?redis_id=${encodeURIComponent(redisId)}&question=${encodeURIComponent(userMessage.content)}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
          },
        }
      );
      
      if (response.ok) {
        // Read the response as plain text, not JSON
        const assistantMessageText = await response.json();
        // Use functional update to add the assistant's message
        setChatHistory(prev => [...prev, { role: 'assistant', content: assistantMessageText }]);
      } else {
        setChatHistory(prev => [...prev, { role: 'assistant', content: 'Error: API 요청에 실패했습니다.' }]);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      setChatHistory(prev => [...prev, { role: 'assistant', content: `Error: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 overflow-y-auto">
        <div className="space-y-4">
          {chatHistory.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl px-4 py-3 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-slate-200 text-slate-800 rounded-bl-none'
                }`}
              >
                <p className="text-base leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-200 text-slate-800 px-4 py-3 rounded-lg rounded-bl-none">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToSearch}
              className="p-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              aria-label="New Search"
            >
              <Search size={18} />
            </button>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="메시지를 입력하세요..."
              disabled={isLoading}
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}