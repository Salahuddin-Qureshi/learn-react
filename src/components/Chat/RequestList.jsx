const RequestList = ({ requests, onAccept, onReject }) => {
    if (!requests || requests.length === 0) {
        return <div style={{ padding: '10px' }}>No pending requests.</div>;
    }

    return (
        <div className="requests-list">
            {requests.map(req => {
                const sender = req.sender || {};
                return (
                    <div key={req.id} className="chat-list-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div className="request-info" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {/* Profile Pic */}
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: '#ccc',
                                overflow: 'hidden',
                                flexShrink: 0
                            }}>
                                {sender.profile_pic ? (
                                    <img
                                        src={`https://localhost:4000/${sender.profile_pic.replace(/\\/g, '/')}`}
                                        alt="sender"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.style.backgroundColor = '#ccc'; }}
                                    />
                                ) : (
                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '10px' }}>
                                        {sender.email ? sender.email[0].toUpperCase() : '?'}
                                    </span>
                                )}
                            </div>

                            <div>
                                <small style={{ color: '#666' }}>Request from:</small><br />
                                <strong>{sender.email || 'Unknown'}</strong>
                            </div>
                        </div>
                        <div className="request-actions" style={{ display: 'flex', gap: '5px' }}>
                            <button
                                onClick={(e) => { e.stopPropagation(); onAccept(req.id); }}
                                style={{ background: '#28a745', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', padding: '5px 8px' }}
                                title="Accept"
                            >
                                ✓
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); onReject(req.id); }}
                                style={{ background: '#dc3545', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', padding: '5px 8px' }}
                                title="Reject"
                            >
                                ✗
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default RequestList;
