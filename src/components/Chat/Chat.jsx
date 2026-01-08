import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './Chat.css';
import FriendList from './FriendList';
import RequestList from './RequestList';
import ChatWindow from './ChatWindow';
import UserSearch from './UserSearch';

const Chat = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [activeTab, setActiveTab] = useState('friends'); // 'friends' or 'requests'
    const [activeChat, setActiveChat] = useState(null); // The friend user object

    const handleLogout = async () => {
        await logout();
        navigate('/'); // Redirect to login page
    };

    useEffect(() => {
        fetchFriends();
        fetchRequests();
    }, []);

    const fetchFriends = async () => {
        try {
            const res = await api.get('/friends');
            setFriends(res.data);
        } catch (err) {
            console.error("Failed to fetch friends", err);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await api.get('/friends/requests');
            setRequests(res.data);
        } catch (err) {
            console.error("Failed to fetch requests", err);
        }
    };

    const handleAcceptRequest = async (requestId) => {
        try {
            await api.put('/friends/respond', { requestId, status: 'ACCEPTED' });
            fetchRequests();
            fetchFriends();
        } catch (err) {
            console.error("Failed to accept request", err);
        }
    };

    const handleRejectRequest = async (requestId) => {
        try {
            await api.put('/friends/respond', { requestId, status: 'REJECTED' });
            fetchRequests();
        } catch (err) {
            console.error("Failed to reject request", err);
        }
    };

    return (
        <div className="chat-container">
            <div className="chat-sidebar">
                <div className="chat-sidebar-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <h3 style={{ margin: 0 }}>Chat & Friends</h3>
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '5px 10px',
                                fontSize: '0.8rem',
                                color: 'white',
                                backgroundColor: '#dc3545',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            Logout
                        </button>
                    </div>
                    <UserSearch onFriendAdded={fetchRequests} />
                </div>
                <div className="chat-tabs">
                    <button
                        className={`chat-tab ${activeTab === 'friends' ? 'active' : ''}`}
                        onClick={() => setActiveTab('friends')}
                    >
                        Friends
                    </button>
                    <button
                        className={`chat-tab ${activeTab === 'requests' ? 'active' : ''}`}
                        onClick={() => setActiveTab('requests')}
                    >
                        Requests ({requests.length})
                    </button>
                </div>
                <div className="chat-list">
                    {activeTab === 'friends' ? (
                        <FriendList
                            friends={friends}
                            onSelectFriend={setActiveChat}
                            activeChatId={activeChat?.id}
                        />
                    ) : (
                        <RequestList
                            requests={requests}
                            onAccept={handleAcceptRequest}
                            onReject={handleRejectRequest}
                        />
                    )}
                </div>
            </div>
            <div className="chat-main">
                {activeChat ? (
                    <ChatWindow friend={activeChat} />
                ) : (
                    <div className="no-chat-selected">
                        <p>Select a friend to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;
