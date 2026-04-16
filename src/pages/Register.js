import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    Container, Box, TextField, Button, Typography, Alert, Paper, 
    InputAdornment, IconButton, Stepper, Step, StepLabel,
    Grid
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

function Register() {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        password2: '',
        first_name: '',
        last_name: '',
        patronymic: '',
        phone: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        // Очищаем ошибку для этого поля
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const validateStep1 = () => {
        const newErrors = {};
        if (!formData.first_name.trim()) newErrors.first_name = 'Введите имя';
        if (!formData.last_name.trim()) newErrors.last_name = 'Введите фамилию';
        if (!formData.username.trim()) newErrors.username = 'Введите логин';
        if (formData.username.length < 3) newErrors.username = 'Логин должен содержать минимум 3 символа';
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Введите корректный email';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors = {};
        
        if (!formData.password) {
            newErrors.password = 'Введите пароль';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Пароль должен содержать минимум 8 символов';
        } else if (!/[A-Z]/.test(formData.password)) {
            newErrors.password = 'Пароль должен содержать хотя бы одну заглавную букву';
        } else if (!/[a-z]/.test(formData.password)) {
            newErrors.password = 'Пароль должен содержать хотя бы одну строчную букву';
        } else if (!/[0-9]/.test(formData.password)) {
            newErrors.password = 'Пароль должен содержать хотя бы одну цифру';
        }
        
        if (formData.password !== formData.password2) {
            newErrors.password2 = 'Пароли не совпадают';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        const isValid = activeStep === 0 ? validateStep1() : validateStep2();
        if (isValid) {
            setActiveStep((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const submitData = {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            password2: formData.password2,
            first_name: formData.first_name,
            last_name: formData.last_name,
            patronymic: formData.patronymic,
            phone: formData.phone,
        };
        
        const result = await register(submitData);
        if (result.success) {
            navigate('/');
        } else {
            setServerError(result.error || 'Ошибка регистрации');
        }
    };

    const steps = ['Личная информация', 'Создание пароля', 'Завершение'];

    return (
        <Container maxWidth="sm">
            <Box sx={{ mt: 4, mb: 4 }}>
                <Paper elevation={3} sx={{ p: 4 }}>
                    <Typography variant="h4" align="center" gutterBottom>
                        📝 Регистрация
                    </Typography>
                    <Typography variant="body2" align="center" color="textSecondary" sx={{ mb: 3 }}>
                        Заполните форму для создания аккаунта
                    </Typography>
                    
                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                    
                    {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}
                    
                    <form onSubmit={handleSubmit}>
                        {activeStep === 0 && (
                            <Box>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label="Имя *"
                                            name="first_name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            error={!!errors.first_name}
                                            helperText={errors.first_name}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label="Фамилия *"
                                            name="last_name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            error={!!errors.last_name}
                                            helperText={errors.last_name}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Отчество"
                                            name="patronymic"
                                            value={formData.patronymic}
                                            onChange={handleChange}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Логин *"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            error={!!errors.username}
                                            helperText={errors.username || 'От 3 символов'}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Email"
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            error={!!errors.email}
                                            helperText={errors.email}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Контактный телефон"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+7 (XXX) XXX-XX-XX"
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                        
                        {activeStep === 1 && (
                            <Box>
                                <TextField
                                    fullWidth
                                    label="Пароль *"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={handleChange}
                                    error={!!errors.password}
                                    helperText={errors.password || 'Минимум 8 символов, заглавная буква и цифра'}
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)}>
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{ mb: 2 }}
                                />
                                
                                <TextField
                                    fullWidth
                                    label="Подтвердите пароль *"
                                    name="password2"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password2}
                                    onChange={handleChange}
                                    error={!!errors.password2}
                                    helperText={errors.password2}
                                    required
                                />
                                
                                <Alert severity="info" sx={{ mt: 2 }}>
                                    <Typography variant="body2">
                                        <strong>Требования к паролю:</strong>
                                        <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                                            <li>Минимум 8 символов</li>
                                            <li>Хотя бы одна заглавная буква (A-Z)</li>
                                            <li>Хотя бы одна строчная буква (a-z)</li>
                                            <li>Хотя бы одна цифра (0-9)</li>
                                        </ul>
                                    </Typography>
                                </Alert>
                            </Box>
                        )}
                        
                        {activeStep === 2 && (
                            <Box>
                                <Alert severity="success" sx={{ mb: 2 }}>
                                    <strong>Проверьте введённые данные:</strong>
                                </Alert>
                                <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                                    <Typography><strong>Имя:</strong> {formData.first_name}</Typography>
                                    <Typography><strong>Фамилия:</strong> {formData.last_name}</Typography>
                                    {formData.patronymic && <Typography><strong>Отчество:</strong> {formData.patronymic}</Typography>}
                                    <Typography><strong>Логин:</strong> {formData.username}</Typography>
                                    <Typography><strong>Email:</strong> {formData.email || '—'}</Typography>
                                    <Typography><strong>Телефон:</strong> {formData.phone || '—'}</Typography>
                                </Paper>
                            </Box>
                        )}
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                            {activeStep > 0 && (
                                <Button onClick={handleBack}>
                                    Назад
                                </Button>
                            )}
                            {activeStep < 2 ? (
                                <Button 
                                    variant="contained" 
                                    onClick={handleNext}
                                    sx={{ ml: 'auto' }}
                                >
                                    Далее
                                </Button>
                            ) : (
                                <Button 
                                    type="submit" 
                                    variant="contained" 
                                    color="primary"
                                    sx={{ ml: 'auto' }}
                                >
                                    Зарегистрироваться
                                </Button>
                            )}
                        </Box>
                    </form>
                    
                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                        <Button variant="text" onClick={() => navigate('/login')}>
                            Уже есть аккаунт? Войти
                        </Button>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
}

export default Register;