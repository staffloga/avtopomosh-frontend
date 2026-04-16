import React from 'react';
import { Card, CardContent, Typography, Chip, Box, Button, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledCard = styled(Card)(({ theme, status }) => ({
    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
    borderRadius: '20px',
    borderLeft: `6px solid ${status === 'new' ? '#ff9800' :
            status === 'accepted' ? '#2196f3' :
                status === 'in_progress' ? '#9c27b0' :
                    status === 'completed' ? '#4caf50' : '#f44336'
        }`,
    transition: 'all 0.3s ease',
    '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    },
}));

const getStatusIcon = (status) => {
    switch (status) {
        case 'new': return '🆕';
        case 'accepted': return '✅';
        case 'in_progress': return '🚗';
        case 'completed': return '🏁';
        case 'cancelled': return '❌';
        default: return '📋';
    }
};

const getTypeIcon = (type) => {
    switch (type) {
        case 'evacuation': return '🚛';
        case 'tire': return '🔧';
        case 'fuel': return '⛽';
        case 'battery': return '🔋';
        case 'engine': return '⚙️';
        default: return '🛠️';
    }
};

function ModernRequestCard({ request, onView, statusText, typeText }) {
    return (
        <StyledCard status={request.status}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ bgcolor: '#1976d2', width: 40, height: 40 }}>
                            <Typography variant="h6">{getTypeIcon(request.request_type)}</Typography>
                        </Avatar>
                        <Typography variant="h6" fontWeight="bold">
                            Заявка #{request.id}
                        </Typography>
                    </Box>
                    <Chip
                        icon={<span>{getStatusIcon(request.status)}</span>}
                        label={statusText}
                        sx={{
                            backgroundColor:
                                request.status === 'new' ? '#fff3e0' :
                                    request.status === 'accepted' ? '#e3f2fd' :
                                        request.status === 'in_progress' ? '#f3e5f5' :
                                            request.status === 'completed' ? '#e8f5e9' : '#ffebee',
                            fontWeight: 'bold',
                        }}
                    />
                </Box>

                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    📅 {new Date(request.created_at).toLocaleString()}
                </Typography>

                <Typography variant="body1" sx={{ mb: 1 }}>
                    <strong>🚗 Тип:</strong> {typeText}
                </Typography>

                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    📍 {request.address?.substring(0, 60)}...
                </Typography>

                <Button
                    variant="contained"
                    fullWidth
                    sx={{
                        mt: 2,
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        background: 'linear-gradient(135deg, #1976d2, #1565c0)',
                    }}
                    onClick={() => onView(request)}
                >
                    Подробнее →
                </Button>
            </CardContent>
        </StyledCard>
    );
}

export default ModernRequestCard;