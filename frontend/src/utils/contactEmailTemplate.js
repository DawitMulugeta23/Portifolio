export const PORTFOLIO_URL = "https://dawitmulugeta.pro.et/";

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
    return '<p style="margin:0;font-size:15px;line-height:1.7;color:#94a3b8;">No message content provided.</p>';
  }

  return normalized
    .split(/\n{2,}/)
    .map((paragraph) => {
      const safeLines = escapeHtml(paragraph).replace(/\n/g, "<br />");
      return `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.7;color:#e2e8f0;word-break:break-word;">${safeLines}</p>`;
    })
    .join("")
    .replace(/margin:0 0 12px 0;([^>]*>[^<]*(?:<br \/>[^<]*)*<\/p>)$/, "margin:0;$1");
}

export function renderContactEmailHtml({
  name = "",
  email = "",
  subject = "New Portfolio Contact Message — Dawit Mulugeta",
  message = "",
  receivedAt = new Date(),
} = {}) {
  const safeName = escapeHtml(String(name).trim() || "Visitor");
  const cleanEmail = String(email).trim();
  const safeEmail = escapeHtml(cleanEmail);
  const cleanSubject = String(subject).trim() || "New Portfolio Contact Message — Dawit Mulugeta";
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
  <meta name="color-scheme" content="dark light" />
  <meta name="supported-color-schemes" content="dark light" />
  <title>You've Received a New Message! — Dawit Mulugeta</title>
</head>
<body style="margin:0;padding:0;background-color:#05070e;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#05070e" style="width:100%;background-color:#05070e;background-image:radial-gradient(circle at 20% 0%,#0f1a38 0%,#05070e 60%);">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#0b1120" style="max-width:600px;width:100%;background-color:#0b1120;border:1px solid #1e293b;border-radius:16px;overflow:hidden;box-shadow:0 20px 50px rgba(2,6,23,0.65);">
          <tr>
            <td height="4" bgcolor="#22d3ee" style="height:4px;line-height:4px;font-size:1px;background-color:#22d3ee;background-image:linear-gradient(90deg,#22d3ee 0%,#3b82f6 52%,#8b5cf6 100%);">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:32px 32px 24px 32px;border-bottom:1px solid #172036;background-color:#0b1120;background-image:linear-gradient(180deg,#0f172a 0%,#0b1120 100%);">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="padding-bottom:18px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" valign="middle" width="38" height="38" bgcolor="#111d3a" style="width:38px;height:38px;border-radius:10px;background-color:#111d3a;background-image:linear-gradient(135deg,#1d4ed8 0%,#7c3aed 100%);border:1px solid #38bdf8;font-size:14px;font-weight:700;color:#ffffff;text-align:center;">
                          DM
                        </td>
                        <td valign="middle" style="padding-left:12px;">
                          <div style="font-size:15px;font-weight:700;color:#f8fafc;line-height:1.2;">Dawit Mulugeta</div>
                          <div style="font-size:11px;font-weight:600;color:#22d3ee;letter-spacing:0.14em;text-transform:uppercase;margin-top:3px;line-height:1.2;">PORTFOLIO CONTACT</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td>
                    <h1 style="margin:0;font-size:25px;font-weight:700;line-height:1.25;color:#f8fafc;">You&#39;ve Received a New Message!</h1>
                    <p style="margin:8px 0 0 0;font-size:14px;line-height:1.55;color:#94a3b8;">A visitor submitted an inquiry through your portfolio contact form.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 12px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#0f172a" style="width:100%;background-color:#0f172a;border:1px solid #1e293b;border-radius:12px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#60a5fa;padding-bottom:12px;border-bottom:1px solid #1e293b;">Sender Details</div>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:12px;">
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 6px 0;font-size:12px;font-weight:600;color:#94a3b8;">Sender Name</td>
                        <td valign="top" style="padding:6px 0;font-size:14px;font-weight:600;color:#f8fafc;word-break:break-word;">${safeName}</td>
                      </tr>
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 6px 0;font-size:12px;font-weight:600;color:#94a3b8;">Email Address</td>
                        <td valign="top" style="padding:6px 0;font-size:14px;word-break:break-all;"><a href="mailto:${encodeURIComponent(cleanEmail)}" style="color:#38bdf8;text-decoration:none;font-weight:500;">${safeEmail}</a></td>
                      </tr>
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 6px 0;font-size:12px;font-weight:600;color:#94a3b8;">Subject</td>
                        <td valign="top" style="padding:6px 0;font-size:14px;font-weight:500;color:#e2e8f0;word-break:break-word;">${safeSubject}</td>
                      </tr>
                      <tr>
                        <td width="118" valign="top" style="width:118px;padding:6px 10px 2px 0;font-size:12px;font-weight:600;color:#94a3b8;">Received</td>
                        <td valign="top" style="padding:6px 0 2px 0;font-size:13px;color:#cbd5e1;">${escapeHtml(formattedDate)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 32px 24px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#070b16" style="width:100%;background-color:#070b16;border:1px solid #1e293b;border-left:3px solid #22d3ee;border-radius:12px;">
                <tr>
                  <td style="padding:20px 22px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#a78bfa;margin-bottom:10px;">Message</div>
                    ${messageBlocks}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 32px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-right:12px;">
                    <a href="${replyHref}" style="display:inline-block;padding:13px 22px;border-radius:999px;background-color:#2563eb;background-image:linear-gradient(135deg,#2563eb 0%,#7c3aed 100%);color:#ffffff;font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;border:1px solid #38bdf8;">Reply to Sender</a>
                  </td>
                  <td>
                    <a href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 22px;border-radius:999px;background-color:#0f172a;color:#e2e8f0;font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;border:1px solid #334155;">Visit My Portfolio</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#070b16" style="padding:22px 32px;background-color:#070b16;border-top:1px solid #172036;">
              <div style="font-size:14px;font-weight:700;color:#f8fafc;line-height:1.4;">Dawit Mulugeta</div>
              <div style="font-size:12px;color:#94a3b8;line-height:1.5;padding-top:2px;">Full-Stack Developer &amp; Backend Engineer &bull; <a href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;text-decoration:none;">dawitmulugeta.pro.et</a></div>
              <div style="font-size:12px;color:#64748b;line-height:1.5;padding-top:10px;">Thank you for connecting with me.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
