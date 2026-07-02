import nodemailer from "nodemailer";

export const getTransporter = () => {
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
    console.warn("SMTP_EMAIL or SMTP_PASSWORD is not set. Emails will not be sent.");
    return null;
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

export async function sendVerificationEmail(to: string, url: string) {
  const transporter = getTransporter();
  if (!transporter) return;

  const mailOptions = {
    from: `"ActionBoard" <${process.env.SMTP_EMAIL}>`,
    to,
    subject: "Verify your email address",
    html: `
      <div style="font-family: sans-serif; max-w-md; margin: 0 auto; padding: 20px;">
        <h2>Welcome to ActionBoard!</h2>
        <p>Please click the button below to verify your email address and activate your account.</p>
        <a href="${url}" style="display: inline-block; padding: 10px 20px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          Verify Email
        </a>
        <p style="margin-top: 20px; font-size: 12px; color: #666;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending verification email:", error);
  }
}

export async function sendPasswordResetEmail(to: string, url: string) {
  const transporter = getTransporter();
  if (!transporter) return;

  const mailOptions = {
    from: `"ActionBoard" <${process.env.SMTP_EMAIL}>`,
    to,
    subject: "Reset your password",
    html: `
      <div style="font-family: sans-serif; max-w-md; margin: 0 auto; padding: 20px;">
        <h2>Reset Your Password</h2>
        <p>We received a request to reset your password. Click the button below to choose a new one:</p>
        <a href="${url}" style="display: inline-block; padding: 10px 20px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          Reset Password
        </a>
        <p style="margin-top: 20px; font-size: 12px; color: #666;">
          If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending password reset email:", error);
  }
}

export async function sendTeamInviteEmail(to: string, teamName: string, inviterName: string) {
  const transporter = getTransporter();
  if (!transporter) return;

  const mailOptions = {
    from: `"ActionBoard" <${process.env.SMTP_EMAIL}>`,
    to,
    subject: `You've been invited to join ${teamName}`,
    html: `
      <div style="font-family: sans-serif; max-w-md; margin: 0 auto; padding: 20px;">
        <h2>Team Invitation</h2>
        <p><strong>${inviterName}</strong> has invited you to join the team <strong>${teamName}</strong> on ActionBoard.</p>
        <p>Log in or sign up to collaborate with your team!</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sign-in" style="display: inline-block; padding: 10px 20px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          Go to ActionBoard
        </a>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending team invite email:", error);
  }
}

export async function sendTaskAssignmentEmail(to: string, taskTitle: string, projectName: string) {
  const transporter = getTransporter();
  if (!transporter) return;

  const mailOptions = {
    from: `"ActionBoard" <${process.env.SMTP_EMAIL}>`,
    to,
    subject: `New Task Assigned: ${taskTitle}`,
    html: `
      <div style="font-family: sans-serif; max-w-md; margin: 0 auto; padding: 20px;">
        <h2>New Task Assignment</h2>
        <p>You have been assigned to a new task in <strong>${projectName}</strong>.</p>
        <div style="background-color: #f4f4f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0;">${taskTitle}</h3>
        </div>
        <p>Log in to view the details and track your progress.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/projects" style="display: inline-block; padding: 10px 20px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          View Task
        </a>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending task assignment email:", error);
  }
}

export async function sendProjectInvitationEmail(to: string, projectName: string) {
  const transporter = getTransporter();
  if (!transporter) return;

  const mailOptions = {
    from: `"ActionBoard" <${process.env.SMTP_EMAIL}>`,
    to,
    subject: `You've been invited to collaborate on ${projectName}`,
    html: `
      <div style="font-family: sans-serif; max-w-md; margin: 0 auto; padding: 20px;">
        <h2>Project Invitation</h2>
        <p>You have been invited to collaborate on the project <strong>${projectName}</strong> on ActionBoard.</p>
        <p>Log in or sign up to view the project and collaborate!</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/projects" style="display: inline-block; padding: 10px 20px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          Go to ActionBoard
        </a>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending project invite email:", error);
  }
}
