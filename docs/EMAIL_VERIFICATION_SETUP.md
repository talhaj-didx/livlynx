# Email Verification Setup Guide

This guide explains how to configure email verification for user signups in Supabase.

## Step 1: Configure Supabase Email Settings

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Settings** → **Email Templates**
3. Configure the following:

### Email Verification Template

The default email template should include:
- **Subject**: "Confirm your signup"
- **Body**: Contains the verification link

### Email Redirect URL

1. Go to **Authentication** → **URL Configuration**
2. Set the **Site URL** to your application URL (e.g., `http://localhost:3000` for development)
3. Add **Redirect URLs**:
   - `http://localhost:3000/auth/verify-email` (for development)
   - `https://yourdomain.com/auth/verify-email` (for production)

## Step 2: Email Verification Flow

When a user signs up:

1. User fills out the registration form
2. Supabase sends a verification email
3. User clicks the link in the email
4. Supabase verifies the email and redirects to `/auth/verify-email`
5. The verify-email page checks if the user is verified
6. If verified, user is redirected to login page

## Step 3: Testing Email Verification

### Option 1: Use Supabase's Built-in Email Service (Development)

For development, Supabase provides a test email service:
1. Go to **Authentication** → **Users**
2. Check the user's email in the logs
3. Or use the email preview in Supabase dashboard

### Option 2: Configure Custom SMTP (Production)

For production, configure your own SMTP server:

1. Go to **Authentication** → **Settings** → **SMTP Settings**
2. Enable **Enable Custom SMTP**
3. Enter your SMTP credentials:
   - **Host**: Your SMTP server (e.g., `smtp.gmail.com`)
   - **Port**: SMTP port (usually 587 for TLS)
   - **Username**: Your email address
   - **Password**: Your email password or app password
   - **Sender email**: The email address that will send verification emails
   - **Sender name**: Display name for emails

## Step 4: Disable Email Verification (Development Only)

If you want to skip email verification during development:

1. Go to **Authentication** → **Settings** → **Auth**
2. Under **Email Auth**, toggle **Enable email confirmations** to OFF
3. ⚠️ **Warning**: Only do this in development! Always enable email verification in production.

## Step 5: Resend Verification Email

Users can resend verification emails from the `/auth/verify-email` page if they didn't receive the original email.

## Troubleshooting

### Email not received?

1. Check spam/junk folder
2. Verify email address is correct
3. Check Supabase logs for email delivery errors
4. Ensure SMTP is properly configured (if using custom SMTP)
5. Check that redirect URLs are correctly configured

### Verification link not working?

1. Ensure the redirect URL is added to Supabase's allowed redirect URLs
2. Check that the link hasn't expired (usually valid for 24 hours)
3. Try requesting a new verification email

### User can't sign in after verification?

1. Check that the user's email is confirmed in Supabase dashboard
2. Verify RLS policies allow the user to access their profile
3. Check browser console for errors

## Notes

- Email verification links expire after 24 hours by default
- Users must verify their email before they can sign in (if email confirmation is enabled)
- The verification process automatically creates the user profile in the `profiles` table
