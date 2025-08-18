const axios = require('axios');
const PropertiesReader = require('properties-reader');
const properties = PropertiesReader('./config.properties');

class TokenGeneration {
    async generateToken() {
        try {
            const payload = {
                userName: properties.get('api.username'),
                password: properties.get('api.password')
            };

            const res = await axios.post(properties.get('api.url'), payload, {
                headers: { 'Content-Type': 'application/json' },
                responseType: 'text' // plain text token
            });

            const token = res.data.trim();
            console.log('✅ [TokenGenerator] Token Generated:', token);
            return token;
        } catch (err) {
            console.error('❌ [TokenGenerator] Error fetching token:', err.message);
            throw new Error('Token fetch failed');
        }
    }
}

module.exports = TokenGeneration;
