import nodemailer from 'nodemailer';

export async function sendWelcomeEmail(email){

    const testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });

    const info = await transporter.sendMail({
        from: '"Mandatory 2 - Node.js :)" <noreply@example.com>',
        to: email,
        subject: 'Welcome!',
        text: 'Welcome! Your account has been created successfully.',
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
};
