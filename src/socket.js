import { io } from 'socket.io-client';

// 1. Connect to Backend
const socket = io('https://localhost:4000', {
    autoConnect: false, // Wait until we explicitly call .connect()
    withCredentials: true // Important for cookies if backend relies on them
});

export default socket;
