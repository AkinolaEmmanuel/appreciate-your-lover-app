
import { Resend } from 'resend';
import { escapeHtml } from './escapeHtml';

const resend = new Resend(process.env.RESEND_API_KEY);

const APP_URL = process.env.APP_URL || 'http://localhost:3000';

export const emailService = {
    /**
     * Send a notification when a return message is received.
     */
    async sendReturnMessageNotification(params: {
        to: string;
        loverName: string;
        content: string;
        userId: string;
    }) {
        const dashboardLink = `${APP_URL}/love/${params.userId}`;
        
        const html = `
<!DOCTYPE html>
<html>
<body style="background:#000; color:#fff; font-family:sans-serif; padding:20px;">
  <div style="max-width:500px; margin:0 auto; background:#111; padding:30px; border-radius:12px; border:1px solid #333;">
    <h1 style="color:#E91E63; margin-top:0;">New Love Note! 💌</h1>
    <p><strong>${escapeHtml(params.loverName)}</strong> sent you a return appreciation:</p>
    <div style="background:#000; padding:15px; border-radius:8px; border-left:4px solid #E91E63; margin:20px 0;">
      <p style="margin:0; font-style:italic;">&quot;${escapeHtml(params.content)}&quot;</p>
    </div>
    <a href="${dashboardLink}" style="display:inline-block; background:#E91E63; color:#fff; text-decoration:none; padding:12px 24px; border-radius:30px; font-weight:bold;">
      View on Dashboard
    </a>
  </div>
</body>
</html>`;

        return resend.emails.send({
            from: 'Appreciate Your Lover <no-reply@appreciate.click>',
            to: params.to,
            subject: `💌 ${params.loverName} sent you a love note!`,
            html,
        });
    },

    /**
     * Send recovery email with the secret key.
     */
    async sendRecoveryEmail(params: {
        to: string;
        senderName: string;
        decryptedKey: string;
        userId: string;
    }) {
        const dashboardLink = `${APP_URL}/love/${params.userId}`;

        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;padding:40px 20px;">
        <tr><td align="center">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
                <tr><td style="padding:40px 32px 24px;text-align:center;">
                    <div style="font-size:36px;margin-bottom:16px;">🔑</div>
                    <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 8px;">Your Love Notes Recovery</h1>
                    <p style="color:#999999;font-size:14px;margin:0;">Hey ${escapeHtml(params.senderName)}!</p>
                </td></tr>
                <tr><td style="padding:0 32px 24px;">
                    <div style="background-color:rgba(233, 30, 99, 0.1);border:1px solid rgba(233, 30, 99, 0.3);border-radius:12px;padding:20px;text-align:center;">
                        <p style="color:#E91E63;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Your Secret Key</p>
                        <p style="color:#ffffff;font-size:18px;font-family:monospace;letter-spacing:1px;margin:0;user-select:all;word-break:break-all;">${params.decryptedKey}</p>
                    </div>
                    <p style="color:#666;font-size:12px;text-align:center;margin:12px 0 0;">Copy this key, then use it on the login page.</p>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <a href="${dashboardLink}" style="display:inline-block;background-color:#E91E63;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                        Go to Login Page
                    </a>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <p style="color:#555555;font-size:12px;margin:0;">Made with 💕 by AppreciateYourLover</p>
                </td></tr>
            </table>
        </td></tr>
    </table>
</body>
</html>`;

        return resend.emails.send({
            from: 'Appreciate Your Lover <no-reply@appreciate.click>',
            to: params.to,
            subject: '🔑 Your Love Notes Recovery',
            html,
        });
    },

    /**
     * Send welcome email to a new staff member with their secret key.
     */
    async sendStaffWelcomeEmail(params: {
        to: string;
        staffName: string;
        orgName: string;
        decryptedKey: string;
        orgSlug: string;
        staffSlug: string;
    }) {
        const dashboardLink = `${APP_URL}/love/${params.orgSlug}/${params.staffSlug}`;

        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;padding:40px 20px;">
        <tr><td align="center">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
                <tr><td style="padding:40px 32px 24px;text-align:center;">
                    <div style="font-size:36px;margin-bottom:16px;">🏢</div>
                    <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 8px;">Welcome to ${escapeHtml(params.orgName)}!</h1>
                    <p style="color:#999999;font-size:14px;margin:0;">Hey ${escapeHtml(params.staffName)}, welcome to the team recognition portal.</p>
                </td></tr>
                <tr><td style="padding:0 32px 24px;">
                    <div style="background-color:rgba(59, 130, 246, 0.1);border:1px solid rgba(59, 130, 246, 0.3);border-radius:12px;padding:20px;text-align:center;">
                        <p style="color:#3B82F6;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Your Workspace Secret Key</p>
                        <p style="color:#ffffff;font-size:18px;font-family:monospace;letter-spacing:1px;margin:0;user-select:all;word-break:break-all;">${params.decryptedKey}</p>
                    </div>
                    <p style="color:#666;font-size:12px;text-align:center;margin:12px 0 0;">This key is used to encrypt your gratitude notes. <strong>Save it safely!</strong></p>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <a href="${dashboardLink}" style="display:inline-block;background-color:#3B82F6;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                        Access Your Dashboard
                    </a>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <p style="color:#555555;font-size:12px;margin:0;">Empowering workspace recognition</p>
                </td></tr>
            </table>
        </td></tr>
    </table>
</body>
</html>`;

        return resend.emails.send({
            from: 'Workspace Gratitude <no-reply@appreciate.click>',
            to: params.to,
            subject: `🏢 Welcome to the ${params.orgName} portal!`,
            html,
        });
    },

    /**
     * Send welcome email to an organization admin with their management key.
     */
    async sendAdminWelcomeEmail(params: {
        to: string;
        adminName: string;
        orgName: string;
        decryptedKey: string;
        orgSlug: string;
    }) {
        const adminLink = `${APP_URL}/organizations`;

        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;padding:40px 20px;">
        <tr><td align="center">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
                <tr><td style="padding:40px 32px 24px;text-align:center;">
                    <div style="font-size:36px;margin-bottom:16px;">🔑</div>
                    <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 8px;">Workspace Created: ${escapeHtml(params.orgName)}</h1>
                    <p style="color:#999999;font-size:14px;margin:0;">Hey ${escapeHtml(params.adminName)}, your organization portal is ready.</p>
                </td></tr>
                <tr><td style="padding:0 32px 24px;">
                    <div style="background-color:rgba(59, 130, 246, 0.1);border:1px solid rgba(59, 130, 246, 0.3);border-radius:12px;padding:20px;text-align:center;">
                        <p style="color:#3B82F6;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Admin Management Key</p>
                        <p style="color:#ffffff;font-size:18px;font-family:monospace;letter-spacing:1px;margin:0;user-select:all;word-break:break-all;">${params.decryptedKey}</p>
                    </div>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <a href="${adminLink}" style="display:inline-block;background-color:#3B82F6;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                        Manage Organization
                    </a>
                </td></tr>
            </table>
        </td></tr>
    </table>
</body>
</html>`;

        return resend.emails.send({
            from: 'Appreciate Pro <no-reply@appreciate.click>',
            to: params.to,
            subject: `🔑 Admin Key for ${params.orgName}`,
            html,
        });
    },

    /**
     * Send notification to a new staff member that they have joined.
     * Used when the secret key is hidden or scheduled for later.
     */
    async sendStaffJoinNotificationEmail(params: {
        to: string;
        staffName: string;
        orgName: string;
        orgSlug: string;
        staffSlug: string;
        revealDate?: string;
    }) {
        const dashboardLink = `${APP_URL}/love/${params.orgSlug}/${params.staffSlug}`;
        const revealText = params.revealDate 
            ? `Your workspace key and messages will be revealed on <strong>${new Date(params.revealDate).toLocaleDateString()}</strong>.`
            : "Your workspace key and messages are currently restricted by the administrator.";

        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;padding:40px 20px;">
        <tr><td align="center">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
                <tr><td style="padding:40px 32px 24px;text-align:center;">
                    <div style="font-size:36px;margin-bottom:16px;">🏢</div>
                    <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 8px;">Joined ${escapeHtml(params.orgName)}!</h1>
                    <p style="color:#999999;font-size:14px;margin:0;">Hey ${escapeHtml(params.staffName)}, you've been added to the team workspace.</p>
                </td></tr>
                <tr><td style="padding:0 32px 24px;">
                    <div style="background-color:rgba(59, 130, 246, 0.1);border:1px solid rgba(59, 130, 246, 0.3);border-radius:12px;padding:20px;text-align:center;">
                        <p style="color:#3B82F6;font-size:13px;margin:0;">${revealText}</p>
                    </div>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <a href="${dashboardLink}" style="display:inline-block;background-color:#3B82F6;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                        View Workspace
                    </a>
                </td></tr>
            </table>
        </td></tr>
    </table>
</body>
</html>`;

        return resend.emails.send({
            from: 'Workspace Gratitude <no-reply@appreciate.click>',
            to: params.to,
            subject: `🏢 You've joined the ${params.orgName} workspace!`,
            html,
        });
    }
};


