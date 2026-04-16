import toast from 'react-hot-toast';

// Звуки уведомлений (используем Web Audio API)
const playSound = (type) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'new') {
        oscillator.frequency.value = 880;
        gainNode.gain.value = 0.3;
        oscillator.type = 'sine';
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.5);
        oscillator.stop(audioContext.currentTime + 0.5);
    } else if (type === 'response') {
        oscillator.frequency.value = 523.25;
        gainNode.gain.value = 0.3;
        oscillator.type = 'sine';
        oscillator.start();
        setTimeout(() => {
            oscillator.frequency.value = 659.25;
        }, 100);
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.8);
        oscillator.stop(audioContext.currentTime + 0.8);
    } else if (type === 'status') {
        oscillator.frequency.value = 392;
        gainNode.gain.value = 0.3;
        oscillator.type = 'sine';
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.3);
        oscillator.stop(audioContext.currentTime + 0.3);
    }
};

// Показ уведомления
export const showNotification = (title, body, type = 'info') => {
    // Всплывающее окно браузера (если разрешено)
    if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/logo192.png' });
    }
    
    // Звук
    playSound(type);
    
    // Toast уведомление
    switch(type) {
        case 'new':
            toast.success(`🆕 ${title}`, { duration: 5000 });
            break;
        case 'response':
            toast.success(`📢 ${title}`, { duration: 5000 });
            break;
        case 'status':
            toast(`🔄 ${title}`, { duration: 4000 });
            break;
        default:
            toast(title, { duration: 3000 });
    }
};

// Запрос разрешения на уведомления
export const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
};