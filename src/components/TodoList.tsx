import { Todo } from "../types";

interface TodoListProps {
  todos: Todo[];
  onUpdate: (id: number, updates: Partial<Todo>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

function TodoList({ todos, onUpdate, onDelete }: TodoListProps) {
  return (
    <div className="todo-list">
      {todos.length === 0 ? (
        <div>No todos yet.</div>
      ) : (
        todos.map((todo) => (
          <div key={todo.id} className={`todo-card ${todo.completed ? "completed" : ""}`}>
            <div className="todo-content">
              <h2>{todo.title}</h2>
              {todo.description && <p>{todo.description}</p>}
              <div className="todo-meta">
                <span>{new Date(todo.created_at).toLocaleString()}</span>
                <span>{todo.completed ? "Completed" : "Pending"}</span>
              </div>
            </div>
            <div className="todo-actions">
              <button onClick={() => onUpdate(todo.id, { completed: !todo.completed })}>
                {todo.completed ? "Mark Incomplete" : "Mark Complete"}
              </button>
              <button className="danger" onClick={() => onDelete(todo.id)}>
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default TodoList;
