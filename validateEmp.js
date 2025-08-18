const axios = require('axios');
const PropertiesReader = require('properties-reader');
const TokenGenerator = require('./TokenGeneration');

const properties = PropertiesReader('./config.properties');
const tokenGen = new TokenGenerator();

class validateEmp {
    async validate(empId) {
        if (!empId) {
            console.warn('⚠️ [ValidateEmployee] Employee ID is missing');
            return { is_employee_valid: 'false', message: 'Employee ID is missing' };
        }

        let token = await tokenGen.generateToken();

        try {
            const res = await axios.post(
                properties.get('validate.emp.url'),
                { token, employeeId: empId },
                { headers: { 'Content-Type': 'application/json' } }
            );

            console.log('📩 [ValidateEmployee] API Response:', res.data);

            const isValid = res.data?.isEmployeeValid === true || res.data?.isEmployeeValid === 'true';
            return {
                is_employee_valid: isValid ? 'true' : 'false',
                message: isValid ? 'Employee is valid' : 'Invalid employee ID'
            };
        } catch (err) {
            if (err.response && err.response.status === 401) {
                console.log('⚠️ [ValidateEmployee] Token expired. Regenerating...');
                token = await tokenGen.generateToken();

                const retry = await axios.post(
                    properties.get('validate.emp.url'),
                    { token, employeeId: empId },
                    { headers: { 'Content-Type': 'application/json' } }
                );

                console.log('📩 [ValidateEmployee] Retry API Response:', retry.data);

                const isValid = retry.data?.isEmployeeValid === true || retry.data?.isEmployeeValid === 'true';
                return {
                    is_employee_valid: isValid ? 'true' : 'false',
                    message: isValid ? 'Employee is valid' : 'Invalid employee ID'
                };
            }

            console.error('❌ [ValidateEmployee] API error:', err.message);
            return { is_employee_valid: 'false', message: 'Error validating employee' };
        }
    }
}

module.exports = validateEmp;
