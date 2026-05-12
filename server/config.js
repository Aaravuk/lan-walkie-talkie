// Application configuration
const config = {
    PORT: process.env.PORT || 3000,
    CORS_ORIGIN: '*',
    ROOMS: {
        DEFAULT: 'general',
        MAX_USERS_PER_ROOM: 20
    },
    ICE_SERVERS: [
        { urls: 'stun:stun.l.google.com:19302' }
    ]
};

module.exports = config;