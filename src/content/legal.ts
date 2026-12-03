/**
 * Terms of Use and Privacy Policy. This file is the one source for both: the
 * app shows them (app/legal/[doc].tsx) and the website copy is generated from
 * them, so the two always match.
 *
 * Written to cover South Africa's POPIA, ECT Act and Consumer Protection Act,
 * Apple's App Store and licence requirements, Google Play's User Data and
 * account-deletion policies, and GDPR-style rights for users abroad. Have a
 * South African attorney review before launch; this is not legal advice.
 */
import { COMPANY, contactEmail, PUBLISHER_LINE, SELF_PUBLISHED } from './company';

export type LegalBlock = { h: string; id?: string } | { p: string } | { list: string[] };

export interface LegalDoc {
  title: string;
  updated: string;
  blocks: LegalBlock[];
}

export const LEGAL_UPDATED = '26 November 2026';
export { COMPANY };

const PRICES = 'R100 a month, R550 every 6 months (R91.67 a month) or R1,020 a year (R85 a month). For the first 2 weeks after launch, launch prices apply: R90 a month, R400 every 6 months or R750 a year. If you subscribe in those 2 weeks, you keep the launch price for 12 months from the day you subscribe while your subscription continues on the same plan; if you switch to a different plan after those 2 weeks, the store charges that plan’s current price. After the 12 months, renewals are at the then-current price and the store tells you before it changes. If you cancel and later subscribe again, the current price applies';

function whoWeAre(email: string): string[] {
  return [
    `Name: ${COMPANY.name}, ${COMPANY.legalStatus}`,
    `Registration number: ${COMPANY.registrationNumber}`,
    `Director: ${COMPANY.directors}`,
    `Registered address, for written legal notices only: ${COMPANY.address}. This is not an office and is not open to visitors; please contact us by email or phone.`,
    `Phone: ${COMPANY.phone}`,
    `Email: ${email}`,
    ...(COMPANY.website ? [`Website: ${COMPANY.website}`] : []),
    SELF_PUBLISHED ? `App Store and Google Play publisher: ${COMPANY.name}` : `App Store and Google Play publisher: ${COMPANY.storePublisher}, on behalf of ${COMPANY.name}`,
  ];
}

export function privacyPolicy(envEmail = ''): LegalDoc {
  const email = contactEmail(envEmail);
  return {
    title: 'Privacy Policy',
    updated: LEGAL_UPDATED,
    blocks: [
      { p: `This policy explains what personal information Abide collects, why, who it is shared with, how long it is kept, and the choices and rights you have. It applies to the Abide app and its website. Abide is provided by ${COMPANY.name} ("we", "us"). ${PUBLISHER_LINE} Please read it together with our Terms of Use.` },

      { h: 'The short version', id: 'summary' },
      {
        list: [
          'Only your email address, a password and your date of birth are required. Everything else you log is your choice.',
          'Abide is for people aged 16 and older. If you’re 16 or 17, a parent or guardian gives permission, and partner sharing stays off until you’re 18.',
          'What you log about your body and your faith is special personal information. We use it only to provide Abide to you, with your consent.',
          'We never sell your information, show ads, or use it for advertising or tracking.',
          'Your partner sees only the items you choose, and only after you invite them.',
          'You can download a copy of your data, delete parts of it, or delete your whole account in the app at any time.',
        ],
      },

      { h: '1. Who we are', id: 'who-we-are' },
      { p: `We are the "responsible party" for your personal information under South Africa’s Protection of Personal Information Act, 2013 (POPIA), and the "controller" under data-protection laws such as the GDPR.` },
      { list: whoWeAre(email) },
      { p: `Information Officer: ${COMPANY.informationOfficer}, who you can reach at ${email} about anything in this policy.` },

      { h: '2. What Abide is, and is not', id: 'what-abide-is' },
      { p: 'Abide is a Christ-centred cycle and wellbeing journal. It is not a medical device, does not diagnose or treat any condition, and is not a method of contraception. Predictions are estimates calculated from what you log.' },

      { h: '3. Information we collect', id: 'what-we-collect' },
      { p: 'We collect information you give us in the app. We do not buy information about you or collect it from other companies, except for the purchase records the app stores send us when you subscribe.' },
      {
        list: [
          'Account details (required): your email address, a password and your date of birth. We use your date of birth only to apply our age rules (section 14); it is kept with your account and never shown to anyone else, including a partner. The password is stored only as a secure, one-way hash by our sign-in provider; we can never see it. Our sign-in provider also records when you sign in and the internet (IP) address used, to keep your account secure.',
          'Parent or guardian permission (only if you are 16 or 17): your parent or guardian’s name and email address, whether they are your parent or legal guardian, the date and time they gave permission, and which version of this policy they agreed to.',
          'Profile (optional): your first name, cycle length, period length and the start of your last period, your relationship stage (single, dating, engaged or married), your Bible translation, and whether you use Abide to track your own cycle or to support a partner.',
          'Life stage (optional): if you choose a season, your pregnancy due date; your baby’s birth date and after-birth check-ins (mood, sleep, bleeding, feeding and whether you had support); or, for menopause, your birth year and, if you choose, the age your mother reached menopause.',
          'Daily logs (optional): period days and flow, symptoms, moods, notes, and endometriosis or PCOS symptoms if you turn that support on.',
          'Faith and reflections (optional): soul check-ins (how close, peaceful and prayerful you felt), your prayer journal, prayer requests and answered prayers, saved verses and songs, reading-plan progress, and which songs Abide has suggested to you (so it doesn’t repeat them).',
          'Partner sharing (only if you turn it on): the link between your account and your partner’s, the items you choose to share, a summary of only those items for your partner to see (which can include your period days and the dates you logged something, if you share your calendar, and your theme colours), the pokes, hugs, prayers and compliments you send each other (with their words and times, kept until either of you deletes your account), the times we let your partner know you checked in, and, to stop guessing, a record of attempts to enter invite codes. Invite codes are stored only in scrambled (hashed) form and expire after 24 hours.',
          'Imported history (only if you choose): periods, symptoms, moods and notes from a Flo or Clue export file you select. The file is read on your phone, and only the days it contains are saved. Abide never imports sex, contraception or medication entries.',
          'Subscription records: your plan, whether you are in a free trial, start, renewal and end dates, the store, product and price charged, and purchase events sent by the store. We never receive your card or bank details.',
          'If you turn on updates or notifications for pokes and compliments: your phone’s push-notification address, your quiet hours and your time zone, so we can send the short notes allowed.',
          'Technical information: our service providers record basic technical details, such as IP address, device and operating system type, app version and error reports, to run the service securely.',
        ],
      },
      { p: 'If you don’t give your email, a password and your date of birth (and, if you’re under 18, a parent or guardian’s permission), you can’t create an account. Everything else is voluntary; if you leave it out, the related features simply won’t be personalised.' },

      { h: '4. Health and faith information', id: 'special-information' },
      { p: 'Information about your health (including your cycle, symptoms, pregnancy and menopause) and your religious beliefs is "special personal information" under POPIA (and "special category data" under the GDPR). We process it only because you consent: when you create your account you confirm that Abide may store the health and faith details you choose to log. If you are under 18, your parent or guardian also gives this consent. We use it only to provide Abide to you. You can withdraw your consent at any time by deleting that information or your account (see section 11). Withdrawing consent doesn’t affect what was done before.' },

      { h: '5. Kept only on your phone', id: 'on-your-phone' },
      { p: 'Some things never leave your phone: your app-lock choice; your PIN (kept only as a protected fingerprint in your phone’s secure storage, never the PIN itself); your Face ID or fingerprint setting; your reminder times and choices; and your custom themes. Your reminders and daily notes are created on your phone from what you log. The home-screen widget shows only a Bible verse, never your cycle or health details. When you share a verse as an image, only that image is shared, through your phone’s own share options.' },
      { p: 'We do not collect your location, contacts, photos, microphone, advertising identifier or biometric data. If you use Face ID or a fingerprint, your phone checks it and Abide only learns whether it succeeded.' },

      { h: '6. How we use your information', id: 'how-we-use' },
      {
        list: [
          'To provide Abide: your calendar, predictions, guidance, Scripture, prayers and reflections, and to keep your account working on any device you sign in on (because you asked for the service, and with your consent for health and faith details).',
          'To share what you choose with your partner, to deliver pokes, hugs, prayers and compliments between you, and, when you log something you share with your partner, to send the short “checked in” note (on unless you turn it off). Notifications contain a first name and the kind of message (for example “sent you a hug”), never your cycle, symptoms, mood or the words of a compliment.',
          'To manage your subscription and free trial, and to remind you before a trial ends or a plan renews.',
          'To send account emails you need, such as confirming your email address or resetting your password.',
          'To apply our age rules: to check you are 16 or older, keep a record of a parent or guardian’s permission for anyone under 18, keep partner sharing to adults, and show relationship guidance suited to your age.',
          'To keep Abide secure, prevent abuse (for example, limiting invite-code attempts), fix problems, and comply with the law.',
        ],
      },
      { p: 'Predictions and personalised content are worked out automatically from what you log. They never have legal effects or decide anything significant about you, and you can always ignore them. We don’t send marketing emails or messages unless you have agreed to receive them.' },

      { h: '7. What we never do', id: 'never' },
      {
        list: [
          'We don’t sell or rent your personal information.',
          'We don’t show ads, and we don’t use or share your information for advertising, profiling or tracking across apps and websites.',
          'We don’t share your logs with churches, employers, insurers, advertisers or data brokers.',
          'We don’t use your journal, prayers or health logs to train artificial-intelligence models.',
        ],
      },

      { h: '8. Who we share it with', id: 'sharing' },
      { p: 'We share personal information only as follows. Our service providers (called "operators" in POPIA) may process it only on our instructions, under written agreements that require them to keep it confidential and secure.' },
      {
        list: [
          `Supabase, Inc. (USA), which hosts our database, sign-in and server functions on Amazon Web Services. Your account and everything you log is stored in ${COMPANY.dataRegion}. It also sends our account emails.`,
          'RevenueCat, Inc. (USA), which manages subscriptions. It receives your account ID (a random code, not your name or email), your purchase records, and basic device details such as operating system, app version and country.',
          'Apple and Google, which process subscription payments under their own privacy policies. We never see your card details.',
          'Sentry (Functional Software, Inc., USA), which receives crash reports when Abide stops working: the error, the app version and basic device details such as model and operating system. Crash reports contain no name, email, account ID or anything you log.',
          'Expo (650 Industries, Inc., USA), which delivers app updates (it receives basic device details such as app version and operating system) and, with Apple Push Notification service and Google Firebase Cloud Messaging, the optional partner notifications (they receive the push address and the short notification text).',
          'Bible text providers (API.Bible and Crossway for the ESV), only if a licensed translation is offered. Our server asks them for a Bible passage; they receive the verse reference, never your personal information.',
          'Your partner, only if you are both 18 or older, only if you invite them, and only the items you choose: life stage, cycle ring and phase, calendar (period days, predictions and the days you logged, not what you logged), fertile window and ovulation, today’s cycle guide, today’s mood, today’s symptoms, prayer requests you mark as shared, and your theme colours. Pokes, hugs, prayers and compliments are seen by the two of you only. They never see your journal, notes, private prayers or full history.',
          'Authorities or others when the law requires it, to protect someone’s life or safety, or to establish or defend legal claims.',
          'A buyer or successor, if Abide or our company is sold or reorganised. We will tell you before your information is transferred, and this policy will continue to protect it.',
        ],
      },

      { h: '9. Information stored outside South Africa', id: 'transfers' },
      { p: 'Our providers store and process information outside South Africa: your account and logs are kept in Ireland, in the European Union, and some providers (RevenueCat, Sentry and Expo) are in the United States. As section 72 of POPIA requires, we only use providers that are bound by data-protection laws or written agreements that give your information protection substantially similar to POPIA (such as standard data-protection clauses). By using Abide you also consent to these transfers.' },

      { h: '10. How long we keep it', id: 'retention' },
      {
        list: [
          'Your account and logs: for as long as you have an account, unless you delete them sooner.',
          'Partner invite codes: 24 hours, or until used. Partner links: until either of you unlinks or deletes your account. Pokes and compliments: until the sender or the receiver deletes their account.',
          'Date of birth and any parent or guardian permission record: for as long as you have an account, so we can show the permission was given. Both are deleted with your account.',
          'When you delete your account: everything listed in section 3 is deleted from our live database straight away, including your partner link, subscription records with us and your RevenueCat customer record. Copies in our providers’ encrypted backups are erased within 30 days.',
          'Records we must keep by law: payment and tax records are kept by Apple and Google under their own policies. If we need to keep a record of a request you made (for example, a deletion request) to show we handled it, we keep only that, for as long as the law requires.',
          'Exported files you save are yours; we don’t keep a copy.',
        ],
      },

      { h: '11. Your rights and choices', id: 'your-rights' },
      { p: 'You have the right to:' },
      {
        list: [
          'Access your information: Me → Privacy and your data → Get a copy (a complete file, or your days as a spreadsheet). You can also ask us what information we hold and who it has been shared with.',
          'Correct it: edit any day, prayer or setting in the app, or ask us.',
          'Delete part of it: Me → Privacy and your data → Delete parts of your data (journal and notes, soul check-ins, prayer requests, saved items, or all day history).',
          'Delete all of it: Me → Privacy and your data → Delete my account (see section 12).',
          'Withdraw consent and stop sharing: turn off partner sharing or any shared item, unlink your partner, or delete what you’ve logged.',
          'Object to processing, and not to be subject to decisions made only by automated means that significantly affect you.',
          'Take your data elsewhere: the export is in common formats (JSON and CSV).',
          'Complain to the Information Regulator if you believe we’ve mishandled your information (see section 18).',
        ],
      },
      { p: `To use any right the app doesn’t cover, email ${email} from the email address on your account. We may ask you to confirm it’s you. If you are under 18, your parent or guardian can also use these rights for you, by emailing us from the address they gave when they agreed. We will respond within 30 days and won’t charge you, except where the law allows a fee for a formal access request (our PAIA manual explains this).` },

      { h: '12. Deleting your account', id: 'delete-account' },
      { p: 'In the app: open Abide, go to Me → Privacy and your data → Delete my account, confirm it’s you, and type DELETE. Your account and all its data are deleted straight away.' },
      { p: `Without the app: email ${email} from the email address on your account with the subject "Delete my Abide account". We will confirm it’s you, delete your account and data within 7 days, and email you when it’s done.` },
      { p: 'What is deleted: your account and everything in section 3 (logs, reflections, prayers, profile, partner link and shares, subscription records with us and your RevenueCat customer record). What is kept: only what section 10 says we must keep. Deleting your account does not cancel a subscription; please cancel it first in your App Store or Google Play subscription settings so you are not charged again.' },

      { h: '13. Security', id: 'security' },
      { p: 'All connections are encrypted, and your information is encrypted at rest by our database provider. Database rules allow each account to read only its own information (and a partner only the items shared with them). On your phone, your sign-in session is stored encrypted; you can add an app lock (an Abide PIN, or Face ID with your phone’s passcode) that hides Abide in the app switcher and locks it after the time you choose; wrong PIN attempts are limited; exporting or deleting data asks you to confirm it’s you; and you can sign out of every other device from Privacy and your data. Only a small number of authorised people can access the database, for support and maintenance, and only when needed.' },
      { p: 'No system is perfectly secure. If we believe your personal information has been accessed or acquired by someone without authority, we will tell you and the Information Regulator as soon as reasonably possible, as POPIA requires.' },

      { h: '14. Children and teenagers', id: 'children' },
      {
        list: [
          'Abide is for people aged 16 and older. Everyone gives their date of birth when they create an account, and anyone younger than 16 can’t create one. We don’t knowingly collect information from children under 16. If we learn that someone under 16 has an account, we delete it.',
          'South African law treats anyone under 18 as a child. If you are 16 or 17, your parent or legal guardian must give permission before your account is created. They read what Abide is, give their name and email address, and confirm that they agree to you using Abide and to Abide storing the health and faith details you choose to log. We keep a record of that permission.',
          'For everyone under 18, partner sharing is switched off, even with Premium, and relationship guidance is limited to the single and dating stages. Abide never shows ads to anyone.',
          'Your parent or guardian can ask us to see, correct or delete your information, or withdraw their permission at any time. If they withdraw it, we delete your account.',
          'When you turn 18, partner sharing becomes available to you, and you can manage your own account and consent.',
        ],
      },
      { p: `If you’re a parent or guardian and you believe your child is using Abide without your permission, or is under 16, please email ${email}. We will check and, where needed, delete the account.` },

      { h: '15. If you are a partner', id: 'partners' },
      { p: 'Partners must be 18 or older. If you use Abide to support a partner, we keep your account (email, password hash and first name), the link to your partner, your reminder choices (on your phone) and, if you turn on updates, your push address, quiet hours and time zone. You can see only what your partner chooses to share, and only while you are linked. Pokes, hugs, prayers and compliments you send are stored so you both can see them; if you turn on notifications for them, we keep your push address, quiet hours and time zone. Your account and your partner’s are separate: deleting one does not delete the other, but it does end the link.' },

      { h: '16. If you live outside South Africa', id: 'outside-south-africa' },
      { p: 'Wherever you live, you have the rights in section 11. If the GDPR (EU) or UK GDPR applies to you, our legal bases are: performing our agreement with you (to provide Abide), your explicit consent (for health and faith information and partner sharing), our legitimate interests (security and preventing abuse) and legal obligations. You may also ask us to restrict processing, and you can complain to your local data-protection authority.' },
      { p: 'If you live in the United States: we do not sell or share your personal information (including consumer health data) for targeted advertising, and we do not use it for anything other than providing Abide to you. You may request access to or deletion of your information as described above, and you may appeal our decision on a request by replying to our response.' },

      { h: '17. Changes to this policy', id: 'changes' },
      { p: 'If we make a significant change, we will tell you in the app before it takes effect, and ask for your consent again where the law requires. The date at the top shows when this policy last changed.' },

      { h: '18. Contact us or complain', id: 'contact' },
      { p: `Questions, requests or complaints: ${COMPANY.informationOfficer}, Information Officer, ${COMPANY.name}; ${email}; ${COMPANY.phone}. Written legal notices may be delivered to our registered address: ${COMPANY.address}.` },
      { p: 'You may also complain to the Information Regulator (South Africa): Woodmead North Office Park, 54 Maxwell Drive, Woodmead, Johannesburg, 2191; enquiries@inforegulator.org.za; 010 023 5200; inforegulator.org.za/complaints.' },
    ],
  };
}

export function termsOfUse(envEmail = ''): LegalDoc {
  const email = contactEmail(envEmail);
  return {
    title: 'Terms of Use',
    updated: LEGAL_UPDATED,
    blocks: [
      { p: `These terms are an agreement between you and ${COMPANY.name} ("we", "us"), the provider of Abide. ${PUBLISHER_LINE} By creating an account or using Abide you agree to them. Please read them with our Privacy Policy. You can read, save and print these terms at any time in Me → About Abide and on our website.` },

      { h: '1. About us', id: 'about-us' },
      { list: whoWeAre(email) },

      { h: '2. Who may use Abide', id: 'eligibility' },
      { p: 'You must be 16 or older to use Abide. If you are 16 or 17, you may use Abide only with the permission of your parent or legal guardian, given when you create your account; by giving it, they agree to these terms for you and accept responsibility for your use of Abide. Partner sharing is only for people aged 18 and older. Each account is for one person.' },

      { h: '3. Not medical advice', id: 'not-medical-advice' },
      { p: 'Abide is a journal and tracking tool. It does not diagnose, treat, cure or prevent any condition and is not a medical device. Cycle, ovulation and fertile-day predictions are estimates and must not be relied on for contraception or to become pregnant. Guidance about pregnancy, after birth, menopause, endometriosis, PCOS, mood and symptoms is general information, not a substitute for your doctor, midwife or other health professional. If symptoms are severe, sudden or getting worse, see a doctor. In an emergency, contact emergency services straight away; Abide’s "Need help now?" contacts are always free.' },

      { h: '4. Faith content', id: 'faith-content' },
      { p: 'Devotionals, prayers, Scripture and encouragement reflect a Christian perspective and are offered for reflection. They are not counselling, therapy or pastoral care.' },

      { h: '5. Your account', id: 'your-account' },
      { p: 'Give accurate details, keep your password and PIN private, and don’t let others use your account. You are responsible for activity on your account. Tell us straight away if you think someone else has used it.' },

      { h: '6. Your content', id: 'your-content' },
      { p: 'What you log belongs to you. You give us permission to store and process it only to provide Abide to you, as the Privacy Policy explains. You can export or delete it at any time. If you send us suggestions, we may use them to improve Abide without owing you anything.' },

      { h: '7. Partner sharing', id: 'partner-sharing' },
      { p: 'Partner sharing is for adults: both of you must be 18 or older. You decide whether to invite a partner and which items they can see, and you can change this or unlink at any time. Only invite someone you trust. If you are the partner, use what is shared only to support the person who shared it, and don’t copy it or show it to anyone else.' },

      { h: '8. Abide Free and Abide Premium', id: 'premium' },
      {
        list: [
          'Abide Free includes period tracking and predictions, the cycle calendar, logging periods, symptoms and moods, period reminders, the app lock, food ideas for each cycle phase and today’s workout, body, mood and symptom guides, the daily cycle guide, the Berean Standard Bible, and general pregnancy, after-birth, menopause, endometriosis and PCOS information with your endometriosis and PCOS summaries. Safety and urgent-help information is free for everyone.',
          'Abide Premium includes everything else, such as the daily message, the weekly articles, food for how you feel, the full library of moves, tips for every season, the daily Bible verse and other translations, encouragement and prayers, prayer requests and journal, devotionals, reading plans, the Premium parts of Your Space, worship songs, Steady my heart, life-stage personalisation, relationship guidance, sharing with your partner, insights and custom themes. Features may be improved or changed over time.',
          `Prices: ${PRICES}, charged in rand by Apple or Google, including any VAT they charge. The store shows the exact price before you confirm. You pay through your Apple or Google account using the payment methods they accept.`,
          'If you are under 18, please ask your parent or guardian before subscribing. Purchases go through your Apple or Google account, including any family settings that ask a parent to approve them.',
          'Free trial: each plan starts with a 7-day free trial if you’re eligible (usually once per store account). If you don’t cancel at least 24 hours before the trial ends, the store charges the plan’s price and the subscription continues. Abide reminds you before your trial ends. If you cancel during the trial, you won’t be charged.',
          'Automatic renewal: your plan renews automatically for the same period at the then-current price, and the store charges your account within 24 hours before each renewal, until you cancel. There is no minimum term beyond the period you choose.',
          'Cancelling: cancel at any time in your App Store or Google Play subscription settings (Abide links there from Me → Subscription), at least 24 hours before renewal to avoid the next charge. Premium continues to the end of the period you paid for, then Abide returns to the free version. Nothing you logged is lost. Deleting the app or your account does not cancel a subscription.',
          'Switching plans: switch in your store’s subscription settings or in Abide; the store applies the change and its timing.',
          'Premium starts as soon as you subscribe. Because the service begins immediately with your agreement, the 7-day cooling-off period in section 44 of the Electronic Communications and Transactions Act does not apply (section 42(2)(d)); the free trial lets you try Premium before paying.',
          'Refunds are handled by Apple or Google under their refund policies; you can request one through them. Nothing in these terms limits rights you have under the Consumer Protection Act, the Electronic Communications and Transactions Act or other law.',
          'Your purchase records and receipts are available in your Apple or Google account, and your current plan is shown in Me → Subscription.',
          'Price changes: we may change our prices in the future, including the prices of plans, trials and offers. A new price never applies to a period you have already paid for. If the price of your plan goes up, Apple or Google tells you before your next renewal, as their rules require, and you can cancel before the new price applies. New prices for new subscribers apply from the day they are shown in Abide or the store.',
        ],
      },

      { h: '9. Acceptable use', id: 'acceptable-use' },
      { p: 'Don’t misuse Abide. In particular, don’t try to access other people’s accounts or data, interfere with the service or its security, use it to harass or harm anyone, copy, scrape or resell its content, or reverse-engineer the app except where the law allows it.' },

      { h: '10. Content and intellectual property', id: 'intellectual-property' },
      { p: 'Abide, its design and its written content (devotionals, guides, encouragement and articles) belong to us or our licensors. We give you a personal, non-transferable, revocable licence to use the app for your own, non-commercial use on devices you own or control, under these terms and the rules of the store you downloaded it from. Public-domain Bible translations are included free; copyrighted translations are shown only under licence from their publishers. Worship songs are listed by title and artist only and belong to their writers and publishers.' },

      { h: '11. Other services', id: 'other-services' },
      { p: 'Abide may open other services, such as your phone app when you call a helpline, your email app, or your store’s subscription settings. We are not responsible for their content or practices. You must also follow any terms that apply to them, including your mobile network agreement.' },

      { h: '12. Availability and changes', id: 'availability' },
      { p: 'We work to keep Abide available, accurate and secure, but can’t promise it will always be uninterrupted or error-free. We may improve, change or stop features. If we stop providing Abide altogether, we will give you reasonable notice and time to export your data.' },

      { h: '13. Liability', id: 'liability' },
      { p: 'Abide is provided with reasonable care and skill. To the extent the law allows, we are not liable for indirect or consequential loss, or for decisions made by relying on predictions or general guidance in Abide. If we are found liable to you for anything else, our liability is limited to the amount you paid for Abide in the 12 months before the claim. Nothing in these terms limits or excludes liability that cannot be limited or excluded by law, including under the Consumer Protection Act, or for gross negligence or fraud.' },

      { h: '14. Suspending or ending your account', id: 'ending' },
      { p: 'You can stop using Abide and delete your account at any time in Me → Privacy and your data. We may suspend or close an account that seriously or repeatedly breaks these terms, after telling you why and giving you a chance to fix it where we reasonably can. If we close your account without good reason, we will refund any unused part of a subscription you paid for.' },

      { h: '15. Complaints and disputes', id: 'disputes' },
      { p: `If you’re unhappy, please contact us first at ${email} so we can try to put it right; we aim to reply within 5 working days. If we can’t resolve it, you may approach the Consumer Goods and Services Ombud (cgso.org.za) or the National Consumer Commission, or another forum the law allows.` },

      { h: '16. Law', id: 'law' },
      { p: 'These terms are governed by the laws of the Republic of South Africa. Subject to your rights as a consumer, the South African courts have jurisdiction. If you live elsewhere, you keep the protection of any mandatory consumer laws where you live.' },

      { h: '17. Apple and Google', id: 'app-stores' },
      {
        list: [
          'These terms are between you and us, not Apple or Google. We, not Apple or Google, are responsible for Abide and its content, maintenance and support.',
          'Apple and Google have no obligation to provide maintenance or support for Abide. If Abide does not meet any applicable warranty, you may notify Apple, and Apple will refund the purchase price (if any); to the extent the law allows, Apple has no other warranty obligation.',
          'We, not Apple or Google, are responsible for handling any claims about Abide, including product liability, failure to meet legal or regulatory requirements, consumer-protection or privacy claims, and claims that Abide infringes someone else’s intellectual property.',
          'You confirm that you are not located in a country subject to a United States government embargo or designated as a "terrorist supporting" country, and that you are not on any United States government list of prohibited or restricted parties.',
          'Apple and its subsidiaries are third-party beneficiaries of these terms. Once you accept them, Apple may enforce them against you.',
          'Your use of Abide must also follow the usage rules of the store you downloaded it from.',
        ],
      },

      { h: '18. Changes to these terms', id: 'changes' },
      { p: 'We may update these terms, for example when we add features or the law changes. We will tell you in the app at least 14 days before significant changes take effect. If you don’t agree, you can cancel your subscription and delete your account before then.' },

      { h: '19. General', id: 'general' },
      { p: 'These terms and the Privacy Policy are the whole agreement between you and us about Abide. If any part is found unenforceable, the rest still applies. If we don’t enforce a right straight away, we can still enforce it later. You may not transfer your rights under these terms; we may transfer ours to a company that takes over Abide, without reducing your rights. Legal notices to us must be delivered to our address in section 1; we may send notices to you by email or in the app.' },

      { h: '20. Contact', id: 'contact' },
      { p: `${COMPANY.name}. Email ${email}, phone ${COMPANY.phone}. Written legal notices may be delivered to our registered address: ${COMPANY.address} (not open to visitors).` },
    ],
  };
}
