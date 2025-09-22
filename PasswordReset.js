const axios = require('axios');
const PropertiesReader = require('properties-reader');
const TokenGenerator = require('./TokenGeneration');

const properties = PropertiesReader('./config.properties');
const tokenGen = new TokenGenerator();

class PasswordReset {
    async resetPassword(empId) {
        if (!empId) {
            console.warn('⚠️ [PasswordReset] Employee ID is missing');
            return { is_password_reset: 'false', message: 'Employee ID is missing' };
        }

        let token = await tokenGen.generateToken();

        try {
            const res = await axios.post(
                properties.get('password.reset.url'),
                { token, employeeId: empId },
                { headers: { 'Content-Type': 'application/json' } }
            );

            console.log('📩 [PasswordReset] API Response:', res.data);

            const isReset = res.data?.isPassword_Reset === true || res.data?.isPassword_Reset === 'true';
            return {
                is_password_reset: isReset ? 'true' : 'false',
                message: isReset ? 'Password reset successfully' : 'Password reset failed'
            };
        } catch (err) {
            if (err.response && err.response.status === 401) {
                console.log('⚠️ [PasswordReset] Token expired. Regenerating...');
                token = await tokenGen.generateToken();

                const retry = await axios.post(
                    properties.get('password.reset.url'),
                    { token, employeeId: empId },
                    { headers: { 'Content-Type': 'application/json' } }
                );

                console.log('📩 [PasswordReset] Retry API Response:', retry.data);

                const isReset = retry.data?.isPasswordReset === true || retry.data?.isPasswordReset === 'true';
                return {
                    is_password_reset: isReset ? 'true' : 'false',
                    message: isReset ? 'Password reset successfully' : 'Password reset failed'
                };
            }

            console.error('❌ [PasswordReset] API error:', err.message);
            return { is_password_reset: 'false', message: 'Error resetting password' };
        }
    }
}

module.exports = PasswordReset;
