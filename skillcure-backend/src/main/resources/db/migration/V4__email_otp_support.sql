-- Add Email OTP support to otp_verifications while keeping existing phone OTP records intact
ALTER TABLE otp_verifications MODIFY COLUMN phone VARCHAR(180) NULL;
ALTER TABLE otp_verifications ADD COLUMN email VARCHAR(180) NULL;
CREATE INDEX idx_otp_email_created ON otp_verifications(email, created_at);

