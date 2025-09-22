const axios = require('axios');
const PropertiesReader = require('properties-reader');
const TokenGenerator = require('./TokenGeneration');

const properties = PropertiesReader('./config.properties');
const tokenGen = new TokenGenerator();

class UnlockAccount {
    async unlock(empId) {
        if (!empId) {
            console.warn('⚠️ [UnlockAccount] Employee ID is missing');
            return { is_account_unlocked: 'false', message: 'Employee ID is missing' };
        }

        let token = await tokenGen.generateToken();

        try {
            const res = await axios.post(
                properties.get('unlock.account.url'),
                { token, employeeId: empId },
                { headers: { 'Content-Type': 'application/json' } }
            );

            console.log('📩 [UnlockAccount] API Response:', res.data);

            let isUnlocked = res.data?.IS_ACCOUNT_UNLOCKED === true || res.data?.IS_ACCOUNT_UNLOCKED === 'true';
            return {
                is_account_unlocked: isUnlocked ? 'true' : 'false',
                message: isUnlocked ? 'Account unlocked successfully' : 'Account unlock failed'
            };
        } catch (err) {
            // Retry if 401
            if (err.response && err.response.status === 401) {
                console.log('⚠️ [UnlockAccount] Token expired. Regenerating...');
                token = await tokenGen.generateToken();

                const retry = await axios.post(
                    properties.get('unlock.account.url'),
                    { token, employeeId: empId },
                    { headers: { 'Content-Type': 'application/json' } }
                );

                console.log('📩 [UnlockAccount] Retry API Response:', retry.data);

                let isUnlocked = retry.data?.IS_ACCOUNT_UNLOCKED === true || retry.data?.IS_ACCOUNT_UNLOCKED === 'true';
                return {
                    is_account_unlocked: isUnlocked ? 'true' : 'false',
                    message: isUnlocked ? 'Account unlocked successfully' : 'Account unlock failed'
                };
            }

            console.error('❌ [UnlockAccount] API error:', err.message);
            return { is_account_unlocked: 'false', message: 'Error unlocking account' };
        }
    }
}

module.exports = UnlockAccount;
