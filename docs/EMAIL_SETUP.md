# Email Setup Guide for Order Confirmations

This guide explains how to configure email sending for order confirmations, especially for guest orders.

## Overview

The application sends order confirmation emails when orders are placed. For guest orders, this is critical as it's the only way customers receive their order details.

## Email Service Options

### Option 1: Resend (Recommended)

**Pros:**
- Easy setup
- Free tier: 3,000 emails/month
- Great developer experience
- Built for transactional emails

**Setup:**
1. Sign up at [resend.com](https://resend.com)
2. Get your API key from the dashboard
3. Add to `.env.local`:
   ```env
   RESEND_API_KEY=re_xxxxxxxxxxxxx
   RESEND_FROM_EMAIL=orders@yourdomain.com
   ```
4. Verify your domain in Resend dashboard
5. Install the package (if not already installed):
   ```bash
   npm install resend
   ```

### Option 2: Supabase Edge Functions

**Pros:**
- Integrated with Supabase
- No additional service needed
- Can use Supabase's email templates

**Setup:**
1. Create a Supabase Edge Function for sending emails
2. Configure email service in Supabase (SMTP or third-party)
3. The function will be automatically called by the order creation endpoint

### Option 3: SMTP (Nodemailer)

**Pros:**
- Works with any SMTP server
- Full control over email delivery

**Setup:**
1. Get SMTP credentials from your email provider (Gmail, SendGrid, etc.)
2. Add to `.env.local`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   SMTP_FROM=orders@yourdomain.com
   ```
3. Install nodemailer (if not already installed):
   ```bash
   npm install nodemailer
   ```

## Testing Email Delivery

1. Place a test guest order
2. Check the console logs for email sending status
3. Verify the email arrives in the customer's inbox
4. Check spam folder if email doesn't arrive

## Troubleshooting

### Emails not sending
- Check that environment variables are set correctly
- Verify API keys/credentials are valid
- Check console logs for error messages
- Ensure your domain is verified (for Resend)

### Emails going to spam
- Verify your domain's SPF, DKIM, and DMARC records
- Use a professional "from" email address
- Avoid spam trigger words in subject/content
- Use a dedicated email service (Resend, SendGrid) rather than personal Gmail

### Email service not configured
- The application will log a warning but won't fail order creation
- Orders will still be created successfully
- Customers won't receive confirmation emails until email service is configured

## Production Checklist

- [ ] Email service configured and tested
- [ ] Domain verified (for Resend/SendGrid)
- [ ] SPF/DKIM records configured
- [ ] Test emails sent and received
- [ ] Email templates reviewed and customized
- [ ] Error monitoring set up for email failures
