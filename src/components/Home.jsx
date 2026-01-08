import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

function Home() {
    const { logout } = useAuth();
    const [todos, setTodos] = useState([]);
    // Pagination State
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(2); // Default limit as per your example
    const [totalPages, setTotalPages] = useState(1); // To disable "Next" button if no more data

    useEffect(() => {
        const fetchTodos = async () => {
            try {
                // api instance automatically adds: Authorization: Bearer <token>
                const response = await api.get('/todos', {
                    params: {
                        page: page,
                        limit: limit
                    }
                });
                // Based on your response structure: { todos: [...] }
                if (response.data && response.data.todos) {
                    setTodos(response.data.todos);

                    const total = response.data.totalTodos || 0;
                    setTotalPages(Math.ceil(total / limit));
                }
            } catch (error) {
                console.error("Failed to fetch todos", error);
                // Optional: Force logout if 401 (already handled by interceptor though)
            }
        };

        fetchTodos();
    }, [page, limit]);

    return (
        <div>
            <h1>Home</h1>
            <nav style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                <Link to="/chat">Go to Chat</Link>
                <button onClick={logout}>Logout</button>
            </nav>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <h2>Todos</h2>
                {/* Limit Selector */}
                <div style={{ marginBottom: "10px" }}>
                    <label>Items per page: </label>
                    <select value={limit} onChange={(e) => {
                        setLimit(Number(e.target.value));
                        setPage(1); // Reset to page 1 when limit changes
                    }}>
                        <option value={2}>2</option>
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                    </select>
                </div>
                <ul>
                    {todos.map((todo) => (
                        <li key={todo.id}>
                            {todo.task} {todo.completed ? "(Done)" : ""}
                        </li>
                    ))}
                </ul>
                {/* Pagination Controls */}
                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    <button
                        onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                        disabled={page === 1}
                    >
                        Previous
                    </button>
                    <span> {page} / {totalPages} </span>
                    <button
                        onClick={() => setPage((prev) => prev + 1)}
                        disabled={page >= totalPages}
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Home;