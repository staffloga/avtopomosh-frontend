import React, { useState, useEffect, useRef } from 'react';
import { Box, TextField, Button, List, ListItem, Paper, Typography, CircularProgress } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { messages } from '../services/api';

function Chat({ requestId, userId, userName, onNewMessage }) {
    const [chatMessages, setChatMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    const loadMessages = async () => {
        try {
            const data = await messages.getByRequest(requestId);
            setChatMessages(data);
        } catch (error) {
            console.error('Ошибка загрузки сообщений', error);
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim()) return;
        setSending(true);
        try {
            await messages.send({
                request: requestId,
                message: newMessage
            });
            setNewMessage('');
            await loadMessages(); // Обновляем только после отправки
            if (onNewMessage) onNewMessage();
        } catch (error) {
            alert('Ошибка отправки');
        } finally {
            setSending(false);
        }
    };

    useEffect(() => {
        loadMessages();
        // НЕТ автоматического обновления
    }, [requestId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Paper sx={{ height: 400, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flex: 1, overflow: 'auto', p: 2, bgcolor: '#f5f5f5' }}>
                {chatMessages.length === 0 && (
                    <Typography color="textSecondary" align="center">
                        Нет сообщений. Напишите что-нибудь...
                    </Typography>
                )}
                <List>
                    {chatMessages.map((msg, idx) => (
                        <ListItem 
                            key={idx} 
                            sx={{ 
                                justifyContent: msg.sender_name === userName ? 'flex-end' : 'flex-start',
                                p: 0.5
                            }}
                        >
                            <Paper sx={{ 
                                p: 1, 
                                maxWidth: '70%', 
                                bgcolor: msg.sender_name === userName ? '#1976d2' : '#fff',
                                color: msg.sender_name === userName ? '#fff' : '#000',
                                borderRadius: 2
                            }}>
                                <Typography variant="caption" display="block">
                                    {msg.sender_name}
                                </Typography>
                                <Typography variant="body2">
                                    {msg.message}
                                </Typography>
                                <Typography variant="caption" display="block" sx={{ opacity: 0.7 }}>
                                    {new Date(msg.created_at).toLocaleTimeString()}
                                </Typography>
                            </Paper>
                        </ListItem>
                    ))}
                    <div ref={messagesEndRef} />
                </List>
            </Box>
            <Box sx={{ p: 2, display: 'flex', gap: 1, bgcolor: 'white', borderTop: '1px solid #e0e0e0' }}>
                <TextField
                    fullWidth
                    size="small"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Введите сообщение..."
                    disabled={sending}
                />
                <Button 
                    variant="contained" 
                    onClick={sendMessage}
                    disabled={sending || !newMessage.trim()}
                >
                    <SendIcon />
                </Button>
            </Box>
        </Paper>
    );
}

export default Chat;