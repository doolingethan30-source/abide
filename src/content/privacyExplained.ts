/**
 * "Abide privacy explained": the short, friendly version of the Privacy
 * Policy, shown in Me → Privacy and your data. Everything here must stay true
 * to src/content/legal.ts; a test checks the key promises match.
 */
import type { IconName } from '@/components/Icon';

export type ExplainBlock = { p: string } | { list: string[] };

export interface ExplainAction {
  label: string;
  /** an app route, or "privacy-policy" for the full policy */
  to: '/settings/privacy' | '/settings/security' | '/settings/notifications' | '/partner' | 'privacy-policy';
}

export interface ExplainCard {
  id: string;
  icon: IconName;
  title: string;
  blocks: ExplainBlock[];
  /** "What you can do" */
  youCan: string;
  actions: ExplainAction[];
}

export interface ExplainQuestion {
  q: string;
  blocks: ExplainBlock[];
  actions?: ExplainAction[];
}

export const HERO = {
  title: 'Abide privacy explained',
  lead: 'What you log is between you and God. Here’s what you need to know:',
  promises: ['We never sell your data.', 'No ads and no tracking, ever.', 'You can delete your data at any time.'],
};

export const CARDS: ExplainCard[] = [
  {
    id: 'control',
    icon: 'key',
    title: 'You control your data',
    blocks: [
      { p: 'Whatever you log belongs to you, not us. You can see it, change it, download it or delete it at any time, wherever you live.' },
      { p: 'Abide doesn’t sell your data, and never will. We don’t show ads, and we never share your health or faith details for advertising. Abide is paid for by the people who choose Premium.' },
    ],
    youCan: 'Download a copy of everything, or delete some or all of it, in Privacy and your data.',
    actions: [{ label: 'Privacy and your data', to: '/settings/privacy' }],
  },
  {
    id: 'protect',
    icon: 'shield',
    title: 'We protect your privacy',
    blocks: [
      { p: 'Your privacy is built into how Abide works.' },
      { p: 'Everything you log is encrypted on its way to our servers and while it’s stored. Our database only lets your account read your information, and a partner only the few things you choose to share.' },
      { p: 'On your phone, your PIN never leaves the device, Abide can hide itself in the app switcher and lock when you step away, and downloading or deleting your data always asks you to confirm it’s really you.' },
    ],
    youCan: 'Lock Abide with a PIN or Face ID, and choose how quickly it locks again. Then rest easy: your journal is yours alone.',
    actions: [{ label: 'Set up app lock', to: '/settings/security' }],
  },
  {
    id: 'share',
    icon: 'edit-3',
    title: 'You choose what to share',
    blocks: [
      { p: 'We only ask for what Abide needs. To create an account you need just an email address, a password and your date of birth. Everything else is up to you.' },
      { p: 'What you log is used to give you predictions, guidance, Scripture and encouragement for where you are. Because it’s about your health and your faith, we only keep it with your consent, and you can take that back at any time.' },
      { p: 'Your partner sees nothing unless you invite them, and then only what you pick, item by item: your cycle ring, calendar, today’s guide, mood and more. Partner sharing is for people aged 18 and older.' },
    ],
    youCan: 'Keep notifications discreet, so your lock screen never mentions your cycle, and choose exactly what your partner can see.',
    actions: [
      { label: 'Customise your notifications', to: '/settings/notifications' },
      { label: 'Partner sharing', to: '/partner' },
    ],
  },
];

export function questions(email: string): ExplainQuestion[] {
  return [
    {
      q: 'Is my data safe with Abide?',
      blocks: [
        { p: 'Yes. Here’s why:' },
        {
          list: [
            'We never sell your data or show ads.',
            'Your data is encrypted while it travels and while it’s stored.',
            'Only your account can read what you log.',
            'You can lock Abide with a PIN or Face ID.',
          ],
        },
        { p: 'No system can promise to be perfect, so if something ever went wrong, we would tell you, and South Africa’s Information Regulator, as quickly as we can.' },
      ],
    },
    {
      q: 'Does Abide sell my data?',
      blocks: [
        { p: 'No. Abide does not, and never will, sell your data.' },
        { p: 'We don’t show ads or use your information for advertising. Abide is paid for by Premium subscriptions.' },
      ],
    },
    {
      q: 'What data does Abide have about me, and how is it used?',
      blocks: [
        { p: 'Only what you choose to give us: your email address, your date of birth, and whatever you log, such as period dates, symptoms, moods, notes, prayers and reflections. If you subscribe, Apple or Google tell us your plan, never your card details.' },
        { p: 'We use it only to run Abide for you: your calendar and predictions, guidance and Scripture for where you are, and anything you choose to share with your partner.' },
        { p: 'You can see all of it at any time with “Get a copy” in Privacy and your data.' },
      ],
      actions: [{ label: 'Privacy and your data', to: '/settings/privacy' }],
    },
    {
      q: 'Who else can see my information?',
      blocks: [
        { p: 'We don’t look at what you log, unless you ask us for help or the law requires it.' },
        { p: 'A few trusted services help us run Abide, under agreements that keep your information confidential: Supabase stores your account and what you log, RevenueCat manages subscriptions, and Apple and Google handle payments.' },
        { p: 'Your partner sees only what you choose, and only after you invite them.' },
      ],
    },
    {
      q: 'Can teenagers use Abide?',
      blocks: [
        { p: 'Yes, from age 16. Anyone aged 16 or 17 needs a parent or guardian’s permission, which they give on the phone when the account is created.' },
        { p: 'For everyone under 18, partner sharing is switched off, even with Premium, and relationship guidance stays with the single and dating stages.' },
        { p: `A parent or guardian can ask to see or delete their child’s information at any time by emailing ${email}.` },
      ],
    },
    {
      q: 'Is it safe to track my period digitally?',
      blocks: [
        { p: 'We can only speak for Abide. When you use Abide, you can rest easy knowing that:' },
        {
          list: [
            'We never sell your data.',
            'Your data is encrypted to protect it from loss, theft or misuse.',
            'You can lock Abide with a PIN or Face ID.',
            'Notifications are discreet by default and never mention your cycle on your lock screen.',
            'You can delete everything at any time.',
          ],
        },
      ],
    },
    {
      q: 'Where is my data stored?',
      blocks: [
        { p: 'On secure servers run by Supabase on Amazon Web Services, in Ireland, in the European Union, where data-protection law is among the strictest in the world. A few of our service providers are in the United States, and we only use ones that protect your information to the standard South African law requires.' },
      ],
    },
    {
      q: 'How do I delete my data?',
      blocks: [
        { p: 'In Abide, go to Me → Privacy and your data → Delete my account. Everything is deleted straight away, and from our backups within 30 days. You can also delete just your journal, check-ins, prayers or day history from the same screen.' },
        { p: `Or email ${email} from the email address on your account, and we’ll delete it for you within 7 days.` },
        { p: 'If you have Premium, cancel it in your App Store or Google Play settings first, so you aren’t charged again.' },
      ],
      actions: [{ label: 'Privacy and your data', to: '/settings/privacy' }],
    },
    {
      q: 'Where can I read the full privacy policy?',
      blocks: [{ p: 'We’re glad you asked. The full Privacy Policy explains everything in detail, including all your rights.' }],
      actions: [{ label: 'Read the Privacy Policy', to: 'privacy-policy' }],
    },
  ];
}

export const ACTION_CARDS: { icon: IconName; title: string; body: string; action: ExplainAction }[] = [
  { icon: 'sliders', title: 'Control your data', body: 'Download a copy or delete what you’ve logged, whenever you like.', action: { label: 'Manage your data', to: '/settings/privacy' } },
  { icon: 'lock', title: 'Keep Abide locked', body: 'For extra peace of mind, set up a PIN or Face ID to open Abide.', action: { label: 'Set up app lock', to: '/settings/security' } },
  { icon: 'bell', title: 'Your alerts, your way', body: 'Choose what shows up on your phone screen.', action: { label: 'Customise your notifications', to: '/settings/notifications' } },
];

/** Psalm 91:1, Berean Standard Bible (public domain). */
export const VERSE = { text: '“He who dwells in the shelter of the Most High will abide in the shadow of the Almighty.”', ref: 'Psalm 91:1' };
