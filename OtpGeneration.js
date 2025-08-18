// OtpGeneration.js

class OtpGeneration {
    generateOtp() {
        // Generate a 4-digit OTP
        const otp = Math.floor(1000 + Math.random() * 9000);
        console.log("✅ [OtpGeneration] OTP Generated:", otp);
        return otp.toString();
    }
}

module.exports = OtpGeneration;
