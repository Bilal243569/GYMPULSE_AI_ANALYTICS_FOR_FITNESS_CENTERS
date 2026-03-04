import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, message, type = 'general' } = body;
    
    if (!to || !subject || !message) {
      return NextResponse.json({
        success: false,
        message: 'Missing required fields: to, subject, message'
      }, { status: 400 });
    }
    
    // TODO: Replace with actual email service (SendGrid, Nodemailer, etc.)
    console.log('📧 Email Service Stub - Email Details:');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Type: ${type}`);
    console.log(`Message: ${message}`);
    console.log('─'.repeat(50));
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock response based on email type
    const responseMessages = {
      'offer': 'Promotional offer email sent successfully',
      'reminder': 'Reminder email sent successfully', 
      'appreciation': 'Appreciation email sent successfully',
      'churn_prevention': 'Churn prevention email sent successfully',
      'general': 'Email sent successfully'
    };
    
    return NextResponse.json({
      success: true,
      message: responseMessages[type as keyof typeof responseMessages] || responseMessages.general,
      data: {
        emailId: `email_${Date.now()}`,
        sentAt: new Date().toISOString(),
        recipient: to,
        type
      }
    });
  } catch (error) {
    console.error('Error sending email:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to send email',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
