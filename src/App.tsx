import { useEffect, useState } from "react";
import { Todo } from "./types";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:5000";

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/todos`);
      if (!response.ok) {
        throw new Error(`Failed to load todos: ${response.status}`);
      }
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError("Unable to load todos from the Flask backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const addTodo = async (payload: Omit<Todo, "id" | "completed" | "created_at" | "updated_at">) => {
    setError(null);

    const response = await fetch(`${API_BASE}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, completed: false }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Create todo failed: ${errText}`);
    }

    const data = await response.json();
    setTodos((current) => [...current, data]);
  };

  const updateTodo = async (id: number, updates: Partial<Todo>) => {
    setError(null);

    const response = await fetch(`${API_BASE}/todos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Update todo failed: ${errText}`);
    }

    const data = await response.json();
    setTodos((current) => current.map((todo) => (todo.id === id ? data : todo)));
  };

  const deleteTodo = async (id: number) => {
    setError(null);

    const response = await fetch(`${API_BASE}/todos/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Delete todo failed: ${errText}`);
    }

    setTodos((current) => current.filter((todo) => todo.id !== id));
  };

  return (
    <div className="app-shell">
      <header>
        <h1>TODO App Client</h1>
        <p>React + TypeScript frontend for the Flask TODO API.</p>
      </header>

      <main>
        <TodoForm onCreate={addTodo} />
        {error && <div className="error">{error}</div>}
        {loading ? <div>Loading...</div> : <TodoList todos={todos} onUpdate={updateTodo} onDelete={deleteTodo} />}
      </main>
    </div>
  );
}

export default App;
