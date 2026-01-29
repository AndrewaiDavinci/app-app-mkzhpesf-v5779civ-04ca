import { useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, Check, Circle } from 'lucide-react';
import { cn } from './lib/utils';

function App() {
  // Lazy initialization으로 localStorage에서 데이터 로드
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem('todos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'completed'

  // localStorage에 저장 (todos 변경 시마다)
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  // 할 일 추가 (함수형 setState로 안정적인 업데이트)
  const addTodo = useCallback((e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setTodos(prev => [...prev, {
      id: Date.now(),
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString()
    }]);
    setInput('');
  }, [input]);

  // 할 일 완료 토글
  const toggleTodo = useCallback((id) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  }, []);

  // 할 일 삭제
  const deleteTodo = useCallback((id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  // 필터링된 할 일 목록
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  // 통계 계산
  const stats = {
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* 헤더 */}
        <header className="text-center mb-8 animate-in fade-in slide-in-from-top duration-500">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent mb-2">
            할 일 관리
          </h1>
          <p className="text-gray-600">오늘 해야 할 일을 체계적으로 관리하세요</p>
        </header>

        {/* 입력 폼 */}
        <form 
          onSubmit={addTodo}
          className="mb-6 animate-in fade-in slide-in-from-top duration-500 delay-100"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="새로운 할 일을 입력하세요..."
              className="flex-1 px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2 font-medium shadow-lg shadow-blue-200"
            >
              <Plus className="w-5 h-5" />
              추가
            </button>
          </div>
        </form>

        {/* 필터 버튼 */}
        <div className="flex gap-2 mb-6 animate-in fade-in slide-in-from-top duration-500 delay-200">
          {[
            { key: 'all', label: '전체', count: stats.total, color: 'from-blue-500 to-cyan-500' },
            { key: 'active', label: '진행중', count: stats.active, color: 'from-purple-500 to-pink-500' },
            { key: 'completed', label: '완료', count: stats.completed, color: 'from-green-500 to-emerald-500' }
          ].map(({ key, label, count, color }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                "flex-1 px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95",
                filter === key
                  ? `bg-gradient-to-r ${color} text-white shadow-lg`
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              )}
            >
              {label} <span className="text-sm opacity-75">({count})</span>
            </button>
          ))}
        </div>

        {/* 할 일 목록 */}
        <div className="space-y-2">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12 animate-in fade-in zoom-in duration-500">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-400 text-lg">
                {filter === 'active' && '진행중인 할 일이 없습니다'}
                {filter === 'completed' && '완료된 할 일이 없습니다'}
                {filter === 'all' && '할 일을 추가해보세요'}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo, index) => (
              <div
                key={todo.id}
                className="group bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all animate-in fade-in slide-in-from-bottom duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-3">
                  {/* 체크박스 */}
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={cn(
                      "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all transform hover:scale-110",
                      todo.completed
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 border-green-500"
                        : "border-gray-300 hover:border-blue-500"
                    )}
                  >
                    {todo.completed ? (
                      <Check className="w-4 h-4 text-white" />
                    ) : (
                      <Circle className="w-3 h-3 text-gray-300" />
                    )}
                  </button>

                  {/* 텍스트 */}
                  <span
                    className={cn(
                      "flex-1 transition-all",
                      todo.completed
                        ? "line-through text-gray-400"
                        : "text-gray-700"
                    )}
                  >
                    {todo.text}
                  </span>

                  {/* 삭제 버튼 */}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all transform hover:scale-110 active:scale-95"
                    aria-label="삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 푸터 통계 */}
        {todos.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500 animate-in fade-in duration-500 delay-300">
            총 {stats.total}개 중 {stats.completed}개 완료
          </div>
        )}
      </div>
    </div>
  );
}

export default App;