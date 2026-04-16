import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Container, Box, Typography, Grid, Card, CardContent, Rating,
    Avatar, Divider, TextField, Button, Alert, CircularProgress,
    AppBar, Toolbar, IconButton
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import axios from 'axios';

function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        loadReviews();
    }, []);

    const loadReviews = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/reviews/');
            setReviews(response.data);
        } catch (error) {
            console.error('Ошибка загрузки отзывов', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitReview = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (!newReview.comment.trim()) {
            setError('Напишите текст отзыва');
            return;
        }

        setSubmitting(true);
        setError('');
        try {
            const token = localStorage.getItem('access_token');
            await axios.post(
                'http://localhost:8000/api/reviews/',
                {
                    rating: newReview.rating,
                    comment: newReview.comment
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccess('Спасибо за отзыв!');
            setNewReview({ rating: 5, comment: '' });
            loadReviews();
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            setError('Ошибка при отправке отзыва');
        } finally {
            setSubmitting(false);
        }
    };

    const getInitials = (name) => {
        if (!name) return '?';
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name[0].toUpperCase();
    };

    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={() => navigate(-1)}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        ⭐ Отзывы клиентов
                    </Typography>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ py: 4 }}>
                {/* Форма добавления отзыва */}
                {user && (
                    <Card sx={{ mb: 4, p: 3, bgcolor: '#f5f5f5' }}>
                        <Typography variant="h5" gutterBottom>
                            📝 Оставить отзыв
                        </Typography>
                        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Rating
                                value={newReview.rating}
                                onChange={(e, v) => setNewReview({ ...newReview, rating: v || 5 })}
                                size="large"
                            />
                            <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                                {newReview.rating} звезд
                            </Typography>
                        </Box>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Ваш отзыв"
                            placeholder="Поделитесь впечатлениями о работе нашего сервиса..."
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            sx={{ mb: 2 }}
                        />
                        <Button
                            variant="contained"
                            onClick={handleSubmitReview}
                            disabled={submitting}
                        >
                            {submitting ? <CircularProgress size={24} /> : 'Оставить отзыв'}
                        </Button>
                    </Card>
                )}

                {/* Список отзывов */}
                <Typography variant="h4" gutterBottom align="center">
                    Что говорят наши клиенты
                </Typography>
                <Typography variant="body1" align="center" color="textSecondary" sx={{ mb: 4 }}>
                    {reviews.length} отзывов
                </Typography>

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                        <CircularProgress />
                    </Box>
                ) : reviews.length === 0 ? (
                    <Alert severity="info">
                        Пока нет отзывов. Будьте первым, кто оставит отзыв!
                    </Alert>
                ) : (
                    <Grid container spacing={3}>
                        {reviews.map((review, index) => (
                            <Grid item xs={12} md={6} key={index}>
                                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                            <Avatar sx={{ bgcolor: '#1976d2', mr: 2 }}>
                                                {getInitials(review.user_full_name || review.user_name)}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle1">
                                                    {review.user_full_name || review.user_name}
                                                </Typography>
                                                <Rating value={review.rating} readOnly size="small" />
                                            </Box>
                                        </Box>
                                        <Typography variant="body1" sx={{ mt: 1 }}>
                                            "{review.comment}"
                                        </Typography>
                                        <Typography variant="caption" color="textSecondary" sx={{ mt: 2, display: 'block' }}>
                                            {new Date(review.created_at).toLocaleDateString('ru-RU')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>
        </>
    );
}

export default Reviews;