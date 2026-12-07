import {
  RESUME_DOWNLOAD_NAME,
  RESUME_FILE_HREF,
  resumeData,
} from './resumeData';

const linkedInHref =
  resumeData.profile.socials.find((social) => social.type === 'linkedin')
    ?.href ?? '';

/** Copy and links for the back cover (the last page of the monograph). */
export const BACK_COVER = {
  eyebrow: 'End of Monograph',
  closingLine: 'Building systems that scale. Crafting experiences that matter.',
  name: resumeData.profile.name,
  /** QR target: the reader is already on the portfolio, so point at LinkedIn. */
  qrHref: linkedInHref,
  qrCaptionLead: 'Scan or click to connect on',
  /** Picked out with a gradient and a wave underline. */
  qrCaptionHighlight: 'LinkedIn',
  resumeHref: RESUME_FILE_HREF,
  resumeDownloadName: RESUME_DOWNLOAD_NAME,
  /** Small line at the foot of the back cover. */
  footer: 'Thank you for reading',
  location: 'Pune, India',
} as const;
