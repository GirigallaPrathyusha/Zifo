import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:8080/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all"); // all, completed
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const fetchTodos = useCallback(async () => {
    try {
      let url = API_URL;
      if (filter === "completed") {
        url += "?completed=true";
      }
      const response = await axios.get(url);
      setTodos(response.data);
    } catch (error) {
      console.error("Error fetching todos:", error);
    }
  }, [filter]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async () => {
    if (!title.trim()) return;

    try {
      await axios.post(API_URL, {
        title,
        description,
      });

      setTitle("");
      setDescription("");
      fetchTodos();
    } catch (error) {
      console.error("Error adding todo:", error);
    }
  };

  const toggleComplete = async (todo) => {
    try {
      await axios.put(`${API_URL}/${todo.id}`, {
        ...todo,
        completed: !todo.completed,
      });
      fetchTodos();
    } catch (error) {
      console.error("Error toggling todo:", error);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTodos();
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditDescription(todo.description || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
  };

  const saveEdit = async (todo) => {
    if (!editTitle.trim()) return;

    try {
      await axios.put(`${API_URL}/${todo.id}`, {
        ...todo,
        title: editTitle,
        description: editDescription,
      });
      setEditingId(null);
      setEditTitle("");
      setEditDescription("");
      fetchTodos();
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  return (
    <div className="app-container">
      <div className="todo-app">
        <h1>Todo List</h1>

        {/* Add Todo Section */}
        <div className="add-todo-section">
          <input
            type="text"
            className="input-field"
            placeholder="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <input
            type="text"
            className="input-field"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="btn btn-add" onClick={addTodo}>
            Add Todo
          </button>
        </div>

        {/* Filter Section */}
        <div className="filter-section">
          <button
            className={`btn-filter ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`btn-filter ${filter === "completed" ? "active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>

        {/* Todo List */}
        <div className="todo-list">
          {todos.length === 0 ? (
            <p className="no-todos">No todos found. Add one above!</p>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`todo-item ${todo.completed ? "completed" : ""}`}
              >
                {editingId === todo.id ? (
                  // Edit Mode
                  <div className="edit-mode">
                    <input
                      type="text"
                      className="input-field"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-field"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                    <div className="edit-actions">
                      <button
                        className="btn btn-save"
                        onClick={() => saveEdit(todo)}
                      >
                        Save
                      </button>
                      <button className="btn btn-cancel" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <div className="todo-content">
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleComplete(todo)}
                      />
                      <div className="todo-text">
                        <h3
                          className={todo.completed ? "line-through" : ""}
                        >
                          {todo.title}
                        </h3>
                        {todo.description && (
                          <p className="description">{todo.description}</p>
                        )}
                        <span className="created-at">
                          {new Date(todo.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="todo-actions">
                      <button
                        className="btn btn-edit"
                        onClick={() => startEdit(todo)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => deleteTodo(todo.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        {/* Stats */}
        <div className="stats">
          <span>
            {todos.filter((t) => t.completed).length} completed
          </span>
        </div>
      </div>
    </div>
  );
}

export default App;