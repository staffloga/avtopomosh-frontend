import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        const username = localStorage.getItem('username');
        if (token && username) {
            setUser({ username, isAdmin: username === 'admin' });
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const response = await auth.login(username, password);
            localStorage.setItem('access_token', response.access);
            localStorage.setItem('username', username);
            setUser({ username, isAdmin: username === 'admin' });
            return { success: true };
        } catch (error) {
            return { success: false, error: 'Неверный логин или пароль' };
        }
    };

    const register = async (userData) => {
        try {
            await auth.register(userData);
            return await login(userData.username, userData.password);
        } catch (error) {
            return { success: false, error: 'Ошибка регистрации' };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('username');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};