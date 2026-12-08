import { useState, useEffect } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask } from './api';
import './index.css';

function App() {
  // State for tasks array
  const [tasks, setTasks] = useState([]);
  
  // State for form inputs
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // States for general UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch tasks when component loads initially
  useEffect(() => {
    loadTasks();
  }, []);

  // load tasks from backend API
  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await fetchTasks();
      
      // Setting tasks to the state
      // (Depends on if the backend wraps in {data: []} or just returns array)
      if (Array.isArray(data)) {
        setTasks(data);
      } else if (data.data) {
        setTasks(data.data);
      }
      
      setError(null); // clear old errors
    } catch (err) {
      console.error(err);
      setError("Failed to fetch tasks from the server");
    } finally {
      setLoading(false);
    }
  };

  // handle adding a new task
  const handleAdd = async (e) => {
    e.preventDefault(); // prevent page reload
    
    // basic validation
    if (!title) {
      alert("Title is required!");
      return;
    }

    try {
      // calling api.js
      await createTask({ title, description });
      
      // clear the form after adding
      setTitle('');
      setDescription('');
      
      // fetch the updated list directly from server instead of complex optimistic updates
      loadTasks();
    } catch (err) {
      console.error(err);
      alert("Error adding the task");
    }
  };

  // handle deleting a task
  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      loadTasks(); // fetch updated list
    } catch (err) {
      console.error(err);
      alert("Error deleting the task");
    }
  };

  // handle toggling completed status
  const handleToggle = async (task) => {
    try {
      await updateTask(task._id, { completed: !task.completed });
      loadTasks(); // fetch updated list
    } catch (err) {
      console.error(err);
      alert("Error updating the task status");
    }
  };

  return (
    <div className="container">
      <h1>My To-Do List</h1>
      
      {error && <div className="error">{error}</div>}
      
      {/* Form to add new tasks */}
      <form onSubmit={handleAdd} className="task-form">
        <input 
          type="text" 
          placeholder="Task title..." 
          value={title}
          onChange={(e) => setTitle(e.target.value)} 
        />
        <input 
          type="text" 
          placeholder="Task description (optional)..." 
          value={description}
          onChange={(e) => setDescription(e.target.value)} 
        />
        <button type="submit">Add Task</button>
      </form>

      {/* Show loading text while fetching */}
      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <ul className="task-list">
          {(!tasks || tasks.length === 0) ? <p>No tasks yet! Add one above.</p> : null}
          
          {tasks && tasks.map(task => (
            <li key={task._id} className={task.completed ? "task-item completed" : "task-item"}>
              <div className="task-info">
                <h3>{task.title}</h3>
                <p>{task.description}</p>
                <small>Status: {task.completed ? "Done" : "Pending"}</small>
              </div>
              
              <div className="task-actions">
                <button onClick={() => handleToggle(task)}>
                  {task.completed ? "Mark Pending" : "Mark Done"}
                </button>
                <button onClick={() => handleDelete(task._id)} className="delete-btn">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
