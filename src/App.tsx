import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('zen-todos')
    return saved ? JSON.parse(saved) : []
  })
  const [inputValue, setInputValue] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  useEffect(() => {
    localStorage.setItem('zen-todos', JSON.stringify(todos))
  }, [todos])

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now()
    }
    setTodos(prev => [newTodo, ...prev])
    setInputValue('')
  }

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }

  const clearCompleted = () => {
    setTodos(prev => prev.filter(todo => !todo.completed))
  }

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  const activeTodosCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="min-h-screen bg-[#f8f5f0] relative overflow-hidden flex flex-col">
      {/* Subtle texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Decorative ink wash circles */}
      <div className="fixed top-[-10%] right-[-5%] w-[400px] h-[400px] md:w-[600px] md:h-[600px] rounded-full bg-gradient-to-br from-[#2d3047]/5 to-transparent blur-3xl pointer-events-none" />
      <div className="fixed bottom-[-15%] left-[-10%] w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full bg-gradient-to-tr from-[#8b7355]/8 to-transparent blur-3xl pointer-events-none" />

      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 md:px-8 py-8 md:py-16">
        {/* Header */}
        <motion.header
          className="mb-12 md:mb-20"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-baseline gap-3 md:gap-4 mb-2">
            <h1 className="font-serif text-4xl md:text-6xl text-[#2d3047] tracking-tight">
              Tasks
            </h1>
            <span className="text-[#8b7355] font-light text-lg md:text-xl opacity-60">
              /
            </span>
            <span className="font-light text-base md:text-lg text-[#8b7355]/70 tracking-wide">
              {activeTodosCount === 0 ? 'all done' : `${activeTodosCount} remaining`}
            </span>
          </div>
          <div className="h-[1px] w-16 md:w-24 bg-gradient-to-r from-[#2d3047]/40 to-transparent" />
        </motion.header>

        {/* Input form */}
        <motion.form
          onSubmit={addTodo}
          className="mb-8 md:mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <div className="relative group">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full bg-transparent border-0 border-b-2 border-[#2d3047]/10
                         focus:border-[#2d3047]/30 outline-none py-4 md:py-5 px-0
                         text-lg md:text-xl text-[#2d3047] placeholder:text-[#8b7355]/40
                         font-light tracking-wide transition-all duration-500"
            />
            <motion.button
              type="submit"
              className="absolute right-0 top-1/2 -translate-y-1/2 px-4 md:px-6 py-2 md:py-3
                         text-sm tracking-widest uppercase text-[#8b7355]
                         hover:text-[#2d3047] transition-colors duration-300
                         opacity-0 group-focus-within:opacity-100"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
            >
              Add
            </motion.button>
          </div>
        </motion.form>

        {/* Filter tabs */}
        <motion.div
          className="flex gap-4 md:gap-6 mb-6 md:mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs md:text-sm tracking-widest uppercase transition-all duration-300 py-2
                         ${filter === f
                           ? 'text-[#2d3047] border-b border-[#2d3047]'
                           : 'text-[#8b7355]/50 hover:text-[#8b7355]'
                         }`}
            >
              {f}
            </button>
          ))}
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              className="text-xs md:text-sm tracking-widest uppercase text-[#c9a07a]/60
                         hover:text-[#c9a07a] transition-colors duration-300 ml-auto py-2"
            >
              Clear done
            </button>
          )}
        </motion.div>

        {/* Todo list */}
        <div className="space-y-1">
          <AnimatePresence mode="popLayout">
            {filteredTodos.map((todo, index) => (
              <motion.div
                key={todo.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, filter: 'blur(4px)' }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.03,
                  ease: [0.22, 1, 0.36, 1]
                }}
                className="group"
              >
                <div
                  className={`flex items-start gap-4 md:gap-5 py-4 md:py-5 px-2 md:px-3 -mx-2 md:-mx-3 rounded-lg
                             hover:bg-[#2d3047]/[0.02] transition-all duration-500
                             ${todo.completed ? 'opacity-40' : ''}`}
                >
                  {/* Custom checkbox */}
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="relative flex-shrink-0 w-6 h-6 md:w-7 md:h-7 mt-0.5 rounded-full
                               border border-[#2d3047]/20 hover:border-[#2d3047]/40
                               transition-all duration-300 group/check"
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        scale: todo.completed ? 1 : 0,
                        opacity: todo.completed ? 1 : 0
                      }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-1 md:inset-1.5 rounded-full bg-[#2d3047]"
                    />
                  </button>

                  {/* Task text */}
                  <span
                    className={`flex-1 text-base md:text-lg leading-relaxed transition-all duration-500
                               ${todo.completed
                                 ? 'text-[#8b7355]/50 line-through decoration-[#8b7355]/30'
                                 : 'text-[#2d3047]'
                               }`}
                  >
                    {todo.text}
                  </span>

                  {/* Delete button */}
                  <motion.button
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#c9a07a]/40
                               hover:text-[#c9a07a] transition-all duration-300
                               p-2 -m-2 flex-shrink-0"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="md:w-5 md:h-5">
                      <path
                        d="M4 4L12 12M12 4L4 12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {filteredTodos.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center py-16 md:py-24"
          >
            <div className="inline-block mb-6 md:mb-8">
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                className="text-[#8b7355]/20 md:w-16 md:h-16"
              >
                <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M16 24L22 30L32 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="text-[#8b7355]/50 text-base md:text-lg font-light tracking-wide">
              {filter === 'all' && 'Your mind is clear'}
              {filter === 'active' && 'Nothing left to do'}
              {filter === 'completed' && 'No completed tasks yet'}
            </p>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 pb-6 md:pb-8 pt-4">
        <p className="text-center text-xs text-[#8b7355]/40 tracking-wide">
          Requested by @web-user · Built by @clonkbot
        </p>
      </footer>
    </div>
  )
}

export default App
