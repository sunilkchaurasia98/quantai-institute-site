# Security and scope notes

- Public admission/contact forms validate fields and store enquiries in MySQL. Admin APIs require a signed bearer token with the `ADMIN` role.
- Local demonstration login is configured from application properties. Change the credentials for any shared environment; use environment variables or a secrets manager in production. The local defaults are not production credentials.
- Admin tokens expire after eight hours and are kept in the browser session. There is no refresh-token or password-reset flow yet.
- This sample has no payment gateway, student authentication, rate limiting/CAPTCHA, audit log, or production-grade admin user management. The student and fee sections are informational.
- Add HTTPS, secure secret storage, stronger login protection, detailed audit, privacy/retention rules, backups, monitoring and security tests before deployment.
