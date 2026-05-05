import { useEffect, useState } from "react";
import { SignIn, useAuth, useUser, useClerk, UserButton } from "@clerk/react";
import { Todo } from "./types";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import "./App.css";

const API_BASE = (import.meta as any).env?.VITE_API_BASE ?? "http://127.0.0.1:5000";

function App() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = async () => {
    const token = await getToken();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchTodos = async () => {
    if (!isSignedIn) return;
    
    setLoading(true);
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE}/todos`, { headers });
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
    if (isLoaded && isSignedIn) {
      fetchTodos();
    }
  }, [isLoaded, isSignedIn]);

  const addTodo = async (payload: Omit<Todo, "id" | "completed" | "created_at" | "updated_at">) => {
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE}/todos`, {
        method: "POST",
        headers,
        body: JSON.stringify({ ...payload, completed: false }),
      });

      if (!response.ok) {
        const errText = await response.text();
        const message = errText || `Create todo failed: ${response.status}`;
        setError(message);
        return;
      }

      const data = await response.json();
      setTodos((current) => [...current, data]);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create todo.";
      setError(message);
    }
  };

  const updateTodo = async (id: number, updates: Partial<Todo>) => {
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE}/todos/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errText = await response.text();
        const message = errText || `Update todo failed: ${response.status}`;
        setError(message);
        return;
      }

      const data = await response.json();
      setTodos((current) => current.map((todo) => (todo.id === id ? data : todo)));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to update todo.";
      setError(message);
    }
  };

  const deleteTodo = async (id: number) => {
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE}/todos/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!response.ok) {
        const errText = await response.text();
        const message = errText || `Delete todo failed: ${response.status}`;
        setError(message);
        return;
      }

      setTodos((current) => current.filter((todo) => todo.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to delete todo.";
      setError(message);
    }
  };

  if (!isLoaded) {
    return <div className="app-shell"><main>Loading...</main></div>;
  }

  if (!isSignedIn) {
    return (
      <div className="app-shell">
        <header>
          <h1>TODO App Client</h1>
          <p>React + TypeScript frontend for the Flask TODO API.</p>
        </header>
        <main>
          <div style={{ maxWidth: 420, margin: "0 auto", padding: "2rem" }}>
            <h2>Sign in to continue</h2>
            <SignIn />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1>TODO App Client</h1>
            <p>React + TypeScript frontend for the Flask TODO API.</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span>Welcome, {user?.firstName || user?.emailAddresses[0]?.emailAddress}!</span>
            <button type="button" onClick={() => signOut()} style={{ padding: "0.5rem 0.9rem", borderRadius: 6, border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}>
              Sign out
            </button>
            <UserButton />
          </div>
        </div>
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
