import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { Toaster } from 'react-hot-toast';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <App />
        <Toaster 
            position="top-right"
            toastOptions={{
                duration: 4000,
                style: {
                    background: '#363636',
                    color: '#fff',
                    fontFamily: 'Inter, sans-serif',
                },
                success: {
                    duration: 3000,
                    iconTheme: {
                        primary: '#4caf50',
                        secondary: '#fff',
                    },
                },
                error: {
                    duration: 4000,
                    iconTheme: {
                        primary: '#f44336',
                        secondary: '#fff',
                    },
                },
            }}
        />
    </React.StrictMode>
);