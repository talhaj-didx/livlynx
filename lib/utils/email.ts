import { createAdminClient } from '@/lib/supabase/admin'

interface OrderConfirmationEmailData {
  orderNumber: string
  customerEmail: string
  customerName: string
  orderDate: string
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  subtotal: number
  tax: number
  shipping: number
  total: number
  shippingAddress: any
}

export async function sendOrderConfirmationEmail(data: OrderConfirmationEmailData): Promise<void> {
  try {
    const supabase = createAdminClient()
    
    // Use Supabase's built-in email functionality via Edge Functions or direct email
    // For now, we'll use Supabase's email service which requires configuration
    
    // Create email HTML content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation - ${data.orderNumber}</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #1a1a1a; color: #fff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">LivLynx</h1>
          </div>
          
          <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #1a1a1a; margin-top: 0;">Order Confirmation</h2>
            
            <p>Dear ${data.customerName},</p>
            
            <p>Thank you for your order! We're excited to confirm that we've received your order and payment.</p>
            
            <div style="background-color: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0e0;">
              <h3 style="margin-top: 0; color: #1a1a1a;">Order Details</h3>
              <p><strong>Order Number:</strong> ${data.orderNumber}</p>
              <p><strong>Order Date:</strong> ${data.orderDate}</p>
            </div>
            
            <div style="background-color: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0e0;">
              <h3 style="margin-top: 0; color: #1a1a1a;">Items Ordered</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="border-bottom: 2px solid #e0e0e0;">
                    <th style="text-align: left; padding: 10px 0;">Item</th>
                    <th style="text-align: center; padding: 10px 0;">Quantity</th>
                    <th style="text-align: right; padding: 10px 0;">Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.items.map(item => `
                    <tr style="border-bottom: 1px solid #e0e0e0;">
                      <td style="padding: 10px 0;">${item.name}</td>
                      <td style="text-align: center; padding: 10px 0;">${item.quantity}</td>
                      <td style="text-align: right; padding: 10px 0;">$${item.price.toFixed(2)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            
            <div style="background-color: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0e0;">
              <h3 style="margin-top: 0; color: #1a1a1a;">Order Summary</h3>
              <table style="width: 100%;">
                <tr>
                  <td style="padding: 5px 0;">Subtotal:</td>
                  <td style="text-align: right; padding: 5px 0;">$${data.subtotal.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0;">Tax:</td>
                  <td style="text-align: right; padding: 5px 0;">$${data.tax.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0;">Shipping:</td>
                  <td style="text-align: right; padding: 5px 0;">$${data.shipping.toFixed(2)}</td>
                </tr>
                <tr style="border-top: 2px solid #1a1a1a; font-weight: bold; font-size: 1.1em;">
                  <td style="padding: 10px 0;">Total:</td>
                  <td style="text-align: right; padding: 10px 0;">$${data.total.toFixed(2)}</td>
                </tr>
              </table>
            </div>
            
            <div style="background-color: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0e0;">
              <h3 style="margin-top: 0; color: #1a1a1a;">Shipping Address</h3>
              <p>
                ${data.shippingAddress.fullName}<br>
                ${data.shippingAddress.address}<br>
                ${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zipCode}<br>
                ${data.shippingAddress.phone ? `Phone: ${data.shippingAddress.phone}` : ''}
              </p>
            </div>
            
            <p>We'll send you another email when your order ships. If you have any questions, please don't hesitate to contact us.</p>
            
            <p>Best regards,<br>The LivLynx Team</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>This is an automated email. Please do not reply to this message.</p>
          </div>
        </body>
      </html>
    `

    const emailText = `
Order Confirmation - ${data.orderNumber}

Dear ${data.customerName},

Thank you for your order! We're excited to confirm that we've received your order and payment.

Order Details:
- Order Number: ${data.orderNumber}
- Order Date: ${data.orderDate}

Items Ordered:
${data.items.map(item => `- ${item.name} (Qty: ${item.quantity}) - $${item.price.toFixed(2)}`).join('\n')}

Order Summary:
- Subtotal: $${data.subtotal.toFixed(2)}
- Tax: $${data.tax.toFixed(2)}
- Shipping: $${data.shipping.toFixed(2)}
- Total: $${data.total.toFixed(2)}

Shipping Address:
${data.shippingAddress.fullName}
${data.shippingAddress.address}
${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zipCode}
${data.shippingAddress.phone ? `Phone: ${data.shippingAddress.phone}` : ''}

We'll send you another email when your order ships. If you have any questions, please don't hesitate to contact us.

Best regards,
The LivLynx Team
    `.trim()

    // Use Supabase's email functionality
    // Note: This requires Supabase Edge Functions or a third-party email service
    // For now, we'll use a simple approach with Supabase's built-in email
    
    // Option 1: Use Supabase Edge Function (recommended for production)
    // Option 2: Use a service like Resend, SendGrid, or Nodemailer
    // Option 3: Use Supabase's built-in email (if configured)
    
    // For now, we'll log the email and you can integrate with your preferred email service
    console.log('Order confirmation email prepared:', {
      to: data.customerEmail,
      subject: `Order Confirmation - ${data.orderNumber}`,
      html: emailHtml,
      text: emailText,
    })

    // Email service integration
    // Choose one of the following options:

    // Option 1: Use Resend (Recommended - easy setup, free tier available)
    if (process.env.RESEND_API_KEY) {
      try {
        const { Resend } = await import('resend')
        const resend = new Resend(process.env.RESEND_API_KEY)
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'orders@livlynx.com',
          to: data.customerEmail,
          subject: `Order Confirmation - ${data.orderNumber}`,
          html: emailHtml,
          text: emailText,
        })
        console.log('Order confirmation email sent via Resend')
        return
      } catch (resendError) {
        console.error('Resend email error:', resendError)
      }
    }

    // Option 2: Use Supabase Edge Function
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        const { data: edgeFunctionData, error: edgeError } = await supabase.functions.invoke('send-email', {
          body: {
            to: data.customerEmail,
            subject: `Order Confirmation - ${data.orderNumber}`,
            html: emailHtml,
            text: emailText,
          },
        })
        if (!edgeError) {
          console.log('Order confirmation email sent via Supabase Edge Function')
          return
        }
      } catch (edgeError) {
        console.error('Supabase Edge Function email error:', edgeError)
      }
    }

    // Option 3: Use Nodemailer (if configured)
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const nodemailer = await import('nodemailer')
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        })
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: data.customerEmail,
          subject: `Order Confirmation - ${data.orderNumber}`,
          html: emailHtml,
          text: emailText,
        })
        console.log('Order confirmation email sent via SMTP')
        return
      } catch (smtpError) {
        console.error('SMTP email error:', smtpError)
      }
    }

    // If no email service is configured, log a warning
    console.warn(
      'No email service configured. Please set up one of: RESEND_API_KEY, Supabase Edge Function, or SMTP settings.'
    )
    
  } catch (error) {
    console.error('Error sending order confirmation email:', error)
    // Don't throw - email failure shouldn't break order creation
    // But log it for monitoring
  }
}
