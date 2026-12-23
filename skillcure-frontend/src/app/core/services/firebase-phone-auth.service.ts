import { Injectable } from '@angular/core';
import type { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import { FirebaseWebConfig } from '../../shared/models/auth.models';

/**
 * Wraps Firebase Phone Authentication (invisible reCAPTCHA + SMS OTP).
 */
@Injectable({ providedIn: 'root' })
export class FirebasePhoneAuthService {
  private recaptchaVerifier?: RecaptchaVerifier;
  private confirmationResult?: ConfirmationResult;

  async sendOtp(config: FirebaseWebConfig, e164Phone: string, recaptchaContainerId: string): Promise<void> {
    const [{ getApp, getApps, initializeApp }, { getAuth, RecaptchaVerifier, signInWithPhoneNumber }] =
      await Promise.all([import('firebase/app'), import('firebase/auth')]);

    const app = getApps().length > 0 ? getApp() : initializeApp(config);
    const auth = getAuth(app);

    this.clearRecaptcha();
    this.recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: 'invisible'
    });

    try {
      this.confirmationResult = await signInWithPhoneNumber(auth, e164Phone, this.recaptchaVerifier);
    } catch (err) {
      this.clearRecaptcha();
      throw new Error(this.mapFirebaseError(err, 'Unable to send SMS OTP. Please verify your mobile number.'));
    }
  }

  async verifyOtpAndGetIdToken(otpCode: string): Promise<string> {
    if (!this.confirmationResult) {
      throw new Error('OTP session expired. Please request a new OTP.');
    }
    try {
      const credential = await this.confirmationResult.confirm(otpCode);
      return await credential.user.getIdToken();
    } catch (err) {
      throw new Error(this.mapFirebaseError(err, 'Invalid or expired OTP code.'));
    }
  }

  clearRecaptcha(): void {
    try {
      this.recaptchaVerifier?.clear();
    } catch {
      // Ignore cleanup errors if DOM element was already removed
    }
    this.recaptchaVerifier = undefined;
  }

  reset(): void {
    this.clearRecaptcha();
    this.confirmationResult = undefined;
  }

  private mapFirebaseError(err: unknown, fallback: string): string {
    const code = (err as { code?: string } | null)?.code ?? '';
    switch (code) {
      case 'auth/invalid-phone-number':
        return 'Please enter a valid 10-digit mobile number.';
      case 'auth/too-many-requests':
        return 'Too many OTP attempts. Please wait a few minutes and try again.';
      case 'auth/invalid-verification-code':
        return 'Invalid 6-digit OTP code. Please check and try again.';
      case 'auth/code-expired':
        return 'OTP has expired. Please request a new code.';
      case 'auth/captcha-check-failed':
        return 'Security verification failed. Please refresh the page and try again.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Console (Authentication -> Settings -> Authorized domains).';
      default:
        return (err as { message?: string } | null)?.message || fallback;
    }
  }
}
