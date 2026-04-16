import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { requests } from '../services/api';
import Chat from '../components/Chat';
import {
    AppBar, Toolbar, Typography, Button, Box, Container, Grid, Card,
    CardContent, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, IconButton, Tabs, Tab, CircularProgress, Alert,
    Avatar, Stack, Divider, useMediaQuery, useTheme
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';

function AdminPanel() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    
    const [requestsList, setRequestsList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [openResponseDialog, setOpenResponseDialog] = useState(false);
    const [openChatDialog, setOpenChatDialog] = useState(false);
    const [openProfileDialog, setOpenProfileDialog] = useState(false);
    const [selectedUserProfile, setSelectedUserProfile] = useState(null);
    const [adminResponse, setAdminResponse] = useState('');
    const [driverName, setDriverName] = useState('');
    const [driverPhone, setDriverPhone] = useState('');
    const [estimatedPrice, setEstimatedPrice] = useState('');
    const [estimatedTime, setEstimatedTime] = useState('');
    const [tabValue, setTabValue] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.username !== 'admin') {
            navigate('/login');
        }
        loadRequests();
        // НЕТ автоматического обновления - только по кнопке
    }, []);

    const loadRequests = async () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        try {
            const data = await requests.getAll();
            setRequestsList(data);
        } catch (error) {
            console.error('Ошибка загрузки заявок:', error);
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    const loadUserProfile = async (username) => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('http://localhost:8000/api/users/', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const users = response.data;
            const foundUser = users.find(u => u.username === username);
            setSelectedUserProfile(foundUser);
            setOpenProfileDialog(true);
        } catch (error) {
            console.error('Ошибка загрузки профиля:', error);
            alert('Не удалось загрузить профиль пользователя');
        }
    };

    const handleSendResponse = async () => {
        if (!adminResponse) {
            alert('Введите ответ');
            return;
        }
        try {
            await requests.adminResponse(selectedRequest.id, {
                admin_response: adminResponse,
                driver_name: driverName,
                driver_phone: driverPhone,
                estimated_price: estimatedPrice,
                estimated_time: estimatedTime,
            });
            alert('Ответ отправлен!');
            setOpenResponseDialog(false);
            setAdminResponse('');
            setDriverName('');
            setDriverPhone('');
            setEstimatedPrice('');
            setEstimatedTime('');
            await loadRequests(); // Обновляем только после действия
        } catch (error) {
            console.error('Ошибка отправки:', error);
            alert('Ошибка отправки ответа');
        }
    };

    const updateStatus = async (requestId, status) => {
        try {
            await requests.updateStatus(requestId, status);
            await loadRequests(); // Обновляем только после действия
            alert('Статус обновлён');
        } catch (error) {
            console.error('Ошибка обновления:', error);
            alert('Ошибка обновления статуса');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'new': 'warning',
            'accepted': 'info',
            'in_progress': 'primary',
            'completed': 'success',
            'cancelled': 'error'
        };
        return colors[status] || 'default';
    };

    const getStatusText = (status) => {
        const texts = {
            'new': '🆕 Новая',
            'accepted': '✅ Принята',
            'in_progress': '🚗 В пути',
            'completed': '🏁 Завершена',
            'cancelled': '❌ Отменена'
        };
        return texts[status] || status;
    };

    const getTypeText = (type) => {
        const types = {
            'evacuation': 'Эвакуация',
            'tire': 'Прокол колеса',
            'fuel': 'Закончилось топливо',
            'battery': 'Села батарея',
            'engine': 'Проблемы с двигателем',
            'other': 'Другое'
        };
        return types[type] || type;
    };

    const filteredRequests = requestsList.filter(req => {
        if (tabValue === 0) return req.status === 'new';
        if (tabValue === 1) return req.status === 'accepted' || req.status === 'in_progress';
        if (tabValue === 2) return req.status === 'completed';
        return true;
    });

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <AppBar position="static" color="primary">
                <Toolbar>
                    <Typography variant="h6" sx={{ flexGrow: 1, fontSize: isMobile ? '0.9rem' : '1.25rem' }}>
                        👨‍💼 Панель администратора
                    </Typography>
                    <Button color="inherit" onClick={() => navigate('/reviews')} size={isMobile ? 'small' : 'medium'}>
                        Отзывы
                    </Button>
                    <Button color="inherit" onClick={() => navigate('/about')} size={isMobile ? 'small' : 'medium'}>
                        О нас
                    </Button>
                    <IconButton color="inherit" onClick={loadRequests} disabled={isRefreshing}>
                        <RefreshIcon />
                    </IconButton>
                    <Button color="inherit" onClick={logout} size={isMobile ? 'small' : 'medium'}>
                        Выйти
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 3, flex: 1, overflow: 'auto', pb: 3 }}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }} variant={isMobile ? "scrollable" : "standard"} scrollButtons="auto">
                    <Tab label={`🆕 Новые (${requestsList.filter(r => r.status === 'new').length})`} />
                    <Tab label={`🚗 Активные (${requestsList.filter(r => r.status === 'accepted' || r.status === 'in_progress').length})`} />
                    <Tab label={`🏁 Завершённые (${requestsList.filter(r => r.status === 'completed').length})`} />
                </Tabs>

                {filteredRequests.length === 0 ? (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        Нет заявок в этой категории
                    </Alert>
                ) : (
                    <Grid container spacing={2}>
                        {filteredRequests.map((req) => (
                            <Grid item xs={12} md={6} key={req.id}>
                                <Card sx={{ borderLeft: 4, borderColor: getStatusColor(req.status), mb: 2 }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                                            <Typography variant="h6">
                                                Заявка #{req.id}
                                            </Typography>
                                            <Chip 
                                                label={getStatusText(req.status)} 
                                                color={getStatusColor(req.status)}
                                                size="small"
                                            />
                                        </Box>
                                        
                                        <Typography variant="body2" color="textSecondary">
                                            📅 {new Date(req.created_at).toLocaleString()}
                                        </Typography>
                                        
                                        {/* Клиент с ФИО и возможностью просмотра профиля */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, mb: 1 }}>
                                            <Avatar sx={{ width: 28, height: 28, bgcolor: '#1976d2' }}>
                                                <PersonIcon sx={{ fontSize: 16 }} />
                                            </Avatar>
                                            <Button 
                                                variant="text" 
                                                size="small"
                                                sx={{ textTransform: 'none', p: 0 }}
                                                onClick={() => loadUserProfile(req.user_name)}
                                            >
                                                <Typography variant="body2" color="primary">
                                                    👤 {req.user_full_name || req.user_name}
                                                </Typography>
                                            </Button>
                                        </Box>
                                        
                                        <Typography variant="body2">
                                            <strong>📞 Телефон:</strong> {req.user_phone || req.contact_phone}
                                        </Typography>
                                        
                                        <Typography variant="body2">
                                            <strong>🚗 Тип:</strong> {getTypeText(req.request_type)}
                                        </Typography>
                                        
                                        <Typography variant="body2">
                                            <strong>📍 Место:</strong> {req.address?.substring(0, 60)}...
                                        </Typography>
                                        
                                        <Typography variant="body2">
                                            <strong>💰 Оплата:</strong> {req.payment_method === 'cash' ? 'Наличные' : 'Карта'}
                                        </Typography>
                                        
                                        {req.description && (
                                            <Typography variant="body2" sx={{ mt: 1, p: 1, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                                                <strong>Описание:</strong> {req.description}
                                            </Typography>
                                        )}
                                        
                                        <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                                            <Button 
                                                variant="outlined" 
                                                color="secondary"
                                                size="small"
                                                onClick={() => {
                                                    setSelectedRequest(req);
                                                    setOpenChatDialog(true);
                                                }}
                                            >
                                                💬 Чат
                                            </Button>
                                            
                                            {req.status === 'new' && (
                                                <Button 
                                                    variant="contained" 
                                                    color="primary"
                                                    size="small"
                                                    onClick={() => {
                                                        setSelectedRequest(req);
                                                        setOpenResponseDialog(true);
                                                    }}
                                                >
                                                    📝 Ответить
                                                </Button>
                                            )}
                                            
                                            {req.status === 'accepted' && (
                                                <Button 
                                                    variant="contained" 
                                                    color="info"
                                                    size="small"
                                                    onClick={() => updateStatus(req.id, 'in_progress')}
                                                >
                                                    🚗 Выехал
                                                </Button>
                                            )}
                                            
                                            {req.status === 'in_progress' && (
                                                <Button 
                                                    variant="contained" 
                                                    color="success"
                                                    size="small"
                                                    onClick={() => updateStatus(req.id, 'completed')}
                                                >
                                                    ✅ Завершить
                                                </Button>
                                            )}
                                            
                                            {(req.status === 'new' || req.status === 'accepted' || req.status === 'in_progress') && (
                                                <Button 
                                                    variant="outlined" 
                                                    color="error"
                                                    size="small"
                                                    onClick={() => updateStatus(req.id, 'cancelled')}
                                                >
                                                    ❌ Отменить
                                                </Button>
                                            )}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>

            {/* Диалог ответа на заявку */}
            <Dialog open={openResponseDialog} onClose={() => setOpenResponseDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    📝 Ответ на заявку #{selectedRequest?.id}
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8 }} onClick={() => setOpenResponseDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Сообщение клиенту *"
                        multiline
                        rows={3}
                        value={adminResponse}
                        onChange={(e) => setAdminResponse(e.target.value)}
                        sx={{ mt: 2 }}
                        placeholder="Пример: К вам выехал водитель Иван, примерное время прибытия 30 минут"
                    />
                    <TextField
                        fullWidth
                        label="Имя водителя"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        sx={{ mt: 2 }}
                        placeholder="Иван"
                    />
                    <TextField
                        fullWidth
                        label="Телефон водителя"
                        value={driverPhone}
                        onChange={(e) => setDriverPhone(e.target.value)}
                        sx={{ mt: 2 }}
                        placeholder="+7 (912) 123-45-67"
                    />
                    <TextField
                        fullWidth
                        label="Примерная стоимость"
                        value={estimatedPrice}
                        onChange={(e) => setEstimatedPrice(e.target.value)}
                        sx={{ mt: 2 }}
                        placeholder="2000-3000 ₽"
                    />
                    <TextField
                        fullWidth
                        label="Время прибытия"
                        value={estimatedTime}
                        onChange={(e) => setEstimatedTime(e.target.value)}
                        sx={{ mt: 2 }}
                        placeholder="30-40 минут"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenResponseDialog(false)}>Отмена</Button>
                    <Button onClick={handleSendResponse} variant="contained" color="primary">
                        Отправить ответ
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Диалог чата */}
            <Dialog open={openChatDialog} onClose={() => setOpenChatDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    💬 Чат с клиентом - Заявка #{selectedRequest?.id}
                    <Chip 
                        label={getStatusText(selectedRequest?.status)} 
                        size="small" 
                        sx={{ ml: 2 }} 
                    />
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8 }} onClick={() => setOpenChatDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {selectedRequest && (
                        <Chat 
                            requestId={selectedRequest.id} 
                            userId={user?.id} 
                            userName={user?.username} 
                            onNewMessage={loadRequests} 
                        />
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenChatDialog(false)}>Закрыть</Button>
                </DialogActions>
            </Dialog>

            {/* Диалог профиля пользователя */}
            <Dialog open={openProfileDialog} onClose={() => setOpenProfileDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    👤 Профиль пользователя
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8 }} onClick={() => setOpenProfileDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {selectedUserProfile && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                <Avatar sx={{ width: 100, height: 100, bgcolor: '#1976d2' }}>
                                    <PersonIcon sx={{ fontSize: 60 }} />
                                </Avatar>
                            </Box>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography variant="subtitle1" color="primary" gutterBottom>Личная информация</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Typography><strong>Имя:</strong> {selectedUserProfile.profile?.first_name || '—'}</Typography>
                                    <Typography><strong>Фамилия:</strong> {selectedUserProfile.profile?.last_name || '—'}</Typography>
                                    <Typography><strong>Отчество:</strong> {selectedUserProfile.profile?.patronymic || '—'}</Typography>
                                    <Typography><strong>Логин:</strong> {selectedUserProfile.username}</Typography>
                                    <Typography><strong>Email:</strong> {selectedUserProfile.email || '—'}</Typography>
                                    <Typography><strong>Телефон:</strong> {selectedUserProfile.profile?.phone || '—'}</Typography>
                                    <Typography><strong>Дата регистрации:</strong> {new Date(selectedUserProfile.date_joined).toLocaleDateString()}</Typography>
                                </CardContent>
                            </Card>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenProfileDialog(false)}>Закрыть</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default AdminPanel;