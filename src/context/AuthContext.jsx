import { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Check if user is already logged in when app starts
        const accessToken = localStorage.getItem('accessToken');
        const storedUser = localStorage.getItem('user');

        if (accessToken) {
            if (storedUser) {
                // Restore user details (including ID) from storage
                setUser({ accessToken, ...JSON.parse(storedUser) });
            } else {
                // Fallback if no user details stored (shouldn't happen with new login logic)
                setUser({ accessToken });
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });

            // 2. Extract access token from Backend Response
            const { accessToken, user } = response.data; // Now confirmed to exist

            // 3. Save Access Token AND User Details to Local Storage
            localStorage.setItem('accessToken', accessToken);
            if (user) {
                localStorage.setItem('user', JSON.stringify(user));
            }

            // 4. Update Global State
            setUser({ accessToken, ...user });

            return { success: true };
        } catch (error) {
            console.error("Login failed:", error.response?.data?.error);
            return { success: false, message: error.response?.data?.error || "Login failed" };
        }
    };

    const signup = async (email, password, profile_pic) => {
        try {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('password', password);
            formData.append('profile_pic', profile_pic);
            const response = await api.post('/auth/register', formData);

            // Assuming signup also returns similar structure, if not, update as needed
            const { accessToken, user } = response.data;

            localStorage.setItem('accessToken', accessToken);
            if (user) {
                localStorage.setItem('user', JSON.stringify(user));
            }

            setUser({ accessToken, ...user });
            return { success: true };
        } catch (error) {
            console.error("Signup failed:", error.response?.data?.error);
            return { success: false, message: error.response?.data?.error || "Signup failed" };
        }
    };

    // 3. Logout (Secure)
    const logout = async () => {
        try {
            // Tell backend to delete the cookie
            await api.post('/auth/logout');
        } catch (e) {
            console.error(e);
        } finally {
            // Clear memory & storage
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

// Custom hook helper
export const useAuth = () => useContext(AuthContext);