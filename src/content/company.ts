/**
 * Who provides Abide. These details appear in the Privacy Policy and Terms
 * (in the app and on the website). South African law (the ECT Act s43 and
 * POPIA s18) and Apple's licence terms require them.
 *
 * Anything still in «guillemets» must be filled in before release; a test
 * fails while any remain.
 */
export const COMPANY = {
  name: 'Elora Consulting (Pty) Ltd',
  legalStatus: 'a private company registered in South Africa',
  registrationNumber: '2025/808810/07',
  /** Directors (ECT Act s43(1)(f): "office bearers"). */
  directors: 'Chanel Cloete',
  /** Street address; also where legal notices may be served. */
  address: '4 Rush Street, Albertynshof, Kimberley, Northern Cape, 8301, South Africa',
  phone: '076 154 3842',
  email: 'eloraconsulting.chanel@gmail.com',
  /** leave empty if there's no website yet */
  website: '',
  /** POPIA Information Officer (by default the head of the company). */
  informationOfficer: 'Chanel Cloete',
  /** Where Supabase keeps Abide's database (Project Settings → General → Region). */
  dataRegion: 'Ireland, in the European Union (Amazon Web Services region eu-west-1)',
  /**
   * Who publishes Abide on the App Store and Google Play (the seller name the
   * stores show). Abide is still provided by the company above.
   */
  storePublisher: 'Elora Consulting (Pty) Ltd',
} as const;

/** One honest sentence about who publishes Abide in the app stores. */
/** True when the company itself is the seller the stores show. */
export const SELF_PUBLISHED = (COMPANY.storePublisher as string) === COMPANY.name;

/** Who the stores show as the seller, in one short phrase. */
export const PUBLISHER_SHORT = SELF_PUBLISHED
  ? `Published in the App Store and Google Play by ${COMPANY.name}.`
  : `Published in the App Store and Google Play by ${COMPANY.storePublisher} on behalf of ${COMPANY.name}.`;

export const PUBLISHER_LINE = SELF_PUBLISHED
  ? `Abide is published on the App Store and Google Play by ${COMPANY.name}, which provides Abide and is responsible for it and for your personal information.`
  : `Abide is published on the App Store and Google Play by ${COMPANY.storePublisher} on behalf of ${COMPANY.name}, so the stores show ${COMPANY.storePublisher} as the seller. ${COMPANY.name} provides Abide and is responsible for it and for your personal information.`;

/** The email shown in the app: the build setting if present, otherwise the company email. */
export const contactEmail = (fromEnv?: string) => (fromEnv && fromEnv.trim()) || COMPANY.email;

export const hasPlaceholders = (s: string) => /«[^»]*»/.test(s);
