import { useState } from 'react';
import { Search } from 'lucide-react';

interface SearchPageProps {
  onSearch: (query: string, initialAnswer: string) => void;
}

export default function SearchPage({ onSearch }: SearchPageProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/analyze?question=${encodeURIComponent(query)}`);

      if (response.ok) {
        const data = await response.json();
        const [redisId, answer] = data;
        // Store redis_id in localStorage
        localStorage.setItem('redis_id', redisId);
        onSearch(query, answer);
      } else {
        alert('분석 요청에 실패했습니다.');
      }
    } catch (error) {
      alert(`오류: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="pt-12 pb-8">
        <h1 className="text-4xl font-bold text-center text-slate-800">
          SearchHub
        </h1>
      </header>

      <main className="flex items-start justify-center px-4 pt-12">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-2xl">
            <div className="p-6">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                placeholder="공식 문서에 대해 무엇이든 물어보세요..."
                className="w-full h-28 text-lg resize-none outline-none text-slate-800 placeholder-slate-400"
              />
            </div>

            <div className="flex items-center justify-end px-6 py-4 bg-slate-50 border-t border-slate-200">
              <button
                onClick={handleSearch}
                disabled={!query.trim() || isLoading}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Search size={18} />
                <span className="font-medium">{isLoading ? '검색 중...' : '검색'}</span>
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-sm text-slate-500">
            <p>궁금한 점을 질문하면 관련 공식 문서를 기반으로 답변해 드립니다.</p>
          </div>
        </div>
      </main>
    </div>
  );
}