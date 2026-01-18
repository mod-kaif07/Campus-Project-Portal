export function getEmailTemplate(resetLink) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Password Reset</title>
        <style>
          body {
            font-family: Arial, Helvetica, sans-serif;
            background-color: #f4f6f8;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 30px auto;
            background: #ffffff;
            padding: 30px;
            border-radius: 8px;
          }
          h2 {
            color: #2c3e50;
          }
          p {
            color: #555;
            line-height: 1.6;
          }
          .btn {
            display: inline-block;
            margin-top: 20px;
            padding: 12px 20px;
            background-color: #2563eb;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
          }
          .footer {
            margin-top: 30px;
            font-size: 12px;
            color: #888;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>Reset Your Password</h2>

          <p>
            You are receiving this email because a password reset request was
            made for your <strong>Campus Project Portal</strong> account.
          </p>

          <p>
            Click the button below to reset your password. This link is valid
            for a limited time.
          </p>

          <a href="${resetLink}" class="btn">Reset Password</a>

          <p style="margin-top: 20px;">
            If you did not request this, please ignore this email. Your password
            will remain unchanged.
          </p>

          <div class="footer">
            <p>
              © ${new Date().getFullYear()} Campus Project Portal <br />
              This is an automated email. Please do not reply.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
}
