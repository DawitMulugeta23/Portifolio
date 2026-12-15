export const PORTFOLIO_URL = "https://dawitmulugeta.pro.et/";
export const EMAIL_TITLE = "From Your Portfolio";
export const EMAIL_BRAND_LABEL = "DAWIT MULEGETA | PORTFOLIO";

export function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatMessageHtml(message = "") {
  const normalized = String(message).replace(/\r\n?/g, "\n").trim();
  if (!normalized) {
    return '<p style="margin:0;font-size:15px;line-height:1.72;color:#475569;">No message content provided.</p>';
  }

  return normalized
    .split(/\n{2,}/)
    .map((paragraph) => {
      const safeLines = escapeHtml(paragraph).replace(/\n/g, "<br />");
      return `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.72;color:#080D1C;word-break:break-word;">${safeLines}</p>`;
    })
    .join("")
    .replace(/margin:0 0 12px 0;([^>]*>[^<]*(?:<br \/>[^<]*)*<\/p>)$/, "margin:0;$1");
}

export function renderContactEmailHtml({
  name = "",
  email = "",
  subject = "Not provided",
  message = "",
  receivedAt = new Date(),
} = {}) {
  const safeName = escapeHtml(String(name).trim() || "Visitor");
  const cleanEmail = String(email).trim();
  const safeEmail = escapeHtml(cleanEmail);
  const cleanSubject = String(subject).trim() || "Not provided";
  const safeSubject = escapeHtml(cleanSubject);

  const formattedDate =
    receivedAt instanceof Date
      ? receivedAt.toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : escapeHtml(String(receivedAt || ""));

  const replyHref = cleanEmail
    ? `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent(`Re: ${cleanSubject}`)}`
    : `mailto:dawitmulugetas23@gmail.com`;

  const messageBlocks = formatMessageHtml(message);

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${EMAIL_TITLE}</title>
</head>
<body style="margin:0;padding:0;background-color:#080D1C;color:#080D1C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#080D1C" style="width:100%;background-color:#080D1C;background-image:radial-gradient(circle at 18% 0%,#1E293B 0%,#080D1C 62%);">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#FFFFFF" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #C4B5FD;box-shadow:0 22px 52px rgba(8,13,28,0.45);">
          <tr>
            <td bgcolor="#2563EB" style="padding:32px 32px 28px 32px;background-color:#2563EB;background-image:linear-gradient(135deg,#080D1C 0%,#2563EB 45%,#8B5CF6 78%,#22D3EE 100%);">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="padding-bottom:16px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" valign="middle" width="38" height="38" bgcolor="#080D1C" style="width:38px;height:38px;border-radius:10px;background-color:#080D1C;border:1.5px solid #22D3EE;font-size:14px;font-weight:700;color:#FFFFFF;text-align:center;">
                          DM
                        </td>
                        <td valign="middle" style="padding-left:12px;">
                          <span style="display:inline-block;padding:5px 11px;border-radius:999px;background-color:#080D1C;border:1px solid #C4B5FD;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#22D3EE;line-height:1.2;">${EMAIL_BRAND_LABEL}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td>
                    <h1 style="margin:0;font-size:28px;font-weight:800;line-height:1.2;letter-spacing:-0.02em;color:#FFFFFF;">${EMAIL_TITLE}</h1>
                    <p style="margin:8px 0 0 0;font-size:14px;line-height:1.55;color:#C4B5FD;">You received a direct contact inquiry submitted through your website.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td height="4" bgcolor="#22D3EE" style="height:4px;line-height:4px;font-size:1px;background-color:#22D3EE;background-image:linear-gradient(90deg,#22D3EE 0%,#2563EB 50%,#8B5CF6 100%);">&nbsp;</td>
          </tr>
          <tr>
            <td bgcolor="#FFFFFF" style="padding:28px 32px 14px 32px;background-color:#FFFFFF;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#F8FAFC" style="width:100%;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#2563EB;padding-bottom:10px;border-bottom:1px solid #E2E8F0;">Sender Information</div>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:10px;">
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 6px 0;font-size:12px;font-weight:700;color:#475569;">Full Name</td>
                        <td valign="top" style="padding:6px 0;font-size:14px;font-weight:700;color:#080D1C;word-break:break-word;">${safeName}</td>
                      </tr>
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 6px 0;font-size:12px;font-weight:700;color:#475569;">Email Address</td>
                        <td valign="top" style="padding:6px 0;font-size:14px;word-break:break-all;"><a href="mailto:${encodeURIComponent(cleanEmail)}" style="color:#2563EB;text-decoration:none;font-weight:600;">${safeEmail}</a></td>
                      </tr>
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 6px 0;font-size:12px;font-weight:700;color:#475569;">Subject</td>
                        <td valign="top" style="padding:6px 0;font-size:14px;font-weight:600;color:#080D1C;word-break:break-word;">${safeSubject}</td>
                      </tr>
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 2px 0;font-size:12px;font-weight:700;color:#475569;">Received</td>
                        <td valign="top" style="padding:6px 0 2px 0;font-size:13px;color:#334155;">${escapeHtml(formattedDate)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#FFFFFF" style="padding:10px 32px 26px 32px;background-color:#FFFFFF;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#FFFFFF" style="width:100%;background-color:#FFFFFF;border:1px solid #C4B5FD;border-left:4px solid #8B5CF6;border-radius:14px;">
                <tr>
                  <td style="padding:20px 22px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8B5CF6;margin-bottom:10px;">Message</div>
                    ${messageBlocks}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#FFFFFF" style="padding:0 32px 32px 32px;background-color:#FFFFFF;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-right:12px;">
                    <a href="${replyHref}" style="display:inline-block;padding:13px 24px;border-radius:999px;background-color:#2563EB;background-image:linear-gradient(135deg,#2563EB 0%,#8B5CF6 62%,#22D3EE 100%);color:#FFFFFF;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none;border:1px solid #2563EB;">Reply to Sender</a>
                  </td>
                  <td>
                    <a href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 22px;border-radius:999px;background-color:#FFFFFF;color:#080D1C;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none;border:1.5px solid #2563EB;">Visit My Portfolio</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#080D1C" style="padding:24px 32px;background-color:#080D1C;border-top:2px solid #22D3EE;">
              <div style="font-size:15px;font-weight:700;color:#FFFFFF;line-height:1.4;">Dawit Mulugeta</div>
              <div style="font-size:12px;color:#C4B5FD;line-height:1.55;padding-top:3px;">Full-Stack Developer &amp; Backend Engineer &bull; <a href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer" style="color:#22D3EE;text-decoration:none;font-weight:600;">dawitmulugeta.pro.et</a></div>
              <div style="font-size:12px;color:#94A3B8;line-height:1.5;padding-top:10px;">Thank you for connecting with me.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
