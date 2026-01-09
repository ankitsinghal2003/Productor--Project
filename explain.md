1. User fills signup form (name, email, phone)
   ↓
2. Backend validates data
   ↓
3. Checks if email/phone already exists
   ↓
4. Creates user in database
   ↓
5. Generates 6-digit OTP
   ↓
6. Saves OTP in database (expires in 10 minutes)
   ↓
7. Sends OTP to email (shown in console for demo)
   ↓
8. User enters OTP
   ↓
9. Backend verifies OTP
   ↓
10. Generates JWT token
   ↓
11. Returns token + user data
   ↓
12. Frontend stores token in localStorage
   ↓
13. Redirects to dashboard7