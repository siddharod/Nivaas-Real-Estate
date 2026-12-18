function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapEditorialLayout(title: string, preheader: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F7F4;color:#202321;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F7F4;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E8E5DF;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:28px 36px;border-bottom:1px solid #E8E5DF;background-color:#FFFFFF;">
              <span style="font-family:Georgia,serif;font-size:24px;font-weight:700;letter-spacing:0.06em;color:#202321;">NIVAAS</span>
              <span style="display:block;font-size:12px;color:#77766F;margin-top:4px;letter-spacing:0.04em;">Find a place. Find your space.</span>
            </td>
          </tr>
          <tr>
            <td style="padding:36px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 36px;background-color:#F8F7F4;border-top:1px solid #E8E5DF;font-size:12px;color:#77766F;line-height:1.6;">
              <p style="margin:0;">Nivaas Realty Marketplace &bull; Curated Residential &amp; Commercial Properties across India</p>
              <p style="margin:6px 0 0 0;">If you did not expect this email, you can safely ignore it.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildWelcomeEmail(params: {
  name: string;
  role: string;
  dashboardUrl: string;
}): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(params.name);
  const safeRole = escapeHtml(params.role);
  const safeUrl = escapeHtml(params.dashboardUrl);

  const html = wrapEditorialLayout(
    'Welcome to Nivaas',
    'Your Nivaas account is ready. Explore verified Indian homes and spaces.',
    `
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:26px;font-weight:600;color:#202321;">Welcome home, ${safeName}.</h1>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#202321;">
        Your <strong>${safeRole}</strong> account on Nivaas is now active. Discover verified apartments, villas, plots, and commercial spaces across India's premier neighbourhoods.
      </p>
      <p style="margin:0 0 28px 0;font-size:15px;line-height:1.7;color:#77766F;">
        Save your favourite homes, compare specifications side by side, and schedule private viewings directly with property owners and RERA-registered advisors.
      </p>
      <a href="${safeUrl}" style="display:inline-block;background-color:#A66A45;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;">Open Your Dashboard</a>
    `
  );

  const text = `Welcome to Nivaas, ${params.name}!\nYour ${params.role} account is now active.\nVisit your dashboard: ${params.dashboardUrl}`;

  return {
    subject: 'Welcome to Nivaas — Find a place. Find your space.',
    html,
    text,
  };
}

export function buildPasswordResetEmail(params: {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(params.name);
  const safeUrl = escapeHtml(params.resetUrl);

  const html = wrapEditorialLayout(
    'Reset Your Nivaas Password',
    'Use this secure link to reset your Nivaas password.',
    `
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#202321;">Reset your password</h1>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#202321;">
        Hi ${safeName}, we received a request to reset the password for your Nivaas account.
      </p>
      <p style="margin:0 0 24px 0;font-size:15px;line-height:1.7;color:#77766F;">
        This secure link will expire in <strong>${params.expiresInMinutes} minutes</strong>.
      </p>
      <a href="${safeUrl}" style="display:inline-block;background-color:#35483D;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;">Reset Password</a>
      <p style="margin:24px 0 0 0;font-size:12px;color:#77766F;word-break:break-all;">
        Or copy this link into your browser:<br />${safeUrl}
      </p>
    `
  );

  const text = `Hi ${params.name},\nReset your Nivaas password within ${params.expiresInMinutes} minutes:\n${params.resetUrl}`;

  return {
    subject: 'Reset your Nivaas password',
    html,
    text,
  };
}

export function buildAppointmentEmail(params: {
  recipientName: string;
  propertyTitle: string;
  localityCity: string;
  scheduledDate: string;
  timeSlot: string;
  statusLabel: 'Requested' | 'Confirmed' | 'Cancelled';
  note?: string;
}): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(params.recipientName);
  const safeTitle = escapeHtml(params.propertyTitle);
  const safeLocation = escapeHtml(params.localityCity);
  const safeDate = escapeHtml(params.scheduledDate);
  const safeSlot = escapeHtml(params.timeSlot);
  const safeStatus = escapeHtml(params.statusLabel);
  const safeNote = params.note ? escapeHtml(params.note) : '';

  const html = wrapEditorialLayout(
    `Viewing ${safeStatus}: ${safeTitle}`,
    `Your property viewing update for ${safeTitle}`,
    `
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#202321;">Viewing ${safeStatus}</h1>
      <p style="margin:0 0 18px 0;font-size:15px;line-height:1.7;color:#202321;">
        Hi ${safeName}, here are the details for your property viewing on Nivaas:
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F7F4;border:1px solid #E8E5DF;border-radius:8px;padding:16px;margin-bottom:20px;">
        <tr><td style="padding:6px 0;font-size:14px;"><strong>Property:</strong> ${safeTitle}</td></tr>
        <tr><td style="padding:6px 0;font-size:14px;"><strong>Location:</strong> ${safeLocation}</td></tr>
        <tr><td style="padding:6px 0;font-size:14px;"><strong>Date:</strong> ${safeDate}</td></tr>
        <tr><td style="padding:6px 0;font-size:14px;"><strong>Time Slot:</strong> ${safeSlot} IST</td></tr>
        <tr><td style="padding:6px 0;font-size:14px;"><strong>Status:</strong> ${safeStatus}</td></tr>
      </table>
      ${safeNote ? `<p style="margin:0;font-size:14px;color:#77766F;">Note: ${safeNote}</p>` : ''}
    `
  );

  const text = `Viewing ${params.statusLabel}: ${params.propertyTitle} (${params.localityCity}) on ${params.scheduledDate} at ${params.timeSlot} IST.`;

  return {
    subject: `Viewing ${params.statusLabel}: ${params.propertyTitle}`,
    html,
    text,
  };
}

export function buildListingStatusEmail(params: {
  ownerName: string;
  propertyTitle: string;
  status: string;
  moderationNotes?: string;
}): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(params.ownerName);
  const safeTitle = escapeHtml(params.propertyTitle);
  const safeStatus = escapeHtml(params.status);
  const safeNotes = params.moderationNotes ? escapeHtml(params.moderationNotes) : '';

  const html = wrapEditorialLayout(
    `Listing Status Update: ${safeTitle}`,
    `Your Nivaas listing status is now ${safeStatus}.`,
    `
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#202321;">Listing status updated</h1>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#202321;">
        Hi ${safeName}, the status of your property <strong>${safeTitle}</strong> has been updated to <strong style="text-transform:uppercase;">${safeStatus}</strong>.
      </p>
      ${safeNotes ? `<p style="margin:0;font-size:14px;color:#77766F;background:#F8F7F4;padding:12px 16px;border-radius:8px;border:1px solid #E8E5DF;">Reviewer note: ${safeNotes}</p>` : ''}
    `
  );

  const text = `Hi ${params.ownerName}, your listing "${params.propertyTitle}" is now ${params.status}.`;

  return {
    subject: `Nivaas Listing Update: ${params.propertyTitle}`,
    html,
    text,
  };
}

export function buildVerificationStatusEmail(params: {
  ownerName: string;
  propertyTitle: string;
  verificationStatus: 'verified' | 'rejected';
  rejectionReason?: string;
}): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(params.ownerName);
  const safeTitle = escapeHtml(params.propertyTitle);
  const isApproved = params.verificationStatus === 'verified';
  const safeReason = params.rejectionReason ? escapeHtml(params.rejectionReason) : '';

  const html = wrapEditorialLayout(
    `Property Verification ${isApproved ? 'Approved' : 'Update'}: ${safeTitle}`,
    `Nivaas property verification status update for ${safeTitle}`,
    `
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#202321;">
        Nivaas Verification ${isApproved ? 'Approved' : 'Requires Attention'}
      </h1>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#202321;">
        Hi ${safeName}, our verification review for <strong>${safeTitle}</strong> is complete.
      </p>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#202321;">
        Status: <strong style="color:${isApproved ? '#35483D' : '#A66A45'};">${isApproved ? 'NIVAAS VERIFIED' : 'REJECTED'}</strong>
      </p>
      ${safeReason ? `<p style="margin:0 0 16px 0;font-size:14px;color:#77766F;background:#F8F7F4;padding:12px 16px;border-radius:8px;border:1px solid #E8E5DF;">Reviewer note: ${safeReason}</p>` : ''}
      <p style="margin:0;font-size:12px;color:#77766F;">
        Note: Nivaas internal verification confirms document review on our platform and is separate from government RERA registration.
      </p>
    `
  );

  const text = `Hi ${params.ownerName}, Nivaas verification for "${params.propertyTitle}" is ${params.verificationStatus}.${params.rejectionReason ? ` Reason: ${params.rejectionReason}` : ''}`;

  return {
    subject: `Nivaas Verification ${isApproved ? 'Approved' : 'Update'}: ${params.propertyTitle}`,
    html,
    text,
  };
}

export function buildSavedSearchAlertEmail(params: {
  recipientName: string;
  searchName: string;
  propertyTitle: string;
  localityCity: string;
  priceFormatted: string;
  propertyUrl: string;
}): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(params.recipientName);
  const safeSearch = escapeHtml(params.searchName);
  const safeTitle = escapeHtml(params.propertyTitle);
  const safeLoc = escapeHtml(params.localityCity);
  const safePrice = escapeHtml(params.priceFormatted);
  const safeUrl = escapeHtml(params.propertyUrl);

  const html = wrapEditorialLayout(
    `New Match for "${safeSearch}"`,
    `${safeTitle} matches your saved search on Nivaas.`,
    `
      <h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#202321;">New property matching "${safeSearch}"</h1>
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#202321;">
        Hi ${safeName}, a newly published residence on Nivaas matches your saved search criteria:
      </p>
      <div style="background:#F8F7F4;border:1px solid #E8E5DF;border-radius:8px;padding:16px;margin-bottom:20px;">
        <p style="margin:0 0 6px 0;font-size:16px;font-weight:600;color:#202321;">${safeTitle}</p>
        <p style="margin:0 0 6px 0;font-size:14px;color:#77766F;">${safeLoc}</p>
        <p style="margin:0;font-size:15px;font-weight:700;color:#A66A45;">${safePrice}</p>
      </div>
      <a href="${safeUrl}" style="display:inline-block;background-color:#A66A45;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;">View Property</a>
    `
  );

  const text = `Hi ${params.recipientName}, "${params.propertyTitle}" (${params.localityCity}, ${params.priceFormatted}) matches your saved search "${params.searchName}". View: ${params.propertyUrl}`;

  return {
    subject: `Nivaas Alert: New match for "${params.searchName}"`,
    html,
    text,
  };
}
