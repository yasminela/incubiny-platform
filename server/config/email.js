const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;
  
  try {
    const testAccount = await nodemailer.createTestAccount();
    console.log('\n📧 COMPTE EMAIL DE TEST CRÉÉ !');
    console.log('📧 Email:', testAccount.user);
    console.log('🔗 Console Ethereal: https://ethereal.email\n');
    
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    
    return transporter;
  } catch (error) {
    console.error('❌ Erreur création compte email:', error);
    return null;
  }
};

const sendResetPasswordEmail = async (email, token) => {
  try {
    const transport = await getTransporter();
    
    if (!transport) {
      console.log('⚠️ Aucun service email disponible');
      return false;
    }
    
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5174'}/reset-password/${token}`;
    
    const info = await transport.sendMail({
      from: '"Incubiny" <no-reply@incubiny.com>',
      to: email,
      subject: '🔐 Réinitialisation de votre mot de passe Incubiny',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%); padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .header h1 { color: white; margin: 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #ba3f62; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Incubiny</h1>
            </div>
            <div class="content">
              <h2>Réinitialisation de votre mot de passe</h2>
              <p>Bonjour,</p>
              <p>Vous avez demandé à réinitialiser votre mot de passe pour votre compte Incubiny.</p>
              <div style="text-align: center;">
                <a href="${resetLink}" class="button" style="color: white;">Réinitialiser mon mot de passe</a>
              </div>
              <p>Ou copiez ce lien : ${resetLink}</p>
              <p>Ce lien expire dans 1 heure.</p>
              <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
            </div>
            <div class="footer">
              <p>© 2024 Incubiny - Nurture Ideas, Build Dreams</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Réinitialisation de votre mot de passe Incubiny

Bonjour,

Vous avez demandé à réinitialiser votre mot de passe.

Cliquez sur le lien ci-dessous :
${resetLink}

Ce lien expire dans 1 heure.

Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
      `
    });
    
    console.log('📧 Email envoyé avec succès !');
    console.log('🔗 Voir l\'email sur:', nodemailer.getTestMessageUrl(info));
    
    return true;
  } catch (error) {
    console.error('❌ Erreur envoi email:', error.message);
    return false;
  }
};

module.exports = { sendResetPasswordEmail };