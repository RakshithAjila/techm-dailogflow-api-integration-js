// server.js
const express = require('express');
const bodyParser = require('body-parser');

// intent handlers
const ValidateEmp = require('./validateEmp');
const UnlockAccount = require('./UnlockAccount');
const PasswordReset = require('./PasswordReset');
const OtpGeneration = require('./OtpGeneration');

const app = express();
app.use(bodyParser.json());

// create instances
const validateEmp = new ValidateEmp();
const unlockAccount = new UnlockAccount();
const passwordReset = new PasswordReset();
const otpGeneration = new OtpGeneration();

// ---------------------- OTP Endpoint ----------------------
app.post('/Otp-generation', (req, res) => {
    try {
        console.log("📩 [OTP] Request received");

        const otp = otpGeneration.generateOtp();

        console.log(`✅ [OTP] Generated OTP: ${otp}`);

        res.send({ otp }); // respond as JSON
    } catch (error) {
        console.error("❌ [OTP] Error:", error.message);
        res.status(500).send({ error: error.message });
    }
});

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
        } else if (intent === 'otp-generation') {
            const otp = otpGeneration.generateOtp();
            response = { otp, is_success: "true" };
        } else {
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
