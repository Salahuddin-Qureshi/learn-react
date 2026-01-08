import { useState, useEffect, useRef } from 'react';
import socket from '../../socket';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const ChatWindow = ({ friend }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Initial Fetch (REST) + Socket Setup
    useEffect(() => {
        if (!friend || !user) return;

        // 1. Fetch initial history via REST
        const fetchHistory = async () => {
            try {
                const res = await api.get(`/messages/${friend.id}`);
                setMessages(res.data);
            } catch (err) {
                console.error("Failed to fetch history", err);
            }
        };
        fetchHistory();

        // 2. Socket Connection
        socket.connect();

        // Join my own room to receive messages
        // Backend expects 'join_room' with MY user ID
        // Note: Make sure user.id is available (updated AuthContext to try and save it)
        if (user.id) {
            socket.emit("join_room", user.id);
        }

        // 3. Listen for incoming messages
        const handleReceiveMessage = (newMessage) => {
            console.log("Socket received:", newMessage);
            // Verify if this message belongs to CURRENT chat
            // (Either from friend, OR sent by me from another tab)
            if (newMessage.senderId === friend.id || newMessage.receiverId === friend.id) {
                setMessages((prev) => [...prev, newMessage]);
            }
        };

        const handleMessageSent = (sentMessage) => {
            // Confirmation of my own message
            if (sentMessage.receiverId === friend.id) {
                setMessages((prev) => [...prev, sentMessage]);
            }
        };

        socket.on("receive_message", handleReceiveMessage);
        socket.on("message_sent", handleMessageSent);

        // Cleanup
        return () => {
            socket.off("receive_message", handleReceiveMessage);
            socket.off("message_sent", handleMessageSent);
            // We don't disconnect entirely to allow background notifications if needed in future
            // but per specific request guidance:
            socket.disconnect();
        };

    }, [friend, user]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);


    const handleSend = async () => {
        if (!input.trim()) return;

        // Emit to Socket instead of REST API 
        // Note: Using receiverId as per recent API discussions
        socket.emit("send_message", {
            senderId: user.id, // Ensure user.id is defined properly
            receiverId: friend.id,
            content: input
        });

        setInput('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <>
            <div className="chat-header">
                Chat with {friend.email}
            </div>
            <div className="chat-messages">
                {messages.map((msg, index) => {
                    const isReceived = msg.senderId === friend.id;
                    return (
                        <div key={index} className={`message ${isReceived ? 'received' : 'sent'}`}>
                            {msg.content}
                            <div style={{ fontSize: '0.7rem', marginTop: '5px', opacity: 0.7 }}>
                                {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
            <div className="chat-input-area">
                <input
                    className="chat-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                />
                <button className="chat-send-btn" onClick={handleSend}>Send</button>
            </div>
        </>
    );
};

export default ChatWindow;
