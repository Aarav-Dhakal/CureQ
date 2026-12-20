import os  # Reads optional SMTP credentials from .env
import smtplib  # Sends real emails if SMTP is configured
from email.message import EmailMessage  # Builds standard email message


def send_otp_email(recipient_email: str, otp_code: str) -> None:
    """Send 6-digit OTP via SMTP if configured; otherwise print cleanly to backend terminal for local testing."""
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_password = os.getenv("SMTP_PASSWORD", "").strip()

    if smtp_host and smtp_user and smtp_password:
        msg = EmailMessage()
        msg["Subject"] = "CureQ Password Reset OTP"
        msg["From"] = smtp_user
        msg["To"] = recipient_email
        msg.set_content(
            f"Your CureQ 6-digit password reset OTP is: {otp_code}\n"
            "This code expires in 10 minutes and can only be used once."
        )
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
    else:
        # Local development fallback so OTP flow can be tested immediately
        print("=" * 55, flush=True)
        print(
            f"[CureQ OTP] Recipient: {recipient_email} | 6-Digit OTP: {otp_code} (expires in 10 mins)",
            flush=True,
        )
        print("=" * 55, flush=True)
