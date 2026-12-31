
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
     * Send a sign-in link. Used for both login and confirming a new registration.
     */
    async sendSignInEmail(params: { to: string; token: string }) {
        const link = `${APP_URL}/auth/verify?token=${params.token}`;

        const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:40px 20px;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);">
        <tr><td style="padding:40px 32px;text-align:center;">
            <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 12px;">Sign in to Appreciate</h1>
            <p style="color:#999999;font-size:14px;margin:0 0 28px;">This link lasts 15 minutes.</p>
            <a href="${link}" style="display:inline-block;background-color:#E91E63;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                Continue
            </a>
            <p style="color:#777777;font-size:12px;margin:28px 0 0;">If you didn't ask for this, you can ignore this email.</p>
        </td></tr>
    </table>
</body>
</html>`;

        const { error } = await resend.emails.send({
            from: 'Appreciate <no-reply@appreciate.click>',
            to: params.to,
            subject: 'Your Appreciate sign-in link',
            html,
        });
        if (error) throw new Error(error.message);
    },

    /**
     * Send welcome email to a new staff member.
     */
    async sendStaffWelcomeEmail(params: {
        to: string;
        staffName: string;
        orgName: string;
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
                        <p style="color:#3B82F6;font-size:13px;margin:0;">Open your page and sign in with this email address to read your notes. Share the same link with colleagues so they can write to you.</p>
                    </div>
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
     * Send welcome email to an organization admin with the link their team uses to join.
     */
    async sendAdminWelcomeEmail(params: {
        to: string;
        adminName: string;
        orgName: string;
        orgId: string;
        token: string;
    }) {
        const manageLink = `${APP_URL}/auth/verify?token=${params.token}`;
        const joinLink = `${APP_URL}/join/${params.orgId}`;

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
                    <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 8px;">Workspace Created: ${escapeHtml(params.orgName)}</h1>
                    <p style="color:#999999;font-size:14px;margin:0;">Hey ${escapeHtml(params.adminName)}, your organization portal is ready.</p>
                </td></tr>
                <tr><td style="padding:0 32px 24px;">
                    <div style="background-color:rgba(59, 130, 246, 0.1);border:1px solid rgba(59, 130, 246, 0.3);border-radius:12px;padding:20px;text-align:center;">
                        <p style="color:#3B82F6;font-size:13px;margin:0 0 10px;">Share this link with your team so they can join:</p>
                        <p style="color:#ffffff;font-size:13px;margin:0;word-break:break-all;">${joinLink}</p>
                    </div>
                </td></tr>
                <tr><td style="padding:0 32px 32px;text-align:center;">
                    <a href="${manageLink}" style="display:inline-block;background-color:#3B82F6;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                        Manage Workspace
                    </a>
                    <p style="color:#777777;font-size:12px;margin:16px 0 0;">This button works for 15 minutes. After that, sign in at ${APP_URL}/organizations.</p>
                </td></tr>
            </table>
        </td></tr>
    </table>
</body>
</html>`;

        return resend.emails.send({
            from: 'Appreciate Pro <no-reply@appreciate.click>',
            to: params.to,
            subject: `🏢 Your ${params.orgName} workspace is ready`,
            html,
        });
    },

    /**
     * Send notification to a new staff member that they have joined.
     * Used when messages are hidden or scheduled for later.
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
            ? `Your messages will be revealed on <strong>${new Date(params.revealDate).toLocaleDateString()}</strong>.`
            : "Your messages are currently restricted by the administrator.";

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
    },

    /**
     * Tell staff their notes are ready to read. Throws if any batch fails.
     */
    async sendRevealEmails(params: {
        orgName: string;
        orgSlug: string;
        staff: { name: string; email: string; slug: string }[];
    }) {
        const messages = params.staff.map((person) => ({
            from: 'Workspace Gratitude <no-reply@appreciate.click>',
            to: person.email,
            subject: `💙 Your notes from ${params.orgName} are ready`,
            html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:40px 20px;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);">
        <tr><td style="padding:40px 32px;text-align:center;">
            <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 12px;">Hey ${escapeHtml(person.name)}, your notes are ready</h1>
            <p style="color:#999999;font-size:14px;margin:0 0 28px;">See what your colleagues at ${escapeHtml(params.orgName)} appreciate about you. Sign in with this email address to read them.</p>
            <a href="${APP_URL}/love/${params.orgSlug}/${person.slug}" style="display:inline-block;background-color:#3B82F6;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">Read My Notes</a>
        </td></tr>
    </table>
</body>
</html>`,
        }));

        // Resend accepts up to 100 emails per batch
        for (let i = 0; i < messages.length; i += 100) {
            const { error } = await resend.batch.send(messages.slice(i, i + 100));
            if (error) throw new Error(error.message);
        }
    }
};
