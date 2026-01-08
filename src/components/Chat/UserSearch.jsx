import { useState, useEffect } from 'react';
import api from '../../utils/api';

const UserSearch = ({ onFriendAdded }) => {
    // State to store the list of potential friends fetched from the backend
    const [users, setUsers] = useState([]);

    // State for local filtering (search bar)
    const [searchTerm, setSearchTerm] = useState('');

    // State to handle loading status
    const [loading, setLoading] = useState(true);

    // State to track which user we are currently sending a request to (to show individual loading indicators)
    const [sendingTo, setSendingTo] = useState(null);

    // 1. Fetch Users on Component Mount
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                // We use our configured 'api' instance.
                // It automatically attaches the 'Authorization: Bearer <token>' header.
                const response = await api.get('/friends/users');
                setUsers(response.data);
            } catch (err) {
                console.error("Failed to fetch users", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    // 2. Handle Sending Friend Request
    const handleSendRequest = async (user) => {
        setSendingTo(user.id); // Validates which button shows "Sending..."
        try {
            // We post to the endpoint. Adjust payload { userId: user.id } or { email: user.email } based on backend requirement.
            // Using 'email' for now as per previous assumption, but 'userId' is often safer.
            await api.post('/friends/request', { receiverId: user.id });

            alert(`Friend request sent to ${user.email}!`);

            // Optional: Remove user from list or show "Sent" status
            // onFriendAdded(); // Refresh parent lists if needed
        } catch (err) {
            console.error("Failed to send request", err);
            // Check for 'error' key (backend specific) or 'message' key
            const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Failed to send request';

            if (err.response?.status === 400 && errorMsg === "Request already sent") {
                alert("You have already sent a request to this user.");
            } else {
                alert(errorMsg);
            }
        } finally {
            setSendingTo(null);
        }
    };

    // Filter users based on search term
    const filteredUsers = users.filter(user =>
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="user-search-container">
            <h4>Find Friends</h4>

            {/* Search Bar */}
            <input
                type="text"
                className="search-input"
                placeholder="Search people..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', marginBottom: '10px', padding: '8px' }}
            />

            {/* User List */}
            {loading ? (
                <div>Loading users...</div>
            ) : (
                <div className="users-list" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {filteredUsers.length === 0 ? (
                        <p>No users found.</p>
                    ) : (
                        filteredUsers.map(user => (
                            <div key={user.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '10px',
                                borderBottom: '1px solid #eee'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    {/* Profile Pic or Placeholder */}
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        backgroundColor: '#ccc',
                                        overflow: 'hidden'
                                    }}>
                                        {user.profile_pic ? (
                                            <img
                                                src={`https://localhost:4000/${user.profile_pic.replace(/\\/g, '/')}`}
                                                alt="profile"
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.backgroundColor = '#ccc'; }}
                                            />
                                        ) : (
                                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '10px' }}>
                                                {user.email[0].toUpperCase()}
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ fontSize: '0.9rem' }}>
                                        {user.email}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleSendRequest(user)}
                                    disabled={sendingTo === user.id}
                                    style={{
                                        padding: '5px 10px',
                                        fontSize: '0.8rem',
                                        backgroundColor: '#007bff',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        opacity: sendingTo === user.id ? 0.7 : 1
                                    }}
                                >
                                    {sendingTo === user.id ? '...' : 'Add'}
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default UserSearch;
