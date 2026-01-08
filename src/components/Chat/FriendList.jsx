const FriendList = ({ friends, onSelectFriend, activeChatId }) => {
    if (!friends || friends.length === 0) {
        return <div style={{ padding: '10px', color: '#666' }}>No friends yet. Add some from the search!</div>;
    }

    return (
        <div className="friend-list-container">
            {friends.map(friend => (
                <div
                    key={friend.id}
                    className={`chat-list-item ${activeChatId === friend.id ? 'active' : ''}`}
                    onClick={() => onSelectFriend(friend)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px',
                        borderBottom: '1px solid #f0f0f0',
                        cursor: 'pointer',
                        backgroundColor: activeChatId === friend.id ? '#e3f2fd' : 'transparent'
                    }}
                >
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#ccc',
                        overflow: 'hidden',
                        flexShrink: 0
                    }}>
                        {friend.profile_pic ? (
                            <img
                                src={`https://localhost:4000/${friend.profile_pic.replace(/\\/g, '/')}`}
                                alt="profile"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.backgroundColor = '#ccc'; }}
                            />
                        ) : (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '14px', color: '#555' }}>
                                {friend.email ? friend.email[0].toUpperCase() : '?'}
                            </span>
                        )}
                    </div>

                    <div className="friend-info">
                        <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>
                            {friend.email}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default FriendList;
