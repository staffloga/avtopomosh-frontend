import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Grid, Card, CardContent, Paper, Button, AppBar, Toolbar, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '../context/AuthContext';

function About() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleBack = () => {
        if (user) {
            if (user.isAdmin) {
                navigate('/admin');
            } else {
                navigate('/user');
            }
        } else {
            navigate('/login');
        }
    };

    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={handleBack}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        🚗 Автопомощь Коми
                    </Typography>
                </Toolbar>
            </AppBar>
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Typography variant="h3" align="center" gutterBottom color="primary">
                    Автопомощь Коми
                </Typography>
                <Typography variant="h5" align="center" gutterBottom sx={{ mb: 4 }}>
                    Надёжная помощь на дорогах Республики Коми с 2026 года
                </Typography>

                <Grid container spacing={4}>
                    <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 3, height: '100%' }}>
                            <Typography variant="h5" gutterBottom>📖 О нас</Typography>
                            <Typography paragraph>
                                Компания «Автопомощь Коми» основана в 2026 году с целью обеспечения 
                                быстрой и качественной технической помощи водителям на трассах М-8, 
                                Вятка и в удалённых районах Республики Коми.
                            </Typography>
                            <Typography paragraph>
                                Мы понимаем, как важно быстро получить помощь, когда автомобиль 
                                сломался в дороге. Наша команда профессиональных механиков и 
                                водителей-экспедиторов готова выехать к вам в любое время суток, 
                                в любую погоду.
                            </Typography>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 3, height: '100%' }}>
                            <Typography variant="h5" gutterBottom>✅ Наши преимущества</Typography>
                            <ul style={{ fontSize: '1.1rem' }}>
                                <li>🚀 Среднее время прибытия — 30-40 минут</li>
                                <li>💰 Прозрачные цены без скрытых платежей</li>
                                <li>🛟 Спецтехника для любых дорожных условий</li>
                                <li>📞 Круглосуточная поддержка 24/7</li>
                                <li>⭐ Более 200 довольных клиентов</li>
                                <li>🏆 Работаем по всему региону Коми</li>
                            </ul>
                        </Paper>
                    </Grid>

                    <Grid item xs={12}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h5" gutterBottom>📞 Контакты</Typography>
                            <Typography variant="body1"><strong>📱 Телефон диспетчерской:</strong> +7 (8212) 123-456</Typography>
                            <Typography variant="body1"><strong>📧 Email:</strong> info@avtopomosh-komi.ru</Typography>
                            <Typography variant="body1"><strong>📍 Адрес офиса:</strong> г. Сыктывкар, ул. Ленина, д. 123</Typography>
                            <Typography variant="body1"><strong>🕐 Режим работы:</strong> Круглосуточно, без выходных</Typography>
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </>
    );
}

export default About;