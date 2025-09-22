// server.js
const express = require('express');
const bodyParser = require('body-parser');

// intent handlers
const ValidateEmp = require('./validateEmp');
const UnlockAccount = require('./UnlockAccount');
const PasswordReset = require('./PasswordReset');


const app = express();
app.use(bodyParser.json());

// create instances
const validateEmp = new ValidateEmp();
const unlockAccount = new UnlockAccount();
const passwordReset = new PasswordReset();


// ---------------- Dialogflow Webhook ----------------------
app.post('/dialogflow-webhook', async (req, res) => {
    const intent = req.body.fulfillmentInfo?.tag;
    const empId = req.body.sessionInfo?.parameters?.EmpNum;

    console.log(`🎯 [Webhook] Intent: ${intent}, EmpID: ${empId}`);

    let response;

    try {
        if (intent === 'validate-employee') {
            response = await validateEmp.validate(empId);
        } else if (intent === 'unlock-account') {
            response = await unlockAccount.unlock(empId);
        } else if (intent === 'reset-password') {
            response = await passwordReset.resetPassword(empId);
        } 
         else {
            response = { message: 'Unknown intent', is_success: 'false' };
        }

        console.log('📤 [Webhook] Sending response to Dialogflow:', response);

        res.json({
            sessionInfo: {
                parameters: response
            }
        });
    } catch (err) {
        console.error('❌ Error:', err.message);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// ---------------- Start Server ----------------------
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
