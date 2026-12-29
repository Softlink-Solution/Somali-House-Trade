/**
 * Somali Trade House — i18n (English + Somali) from Phase 1.
 * Dictionaries cover auth emails and shared UI strings; feature modules add
 * their own keys in later phases. `t()` falls back to English, then the key.
 */

export const LOCALES = ['en', 'so'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
}

export function resolveLocale(v: unknown): Locale {
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

type Dict = Record<string, string>;

const en: Dict = {
  'app.name': 'Somali Trade House',
  'app.tagline': 'The House of Somali Traders',

  // Auth emails
  'email.verify.subject': 'Verify your Somali Trade House email',
  'email.verify.heading': 'Verify your email',
  'email.verify.body':
    'Welcome to Somali Trade House. Confirm your email address to secure your account.',
  'email.verify.cta': 'Verify email',
  'email.verify.ignore': 'If you did not create this account, ignore this email.',
  'email.reset.subject': 'Reset your Somali Trade House password',
  'email.reset.heading': 'Reset your password',
  'email.reset.body':
    'We received a request to reset your password. This link expires in 1 hour.',
  'email.reset.cta': 'Reset password',
  'email.reset.ignore':
    'If you did not request this, ignore this email — your password stays unchanged.',
  'email.invite.subject': "You've been invited to Somali Trade House",
  'email.invite.heading': "You're invited",
  'email.invite.staff':
    'You have been invited to join the Somali Trade House team. Accept the invitation to set up your account.',
  'email.invite.teacher':
    'You have been invited to teach on Somali Trade House. Accept the invitation to set up your teacher account.',
  'email.invite.cta': 'Accept invitation',
  'email.invite.expiry': 'This invitation expires in 7 days.',

  // Auth pages
  'auth.signin': 'Sign in',
  'auth.signup': 'Create account',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.name': 'Full name',
  'auth.submit.signin': 'Sign in',
  'auth.submit.signup': 'Create account',
  'auth.have_account': 'Already have an account?',
  'auth.no_account': "Don't have an account?",
  'auth.twofactor': 'Two-factor code',
  'auth.twofactor_hint': 'Enter the 6-digit code from your authenticator app',
  'auth.verify': 'Verify',
  'auth.logout': 'Sign out',
  'auth.dashboard': 'Dashboard',
  'auth.welcome': 'Welcome back',
  'auth.error_generic': 'Something went wrong. Please try again.',
  'auth.error_invalid': 'Invalid email or password.',
  'auth.role': 'Role',
  'auth.forgot': 'Forgot password?',
  'auth.reset_title': 'Reset password',
  'auth.reset_submit': 'Reset password',
  'auth.reset_sent': 'If that email exists, a reset link is on its way.',
  'auth.reset_done': 'Password updated — you can sign in now.',
  'auth.reset_invalid': 'This reset link is invalid or has expired.',
  'auth.verify_email': 'Verifying your email…',
  'auth.verified': 'Email verified — you can sign in now.',
  'auth.verify_invalid': 'This verification link is invalid or has expired.',
  'auth.invite_title': 'Accept your invitation',
  'auth.invite_submit': 'Create account',
  'auth.invite_done': 'Welcome aboard — setting up your account…',
  'auth.invite_invalid': 'This invitation is invalid or has expired.',
  'auth.security_2fa': 'Two-factor authentication',
  'auth.setup_2fa': 'Set up authenticator app',
  'auth.qr_alt': 'Scan with your authenticator app',
  'auth.manual_key': 'Or enter this key manually',
  'auth.enable_2fa': 'Enable',
  'auth.recovery_codes': 'Recovery codes',
  'auth.recovery_warning':
    'Save these codes somewhere safe — each works once. They will not be shown again.',
  'auth.disable_2fa': 'Disable 2FA',
  'auth.2fa_enabled': 'Two-factor is on',
  'auth.2fa_off': 'Two-factor is off',
  'auth.back_dashboard': 'Back to dashboard',
  'auth.or_divider': 'or continue with',

  // App shell (UI spec)
  'nav.home': 'Home',
  'nav.notifications': 'Notifications',
  'nav.search': 'Search',
  'nav.report_builder': 'Report Builder',
  'nav.my_dashboard': 'MY DASHBOARD',
  'nav.teachers': 'Teachers',
  'nav.add_new': '+ Add new',
  'top.overview': 'Overview',
  'top.this_month': 'This month',
  'top.last_month': 'Last month',
  'top.custom': 'Custom',
  'top.new_report': 'New report',
  'top.add_course': 'Add course',
  'profile.profile': 'Profile',
  'menu.collapse': 'Collapse sidebar',
  'menu.expand': 'Expand sidebar',
  'menu.open': 'Open menu',
  'sample.badge': 'Sample data',

  // Dashboard widgets
  'kpi.students': 'Total students',
  'kpi.enrolments': 'Enrolments',
  'kpi.orders': 'Orders',
  'kpi.trend_since': 'since last month',
  'kpi.no_previous': 'No previous data',
  'widget.revenue': 'Total revenue',
  'widget.performance': 'Performance',
  'widget.collection': 'Collection',
  'widget.gateways': 'Gateways',
  'perf.enrolments': 'New enrolments',
  'perf.completions': 'Completions',
  'perf.certificates': 'Certificates',
  'gauge.course_sales': 'Course sales',
  'gauge.renewals': 'Renewed access',
  'gauge.other': 'Other',
  'gauge.total': 'Total revenue',
  'collection.paid': 'Paid',
  'collection.pending': 'Pending',
  'status.active': 'Active',
  'status.off': 'Off',
  'status.needs_setup': 'Needs setup',
  'insights.heading': 'What needs attention',
  'insight.revenue.title': 'Revenue',
  'insight.revenue.l1': 'M-Pesa payouts need setup before they can settle.',
  'insight.revenue.l2': '3 orders are pending reconciliation.',
  'insight.revenue.link': 'Open finance',
  'insight.approvals.title': 'Course approvals',
  'insight.approvals.l1': '4 courses are waiting for review.',
  'insight.approvals.l2': 'Oldest submission is 3 days old.',
  'insight.approvals.link': 'Review queue',
  'insight.support.title': 'Support',
  'insight.support.l1': '12 open tickets, 4 unanswered over 24h.',
  'insight.support.l2': 'Average first reply is 3.2 hours.',
  'insight.support.link': 'Open queue',
  'gw.provider': 'Provider',
  'gw.amount': 'Amount',
  'gw.share': 'Share',
  'gw.status': 'Status',
  'common.total': 'Total',
  'common.retry': 'Retry',
  'common.empty': 'Nothing here yet',

  // App shell
  'nav.overview': 'Overview',
  'nav.users': 'Users',
  'nav.courses': 'Courses',
  'nav.content': 'Content',
  'nav.finance': 'Finance',
  'nav.support': 'Support',
  'nav.reports': 'Reports',
  'nav.settings': 'Settings',
  'nav.security': 'Security',
  'nav.catalog': 'Catalog',
  'nav.my_learning': 'My learning',
  'profile.menu': 'Account',
  'theme.toggle': 'Toggle theme',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'footer.rights': 'All rights reserved.',
  'section.coming_soon': 'This area arrives in a later phase.',

  // Role pages
  'page.admin': 'Administration',
  'page.finance': 'Finance',
  'page.support': 'Support',
  'page.teacher': 'Teacher studio',
  'page.learn': 'My learning',
  'page.dashboard': 'Dashboard',

  // Common
  'common.loading': 'Loading…',
};

const so: Dict = {
  'app.name': 'Soomaali Trade House',
  'app.tagline': 'Guriga Ganacsatada Somalia',

  // Auth emails
  'email.verify.subject': 'Xaqiiji email-kaaga Somali Trade House',
  'email.verify.heading': 'Xaqiiji email-kaaga',
  'email.verify.body':
    'Ku soo dhawoow Somali Trade House. Xaqiiji cinwaanka email-kaaga si aad u difaacdo xisaabtaada.',
  'email.verify.cta': 'Xaqiiji email-ka',
  'email.verify.ignore': 'Haddii aadan furin xisaabtan, iska daa email-kan.',
  'email.reset.subject': 'Bedeli erayga sirta ah ee Somali Trade House',
  'email.reset.heading': 'Bedeli erayga sirta ah',
  'email.reset.body':
    'Waxaanu helnay codsi aad ku bedeshay eraygaaga sirta ah. Isku xirka waa la joojin doonaa hal saacad gudihiis.',
  'email.reset.cta': 'Bedeli erayga sirta ah',
  'email.reset.ignore':
    'Haddii aadan codsan eray bixin, iska daa email-kan — eraygaaga waxba isma beddelo.',
  'email.invite.subject': 'Waxaad lagoo casuumay Somali Trade House',
  'email.invite.heading': 'Waad casuumay',
  'email.invite.staff':
    'Waad casuumay inaad ku biirto kooxda Somali Trade House. Qaado casuumaadda si aad u dejiso xisaabtaada.',
  'email.invite.teacher':
    'Waad casuumay inaad waxbarasho ka sameyso Somali Trade House. Qaado casuumaadda si aad u dejiso xisaabtaada macallin.',
  'email.invite.cta': 'Qaado casuumaadda',
  'email.invite.expiry': 'Casuumaaddan waxay 7 maalmood ka baxaysaa.',

  // Auth pages
  'auth.signin': 'Soo gal',
  'auth.signup': 'Samee xisaab',
  'auth.email': 'Email',
  'auth.password': 'Erayga sirta ah',
  'auth.name': 'Magaca oo dhan',
  'auth.submit.signin': 'Soo gal',
  'auth.submit.signup': 'Samee xisaab',
  'auth.have_account': 'Xisaab hore mise ma lihid?',
  'auth.no_account': 'Xisaab ma lihid?',
  'auth.twofactor': 'Koodhka labo-factor',
  'auth.twofactor_hint': 'Geli koodhka 6-lambarka ah ee app-kaaga',
  'auth.verify': 'Xaqiiji',
  'auth.logout': 'Ka bax',
  'auth.dashboard': 'Dashboard-ka',
  'auth.welcome': 'Soo dhawoow markale',
  'auth.error_generic': 'Khalad ayaa dhacay. Fadlan isku day mar kale.',
  'auth.error_invalid': 'Email ama eray sir ah waa khaldan.',
  'auth.role': 'Doorasho',
  'auth.forgot': 'Erayga sirta ah ma illowday?',
  'auth.reset_title': 'Bedeli erayga sirta ah',
  'auth.reset_submit': 'Bedeli erayga sirta ah',
  'auth.reset_sent': 'Haddii email-ku jiro, link-gii bedelka waa_diray.',
  'auth.reset_done': 'Erayga sirta ah waa la bedelay — weli waad soo gali kartaa.',
  'auth.reset_invalid': 'Link-gii bedelka waa khaldan ama way dhamaatay.',
  'auth.verify_email': 'Waa la xaqiijinayaa email-kaaga…',
  'auth.verified': 'Email-ka waa la xaqiijiyay — weli waad soo gali kartaa.',
  'auth.verify_invalid': 'Link-gii xaqiijinta waa khaldan ama way dhamaatay.',
  'auth.invite_title': 'Qaado casuumaaddaada',
  'auth.invite_submit': 'Samee xisaab',
  'auth.invite_done': 'Ku soo dhowoow — waa la dejinayaa xisaabtaada…',
  'auth.invite_invalid': 'Casuumaaddan waa khaldan ama way dhamaatay.',
  'auth.security_2fa': 'Xaqiijinta laba-factor',
  'auth.setup_2fa': 'Deji app-kaaga xaqiijinta',
  'auth.qr_alt': 'Koodh QR-ka ee app-kaaga',
  'auth.manual_key': 'Ama geli furaha manually',
  'auth.enable_2fa': 'Daabac',
  'auth.recovery_codes': 'Koodhka dib-u-dejinta',
  'auth.recovery_warning':
    'Kaydi koodhkan meel ammaan ah — mid kastaa wuxuu shaqeeyaa hal mar. Lama arki doonto mar kale.',
  'auth.disable_2fa': 'Xir 2FA',
  'auth.2fa_enabled': 'Laba-factor waa shugan',
  'auth.2fa_off': 'Laba-factor waa xidhan',
  'auth.back_dashboard': 'Ku noqo dashboard-ka',
  'auth.or_divider': 'ama ku sii wad',

  // App shell (UI spec)
  'nav.home': 'Guriga',
  'nav.notifications': 'Ogeysiisyada',
  'nav.search': 'Raadi',
  'nav.report_builder': 'Samee Warbixin',
  'nav.my_dashboard': 'DASHBOARD-KAYGA',
  'nav.teachers': 'Macallimiisha',
  'nav.add_new': '+ Ku dar mid cusub',
  'top.overview': 'Guudmarka',
  'top.this_month': 'Bishaan',
  'top.last_month': 'Bishii la sugu',
  'top.custom': 'Nafta leh',
  'top.new_report': 'Warbixin cusub',
  'top.add_course': 'Ku dar koorso',
  'profile.profile': 'Profilka',
  'menu.collapse': 'Yaree sidebar-ka',
  'menu.expand': 'Weynsi sidebar-ka',
  'menu.open': 'Fur menu-ga',
  'sample.badge': 'Xog tijaabo',

  // Dashboard widgets
  'kpi.students': 'Ardayda oo dhan',
  'kpi.enrolments': 'Diiwaangelinta',
  'kpi.orders': 'Dalabyada',
  'kpi.trend_since': 'tan iyo bishii la sugu',
  'kpi.no_previous': 'Xogii hore ma jiro',
  'widget.revenue': 'Dakhliga oo dhan',
  'widget.performance': 'Waxqabadka',
  'widget.collection': 'Ururinta',
  'widget.gateways': 'Shaandhayeyaasha lacagta',
  'perf.enrolments': 'Diiwaangelin cusub',
  'perf.completions': 'Dhammaystir',
  'perf.certificates': 'Shahaadooyin',
  'gauge.course_sales': 'Iibka koorsooyinka',
  'gauge.renewals': 'Dib-u-dalaca',
  'gauge.other': 'Kuwa kale',
  'gauge.total': 'Dakhliga oo dhan',
  'collection.paid': 'La bixiyay',
  'collection.pending': 'Sugaya',
  'status.active': 'Shudan',
  'status.off': 'Xiran',
  'status.needs_setup': 'U baahan dejin',
  'insights.heading': 'Maxaa u baahan baadhid',
  'insight.revenue.title': 'Dakhliga',
  'insight.revenue.l1': 'Lacag-bixinta M-Pesa waxay u baahan tahay dejin ka hor.',
  'insight.revenue.l2': '3 dalabyood ayaa sugaya iswaafajin.',
  'insight.revenue.link': 'Fur maaliyadda',
  'insight.approvals.title': 'Ansixinta koorsooyinka',
  'insight.approvals.l1': '4 koorsoood ayaa sugaya dib-u-eegis.',
  'insight.approvals.l2': 'Muddada soo gudbirtay way 3 maalmood tahay.',
  'insight.approvals.link': 'Safka dib-u-eegista',
  'insight.support.title': 'Taageerada',
  'insight.support.l1': '12 tikidh oo furan, 4 lama jawaabin 24h gudahood.',
  'insight.support.l2': 'Wakhtiga jawaabta koowaad waa 3.2 saacad.',
  'insight.support.link': 'Fur safka',
  'gw.provider': 'Bixiye',
  'gw.amount': 'Qaddarka',
  'gw.share': 'Qaybta',
  'gw.status': 'Xaaladda',
  'common.total': 'Wadarta',
  'common.retry': 'Isku day mar kale',
  'common.empty': 'Wali waxba ma jiro',

  // App shell
  'nav.overview': 'Guudmarka',
  'nav.users': 'Isticmaalayaasha',
  'nav.courses': 'Koorsooyinka',
  'nav.content': 'Nuxurka',
  'nav.finance': 'Maaliyadda',
  'nav.support': 'Taageerada',
  'nav.reports': 'Warbixinada',
  'nav.settings': 'Dejinta',
  'nav.security': 'Amniga',
  'nav.catalog': 'Liiska koorsooyinka',
  'nav.my_learning': 'Waxbarashadayda',
  'profile.menu': 'Xisaabta',
  'theme.toggle': 'Isbeddel mawduuca',
  'theme.light': 'Maalin',
  'theme.dark': 'Habeen',
  'common.save': 'Kaydi',
  'common.cancel': 'Jooji',
  'footer.rights': 'Dhammaan xuquuqda way xifdsan.',
  'section.coming_soon': 'Qaybtani waxay imaan doontaa qaab-dhismeed xcudaha ah.',

  // Role pages
  'page.admin': 'Maamul',
  'page.finance': 'Maal',
  'page.support': 'Taageero',
  'page.teacher': 'Agabka macallinka',
  'page.learn': 'Waxbarashadayda',
  'page.dashboard': 'Dashboard-ka',

  // Common
  'common.loading': 'Waa la dejinayaa…',
};

const dictionaries: Record<Locale, Dict> = { en, so };

/** Translate a key for a locale, falling back to English then the key itself. */
export function t(locale: string | null | undefined, key: string): string {
  const loc = resolveLocale(locale);
  return dictionaries[loc][key] ?? dictionaries.en[key] ?? key;
}

/** Interpolate {name} placeholders into a translated string. */
export function ti(
  locale: string | null | undefined,
  key: string,
  vars: Record<string, string>,
): string {
  return Object.entries(vars).reduce(
    (s, [k, v]) => s.replaceAll(`{${k}}`, v),
    t(locale, key),
  );
}
