import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { requests } from '../services/api';
import MapWithProviders from '../components/MapWithProviders';
import Chat from '../components/Chat';
import toast from 'react-hot-toast';
import { showNotification, requestNotificationPermission } from '../services/notifications';
import {
    AppBar, Toolbar, Typography, Button, IconButton, Drawer, Box, List, ListItem,
    ListItemText, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Select, MenuItem, FormControl, InputLabel, Alert, CircularProgress,
    Tabs, Tab, Card, CardContent, Divider, Avatar, Stack, useMediaQuery, useTheme,
    Grid, Paper, Badge, Fade, Grow, InputAdornment
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import CarRepairIcon from '@mui/icons-material/CarRepair';
import axios from 'axios';

function UserPanel() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    
    const [position, setPosition] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [openProfileDialog, setOpenProfileDialog] = useState(false);
    const [openEditProfileDialog, setOpenEditProfileDialog] = useState(false);
    const [openChangePasswordDialog, setOpenChangePasswordDialog] = useState(false);
    const [requestType, setRequestType] = useState('');
    const [description, setDescription] = useState('');
    const [carBrand, setCarBrand] = useState('');
    const [carModel, setCarModel] = useState('');
    const [carPlate, setCarPlate] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [myRequests, setMyRequests] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [userProfile, setUserProfile] = useState(null);
    const [lastRequestCount, setLastRequestCount] = useState(0);
    const [editForm, setEditForm] = useState({
        first_name: '',
        last_name: '',
        patronymic: '',
        phone: '',
        email: ''
    });
    const [passwordForm, setPasswordForm] = useState({
        old_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) navigate('/login');
        loadRequests();
        loadUserProfile();
        requestNotificationPermission();
        
        // Проверка новых ответов каждые 30 секунд
        const interval = setInterval(checkNewResponses, 30000);
        return () => clearInterval(interval);
    }, [user]);

    const loadRequests = async () => {
        try {
            const data = await requests.getAll();
            setMyRequests(data);
            setLastRequestCount(data.length);
        } catch (error) {
            console.error('Ошибка загрузки', error);
        }
    };

    const checkNewResponses = async () => {
        try {
            const data = await requests.getAll();
            const newCount = data.length;
            
            // Проверяем новые заявки/ответы
            if (newCount > lastRequestCount && lastRequestCount !== 0) {
                showNotification('Новый ответ на заявку', 'Администратор ответил на вашу заявку', 'response');
                toast.success('📢 Новый ответ от администратора!', {
                    icon: '🔔',
                    style: {
                        borderRadius: '10px',
                        background: '#333',
                        color: '#fff',
                    },
                });
            }
            setLastRequestCount(newCount);
            
            // Проверяем изменение статусов
            data.forEach(req => {
                const oldReq = myRequests.find(r => r.id === req.id);
                if (oldReq && oldReq.status !== req.status) {
                    let message = '';
                    if (req.status === 'accepted') {
                        message = '✅ Ваша заявка принята в работу!';
                        showNotification('Заявка принята', 'Администратор принял вашу заявку', 'status');
                    } else if (req.status === 'in_progress') {
                        message = '🚗 Исполнитель выехал к вам!';
                        showNotification('Исполнитель в пути', 'Специалист уже едет к вам', 'status');
                    } else if (req.status === 'completed') {
                        message = '🏁 Заявка выполнена! Оставьте отзыв.';
                        showNotification('Заявка завершена', 'Спасибо за обращение к нам!', 'status');
                    }
                    if (message) {
                        toast(message, {
                            icon: '🎉',
                            duration: 5000,
                        });
                    }
                }
            });
            setMyRequests(data);
        } catch (error) {
            console.error('Ошибка проверки', error);
        }
    };

    const loadUserProfile = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('http://localhost:8000/api/users/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const currentUser = response.data.find(u => u.username === user?.username);
            if (currentUser) {
                setUserProfile(currentUser);
                setEditForm({
                    first_name: currentUser.profile?.first_name || '',
                    last_name: currentUser.profile?.last_name || '',
                    patronymic: currentUser.profile?.patronymic || '',
                    phone: currentUser.profile?.phone || '',
                    email: currentUser.email || ''
                });
            }
        } catch (error) {
            console.error('Ошибка загрузки профиля', error);
        }
    };

    const handleUpdateProfile = async () => {
        setEditLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.put(
                'http://localhost:8000/api/users/update_profile/',
                editForm,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Профиль успешно обновлён!');
            setOpenEditProfileDialog(false);
            loadUserProfile();
        } catch (error) {
            toast.error('Ошибка обновления данных');
        } finally {
            setEditLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (passwordForm.new_password !== passwordForm.confirm_password) {
            toast.error('Новые пароли не совпадают');
            return;
        }
        if (passwordForm.new_password.length < 8) {
            toast.error('Пароль должен содержать минимум 8 символов');
            return;
        }
        setPasswordLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.post(
                'http://localhost:8000/api/users/change_password/',
                passwordForm,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Пароль успешно изменён!');
            setOpenChangePasswordDialog(false);
            setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Ошибка смены пароля');
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleCreateRequest = async () => {
        if (!position || !requestType || !contactPhone) {
            setError('Заполните обязательные поля');
            return;
        }
        setLoading(true);
        try {
            await requests.create({
                request_type: requestType,
                description,
                latitude: position.lat,
                longitude: position.lng,
                address: `📍 ${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`,
                car_brand: carBrand,
                car_model: carModel,
                car_plate: carPlate,
                contact_phone: contactPhone,
                payment_method: paymentMethod,
            });
            setOpenDialog(false);
            toast.success('Заявка создана! Ожидайте ответа администратора.');
            loadRequests();
            resetForm();
        } catch (err) {
            setError('Ошибка создания заявки');
            toast.error('Ошибка создания заявки');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setRequestType('');
        setDescription('');
        setCarBrand('');
        setCarModel('');
        setCarPlate('');
        setContactPhone('');
        setError('');
    };

    const getStatusIcon = (status) => {
        const icons = {
            'new': '🆕', 
            'accepted': '✅', 
            'in_progress': '🚗', 
            'completed': '🏁', 
            'cancelled': '❌'
        };
        return icons[status] || '📋';
    };

    const getStatusText = (status) => {
        const texts = {
            'new': 'Новая', 
            'accepted': 'Принята', 
            'in_progress': 'В пути', 
            'completed': 'Завершена', 
            'cancelled': 'Отменена'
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

    const getTypeIcon = (type) => {
        const icons = {
            'evacuation': '🚛',
            'tire': '🔧',
            'fuel': '⛽',
            'battery': '🔋',
            'engine': '⚙️',
            'other': '🛠️'
        };
        return icons[type] || '🚗';
    };

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#f5f7fa' }}>
            <AppBar position="static" sx={{ 
                background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
            }}>
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={() => setDrawerOpen(true)}>
                        <MenuIcon />
                    </IconButton>
                    <CarRepairIcon sx={{ mr: 1 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1, fontSize: isMobile ? '0.9rem' : '1.25rem', fontWeight: 600 }}>
                        Автопомощь Коми
                    </Typography>
                    <Badge badgeContent={myRequests.filter(r => r.status === 'accepted' || r.status === 'in_progress').length} color="error">
                        <NotificationsActiveIcon />
                    </Badge>
                    <Button color="inherit" onClick={() => navigate('/reviews')} sx={{ fontSize: isMobile ? '0.7rem' : '0.875rem', ml: 1 }}>
                        Отзывы
                    </Button>
                    <Button color="inherit" onClick={() => navigate('/about')} sx={{ fontSize: isMobile ? '0.7rem' : '0.875rem' }}>
                        О нас
                    </Button>
                    <Button color="inherit" onClick={() => setOpenDialog(true)} sx={{ fontSize: isMobile ? '0.7rem' : '0.875rem', bgcolor: 'rgba(255,255,255,0.1)' }}>
                        Вызвать
                    </Button>
                    <Button color="inherit" onClick={logout} sx={{ fontSize: isMobile ? '0.7rem' : '0.875rem' }}>
                        Выйти
                    </Button>
                </Toolbar>
            </AppBar>

            <Drawer 
                anchor="left" 
                open={drawerOpen} 
                onClose={() => setDrawerOpen(false)}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: isMobile ? '85%' : 320,
                        boxSizing: 'border-box',
                        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                    },
                }}
            >
                <Box sx={{ p: 2 }}>
                    <Box sx={{ textAlign: 'center', mb: 3, pb: 2, borderBottom: '2px solid #e0e0e0' }}>
                        <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 1, bgcolor: '#1976d2', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                            <PersonIcon sx={{ fontSize: 50 }} />
                        </Avatar>
                        <Typography variant="h6" fontWeight="bold">
                            {userProfile?.profile?.last_name} {userProfile?.profile?.first_name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            @{user?.username}
                        </Typography>
                        <Button 
                            size="small" 
                            variant="outlined" 
                            sx={{ mt: 1, mr: 1, borderRadius: '20px' }}
                            onClick={() => setOpenProfileDialog(true)}
                        >
                            Мой профиль
                        </Button>
                    </Box>

                    <Typography variant="h6" gutterBottom fontWeight="bold">
                        Мои заявки
                    </Typography>
                    <List>
                        {myRequests.length === 0 ? (
                            <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                                У вас пока нет заявок
                            </Typography>
                        ) : (
                            myRequests.map((req, index) => (
                                <Grow in timeout={index * 100}>
                                    <ListItem 
                                        button 
                                        key={req.id} 
                                        onClick={() => { 
                                            setSelectedRequest(req); 
                                            setTabValue(0); 
                                            setDrawerOpen(false);
                                        }}
                                        sx={{ 
                                            flexDirection: 'column', 
                                            alignItems: 'flex-start', 
                                            mb: 1, 
                                            border: '1px solid #e0e0e0', 
                                            borderRadius: 2,
                                            transition: 'all 0.3s ease',
                                            '&:hover': { 
                                                backgroundColor: '#f5f5f5',
                                                transform: 'translateX(5px)'
                                            }
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 0.5 }}>
                                            <Typography variant="subtitle2" fontWeight="bold">
                                                {getStatusIcon(req.status)} Заявка #{req.id}
                                            </Typography>
                                            <Chip 
                                                label={getStatusText(req.status)} 
                                                size="small"
                                                sx={{ 
                                                    backgroundColor: 
                                                        req.status === 'new' ? '#fff3e0' :
                                                        req.status === 'accepted' ? '#e3f2fd' :
                                                        req.status === 'in_progress' ? '#f3e5f5' : '#e8f5e9',
                                                }}
                                            />
                                        </Box>
                                        <Typography variant="caption" color="textSecondary">
                                            {getTypeIcon(req.request_type)} {getTypeText(req.request_type)} • {new Date(req.created_at).toLocaleDateString()}
                                        </Typography>
                                    </ListItem>
                                </Grow>
                            ))
                        )}
                    </List>
                </Box>
            </Drawer>

            {/* Диалог профиля */}
            <Dialog open={openProfileDialog} onClose={() => setOpenProfileDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ background: 'linear-gradient(135deg, #1976d2, #1565c0)', color: 'white' }}>
                    Мой профиль
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8, color: 'white' }} onClick={() => setOpenProfileDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {userProfile && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                <Avatar sx={{ width: 100, height: 100, bgcolor: '#1976d2' }}>
                                    <PersonIcon sx={{ fontSize: 60 }} />
                                </Avatar>
                            </Box>
                            <Card variant="outlined" sx={{ borderRadius: 3 }}>
                                <CardContent>
                                    <Typography variant="subtitle1" color="primary" gutterBottom fontWeight="bold">Личная информация</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Typography><strong>Имя:</strong> {userProfile.profile?.first_name || '—'}</Typography>
                                    <Typography><strong>Фамилия:</strong> {userProfile.profile?.last_name || '—'}</Typography>
                                    <Typography><strong>Отчество:</strong> {userProfile.profile?.patronymic || '—'}</Typography>
                                    <Typography><strong>Логин:</strong> {userProfile.username}</Typography>
                                    <Typography><strong>Email:</strong> {userProfile.email || '—'}</Typography>
                                    <Typography><strong>Телефон:</strong> {userProfile.profile?.phone || '—'}</Typography>
                                    
                                    <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                                        <Button 
                                            variant="contained" 
                                            startIcon={<EditIcon />}
                                            onClick={() => {
                                                setOpenProfileDialog(false);
                                                setOpenEditProfileDialog(true);
                                            }}
                                            fullWidth
                                            sx={{ borderRadius: '25px' }}
                                        >
                                            Редактировать
                                        </Button>
                                        <Button 
                                            variant="outlined" 
                                            startIcon={<LockIcon />}
                                            onClick={() => {
                                                setOpenProfileDialog(false);
                                                setOpenChangePasswordDialog(true);
                                            }}
                                            fullWidth
                                            sx={{ borderRadius: '25px' }}
                                        >
                                            Сменить пароль
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Stack>
                    )}
                </DialogContent>
            </Dialog>

            {/* Диалог редактирования профиля */}
            <Dialog open={openEditProfileDialog} onClose={() => setOpenEditProfileDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ background: 'linear-gradient(135deg, #1976d2, #1565c0)', color: 'white' }}>
                    Редактирование профиля
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8, color: 'white' }} onClick={() => setOpenEditProfileDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Имя"
                                value={editForm.first_name}
                                onChange={(e) => setEditForm({...editForm, first_name: e.target.value})}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Фамилия"
                                value={editForm.last_name}
                                onChange={(e) => setEditForm({...editForm, last_name: e.target.value})}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Отчество"
                                value={editForm.patronymic}
                                onChange={(e) => setEditForm({...editForm, patronymic: e.target.value})}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Телефон"
                                value={editForm.phone}
                                onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                                placeholder="+7 (XXX) XXX-XX-XX"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={editForm.email}
                                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEditProfileDialog(false)}>Отмена</Button>
                    <Button onClick={handleUpdateProfile} variant="contained" disabled={editLoading} sx={{ borderRadius: '25px' }}>
                        {editLoading ? <CircularProgress size={24} /> : 'Сохранить'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Диалог смены пароля */}
            <Dialog open={openChangePasswordDialog} onClose={() => setOpenChangePasswordDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ background: 'linear-gradient(135deg, #1976d2, #1565c0)', color: 'white' }}>
                    Смена пароля
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8, color: 'white' }} onClick={() => setOpenChangePasswordDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            fullWidth
                            type="password"
                            label="Текущий пароль"
                            value={passwordForm.old_password}
                            onChange={(e) => setPasswordForm({...passwordForm, old_password: e.target.value})}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                        <TextField
                            fullWidth
                            type={showPassword ? 'text' : 'password'}
                            label="Новый пароль"
                            value={passwordForm.new_password}
                            onChange={(e) => setPasswordForm({...passwordForm, new_password: e.target.value})}
                            helperText="Минимум 8 символов"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            fullWidth
                            type={showPassword ? 'text' : 'password'}
                            label="Подтвердите новый пароль"
                            value={passwordForm.confirm_password}
                            onChange={(e) => setPasswordForm({...passwordForm, confirm_password: e.target.value})}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenChangePasswordDialog(false)}>Отмена</Button>
                    <Button onClick={handleChangePassword} variant="contained" disabled={passwordLoading} sx={{ borderRadius: '25px' }}>
                        {passwordLoading ? <CircularProgress size={24} /> : 'Сменить пароль'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Карта */}
            <Box sx={{ flexGrow: 1, position: 'relative', p: isMobile ? 1 : 2 }}>
                <Paper elevation={3} sx={{ height: '100%', borderRadius: '20px', overflow: 'hidden' }}>
                    <MapWithProviders onLocationSelect={setPosition} position={position} />
                </Paper>
            </Box>

            {/* Диалог создания заявки */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ background: 'linear-gradient(135deg, #1976d2, #1565c0)', color: 'white' }}>
                    🚨 Вызов помощи
                    <IconButton sx={{ position: 'absolute', right: 8, top: 8, color: 'white' }} onClick={() => setOpenDialog(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
                    
                    <FormControl fullWidth sx={{ mt: 2 }}>
                        <InputLabel>Тип помощи *</InputLabel>
                        <Select value={requestType} onChange={(e) => setRequestType(e.target.value)}>
                            <MenuItem value="evacuation">🚛 Эвакуация</MenuItem>
                            <MenuItem value="tire">🔧 Прокол колеса</MenuItem>
                            <MenuItem value="fuel">⛽ Закончилось топливо</MenuItem>
                            <MenuItem value="battery">🔋 Села батарея</MenuItem>
                            <MenuItem value="engine">⚙️ Проблемы с двигателем</MenuItem>
                            <MenuItem value="other">🛠️ Другое</MenuItem>
                        </Select>
                    </FormControl>
                    
                    <TextField 
                        fullWidth 
                        label="Описание проблемы" 
                        multiline 
                        rows={2} 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    
                    <TextField 
                        fullWidth 
                        label="Марка автомобиля" 
                        value={carBrand} 
                        onChange={(e) => setCarBrand(e.target.value)} 
                        sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    
                    <TextField 
                        fullWidth 
                        label="Модель автомобиля" 
                        value={carModel} 
                        onChange={(e) => setCarModel(e.target.value)} 
                        sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    
                    <TextField 
                        fullWidth 
                        label="Государственный номер" 
                        value={carPlate} 
                        onChange={(e) => setCarPlate(e.target.value)} 
                        sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    
                    <TextField 
                        fullWidth 
                        label="Контактный телефон *" 
                        required 
                        value={contactPhone} 
                        onChange={(e) => setContactPhone(e.target.value)} 
                        sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    
                    <FormControl fullWidth sx={{ mt: 2 }}>
                        <InputLabel>Способ оплаты</InputLabel>
                        <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                            <MenuItem value="cash">💰 Наличные на месте</MenuItem>
                            <MenuItem value="card">💳 Банковская карта на месте</MenuItem>
                        </Select>
                    </FormControl>
                    
                    {position && (
                        <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                            📍 Выбрано место: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
                    <Button onClick={handleCreateRequest} variant="contained" disabled={loading} sx={{ borderRadius: '25px' }}>
                        {loading ? <CircularProgress size={24} /> : 'Создать заявку'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Диалог просмотра заявки */}
            <Dialog open={!!selectedRequest} onClose={() => setSelectedRequest(null)} maxWidth="md" fullWidth>
                {selectedRequest && (
                    <>
                        <DialogTitle sx={{ background: 'linear-gradient(135deg, #1976d2, #1565c0)', color: 'white' }}>
                            Заявка #{selectedRequest.id} 
                            <Chip label={getStatusText(selectedRequest.status)} sx={{ ml: 2, backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                            <IconButton sx={{ position: 'absolute', right: 8, top: 8, color: 'white' }} onClick={() => setSelectedRequest(null)}>
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent>
                            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
                                <Tab label="Информация" />
                                <Tab label="Чат" />
                            </Tabs>
                            
                            {tabValue === 0 && (
                                <Box>
                                    <Typography variant="body1" gutterBottom>
                                        <strong>👤 Клиент:</strong> {selectedRequest.user_full_name || selectedRequest.user_name}
                                    </Typography>
                                    <Typography variant="body1" gutterBottom>
                                        <strong>📞 Телефон клиента:</strong> {selectedRequest.user_phone || selectedRequest.contact_phone}
                                    </Typography>
                                    <Typography variant="body1" gutterBottom>
                                        <strong>📋 Тип помощи:</strong> {getTypeIcon(selectedRequest.request_type)} {getTypeText(selectedRequest.request_type)}
                                    </Typography>
                                    <Typography variant="body1" gutterBottom>
                                        <strong>📝 Описание:</strong> {selectedRequest.description || '—'}
                                    </Typography>
                                    <Typography variant="body1" gutterBottom>
                                        <strong>📍 Местоположение:</strong> {selectedRequest.address}
                                    </Typography>
                                    <Typography variant="body1" gutterBottom>
                                        <strong>💰 Способ оплаты:</strong> {selectedRequest.payment_method === 'cash' ? 'Наличные на месте' : 'Банковская карта на месте'}
                                    </Typography>
                                    
                                    {selectedRequest.car_brand && (
                                        <Typography variant="body1" gutterBottom>
                                            <strong>🚗 Автомобиль:</strong> {selectedRequest.car_brand} {selectedRequest.car_model} ({selectedRequest.car_plate})
                                        </Typography>
                                    )}
                                    
                                    <Divider sx={{ my: 2 }} />
                                    
                                    {selectedRequest.admin_response ? (
                                        <Card sx={{ bgcolor: '#e3f2fd', borderRadius: 3 }}>
                                            <CardContent>
                                                <Typography variant="subtitle1" color="primary" gutterBottom fontWeight="bold">
                                                    📢 Ответ администратора:
                                                </Typography>
                                                <Typography variant="body1" paragraph>
                                                    {selectedRequest.admin_response}
                                                </Typography>
                                                
                                                {selectedRequest.driver_name && (
                                                    <Typography variant="body2">
                                                        <strong>👨‍✈️ Водитель:</strong> {selectedRequest.driver_name}
                                                    </Typography>
                                                )}
                                                
                                                {selectedRequest.driver_phone && (
                                                    <Typography variant="body2">
                                                        <strong>📞 Телефон водителя:</strong> {selectedRequest.driver_phone}
                                                    </Typography>
                                                )}
                                                
                                                {selectedRequest.estimated_price && (
                                                    <Typography variant="body2" color="success.main">
                                                        <strong>💰 Примерная стоимость:</strong> {selectedRequest.estimated_price} ₽
                                                    </Typography>
                                                )}
                                                
                                                {selectedRequest.estimated_time && (
                                                    <Typography variant="body2" color="primary">
                                                        <strong>⏱ Примерное время прибытия:</strong> {selectedRequest.estimated_time}
                                                    </Typography>
                                                )}
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <Alert severity="info" sx={{ borderRadius: 2 }}>
                                            ⏳ Ожидайте ответа администратора. Обычно мы отвечаем в течение 5 минут.
                                        </Alert>
                                    )}
                                </Box>
                            )}
                            
                            {tabValue === 1 && (
                                <Chat 
                                    requestId={selectedRequest.id} 
                                    userId={user?.id} 
                                    userName={user?.username} 
                                    onNewMessage={loadRequests} 
                                />
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setSelectedRequest(null)}>Закрыть</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
}

export default UserPanel;