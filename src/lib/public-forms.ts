/**
 * Public submission forms. One spec drives both the form UI (PublicForm) and the
 * server-side validation (submitPublicForm), so labels and rules never drift apart.
 *
 * `inbox` forms go to the private bmsa_inbox table (contact details allowed).
 * `opportunity` and `story` go to public tables as drafts, so they never ask for contact details.
 */
import type { LocalizedText } from './types';

export type PublicField = {
  name: string;
  label: LocalizedText;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'radio' | 'checkboxes' | 'datetime' | 'url';
  required?: boolean;
  max?: number;
  hint?: LocalizedText;
  options?: { value: string; label: LocalizedText }[];
  /** Two short fields sharing a line. */
  half?: boolean;
};

export type PublicFormSpec = {
  table: 'bmsa_inbox' | 'bmsa_opportunities' | 'bmsa_exchange_stories';
  /** Fixed inbox kind; when absent the `role` field chooses it (mentor / mentee). */
  kind?: 'partner' | 'alumni';
  /** Fields stored as `<name>_en` (and `<name>_ar` for Arabic submissions). */
  localized?: string[];
  fields: PublicField[];
  consent: LocalizedText;
  submit: LocalizedText;
  successTitle: LocalizedText;
  successBody: LocalizedText;
};

const L = (en: string, ar: string): LocalizedText => ({ en, ar });

const contactFields: PublicField[] = [
  { name: 'name', label: L('Full name', 'الاسم بالكامل'), type: 'text', required: true, max: 120 },
  { name: 'email', label: L('Email', 'الإيميل'), type: 'email', required: true, max: 160, half: true },
  { name: 'phone', label: L('Phone / WhatsApp', 'رقم الموبايل / واتساب'), type: 'tel', required: true, max: 40, half: true },
];

const contactConsent = L(
  'I agree that BMSA Benisuef may contact me about this. My details stay private and are only seen by the team.',
  'أوافق إن بمسا بني سويف تتواصل معايا بخصوص ده. بياناتي سرية والفريق بس اللي بيشوفها.',
);

export const publicForms = {
  partner: {
    table: 'bmsa_inbox',
    kind: 'partner',
    fields: [
      { name: 'organization', label: L('Organization', 'اسم الجهة'), type: 'text', required: true, max: 160 },
      { ...contactFields[0], label: L('Contact person', 'اسم المسؤول') },
      contactFields[1],
      contactFields[2],
      {
        name: 'topic',
        label: L('What would you like to do with BMSA?', 'عايزين تتعاونوا معانا في إيه؟'),
        type: 'select',
        required: true,
        options: [
          { value: 'sponsorship', label: L('Sponsor an event or campaign', 'رعاية حدث أو حملة') },
          { value: 'in-kind', label: L('In-kind support (venue, supplies, printing)', 'دعم عيني (مكان، مستلزمات، طباعة)') },
          { value: 'training', label: L('Training, workshop or talk', 'تدريب أو ورشة أو محاضرة') },
          { value: 'partnership', label: L('Long-term partnership', 'شراكة طويلة المدى') },
          { value: 'other', label: L('Something else', 'حاجة تانية') },
        ],
      },
      {
        name: 'message',
        label: L('Tell us about your idea', 'احكيلنا عن فكرتك'),
        type: 'textarea',
        required: true,
        max: 3000,
      },
    ],
    consent: contactConsent,
    submit: L('Send enquiry', 'ابعت الطلب'),
    successTitle: L('Thank you! We received your enquiry', 'شكراً! وصلنا طلبك'),
    successBody: L('The team will get back to you by email or phone.', 'الفريق هيتواصل معاكم بالإيميل أو التليفون.'),
  },
  mentoring: {
    table: 'bmsa_inbox',
    fields: [
      {
        name: 'role',
        label: L('I want to join as', 'عايز أشترك كـ'),
        type: 'radio',
        required: true,
        options: [
          { value: 'mentee', label: L('Mentee (I want guidance)', 'Mentee (محتاج حد يوجهني)') },
          { value: 'mentor', label: L('Mentor (I can guide others)', 'Mentor (أقدر أوجّه غيري)') },
        ],
      },
      ...contactFields,
      {
        name: 'stage',
        label: L('Year or graduation', 'السنة الدراسية أو سنة التخرج'),
        type: 'text',
        required: true,
        max: 120,
        hint: L('e.g. 3rd year, or Graduated 2021', 'مثلاً تالتة، أو اتخرجت 2021'),
        half: true,
      },
      {
        name: 'topic',
        label: L('Field of interest', 'المجال اللي يهمك'),
        type: 'text',
        max: 160,
        hint: L('e.g. Research, Surgery, USMLE, Exchange', 'مثلاً بحث علمي، جراحة، USMLE، تبادل'),
        half: true,
      },
      {
        name: 'message',
        label: L('What do you hope to get or give?', 'عايز تستفيد أو تفيد في إيه؟'),
        type: 'textarea',
        max: 3000,
      },
    ],
    consent: contactConsent,
    submit: L('Sign up', 'سجّل'),
    successTitle: L('You are signed up!', 'تم التسجيل!'),
    successBody: L('The team will contact you to arrange the pairing.', 'الفريق هيتواصل معاك عشان يرتب التوزيع.'),
  },
  alumni: {
    table: 'bmsa_inbox',
    kind: 'alumni',
    fields: [
      ...contactFields,
      {
        name: 'stage',
        label: L('Graduation year', 'سنة التخرج'),
        type: 'text',
        required: true,
        max: 120,
        hint: L('e.g. 2019', 'مثلاً 2019'),
        half: true,
      },
      {
        name: 'topic',
        label: L('Specialty', 'التخصص'),
        type: 'text',
        max: 160,
        hint: L('e.g. Pediatrics resident', 'مثلاً نائب أطفال'),
        half: true,
      },
      { name: 'organization', label: L('Where you work now', 'مكان شغلك الحالي'), type: 'text', max: 160 },
      {
        name: 'help',
        label: L('I would be happy to (optional)', 'يسعدني إني (اختياري)'),
        type: 'checkboxes',
        options: [
          { value: 'talk', label: L('Give a talk', 'أدي محاضرة') },
          { value: 'mentor', label: L('Mentor students', 'أعمل mentoring للطلبة') },
          { value: 'training', label: L('Run a training', 'أقدم تدريب') },
          { value: 'connect', label: L('Connect BMSA with partners', 'أوصّل بمسا بجهات تتعاون معاها') },
        ],
      },
      {
        name: 'message',
        label: L('Your role in BMSA and anything else (optional)', 'كنت بتعمل إيه في بمسا، وأي حاجة تانية (اختياري)'),
        type: 'textarea',
        max: 3000,
      },
    ],
    consent: contactConsent,
    submit: L('Register', 'سجّل'),
    successTitle: L('Welcome back!', 'أهلاً بيك تاني!'),
    successBody: L('You are on the BMSA alumni list. The team will reach out when there is a chance to take part.', 'اتسجلت في قائمة خريجي بمسا. الفريق هيتواصل معاك لما يكون فيه فرصة تشارك.'),
  },
  opportunity: {
    table: 'bmsa_opportunities',
    localized: ['title', 'tag', 'body'],
    fields: [
      { name: 'title', label: L('Opportunity title', 'اسم الفرصة'), type: 'text', required: true, max: 160 },
      {
        name: 'tag',
        label: L('Type', 'النوع'),
        type: 'text',
        max: 80,
        hint: L('e.g. Conference, Competition, Internship', 'مثلاً مؤتمر، مسابقة، تدريب صيفي'),
        half: true,
      },
      {
        name: 'closes_at',
        label: L('Deadline (Egypt time)', 'آخر ميعاد (بتوقيت مصر)'),
        type: 'datetime',
        required: true,
        half: true,
      },
      {
        name: 'body',
        label: L('Details: who can apply, cost, where', 'التفاصيل: مين يقدر يقدّم، التكلفة، المكان'),
        type: 'textarea',
        required: true,
        max: 3000,
      },
      {
        name: 'apply_url',
        label: L('Link to apply or read more', 'لينك التقديم أو التفاصيل'),
        type: 'url',
        required: true,
        max: 500,
        hint: L('https://...', 'https://...'),
      },
    ],
    consent: L(
      'The details are accurate as far as I know, and BMSA Benisuef may publish them.',
      'المعلومات دي صحيحة على حد علمي، وبمسا بني سويف تقدر تنشرها.',
    ),
    submit: L('Send opportunity', 'ابعت الفرصة'),
    successTitle: L('Thank you! We received it', 'شكراً! وصلتنا'),
    successBody: L('The team will check it and add it to Opportunities.', 'الفريق هيراجعها ويضيفها في صفحة الفرص.'),
  },
  story: {
    table: 'bmsa_exchange_stories',
    localized: ['student_name', 'academic_year', 'country', 'host', 'period', 'quote', 'story'],
    fields: [
      {
        name: 'student_name',
        label: L('Your name (shown with your story)', 'اسمك (هيظهر مع تجربتك)'),
        type: 'text',
        required: true,
        max: 120,
        half: true,
      },
      {
        name: 'academic_year',
        label: L('Year during the exchange', 'كنت في سنة كام وقت التبادل'),
        type: 'text',
        max: 40,
        hint: L('e.g. 5th year', 'مثلاً خامسة'),
        half: true,
      },
      {
        name: 'exchange_type',
        label: L('Program', 'البرنامج'),
        type: 'radio',
        required: true,
        options: [
          { value: 'scope', label: L('SCOPE (clinical)', 'SCOPE (إكلينيكي)') },
          { value: 'score', label: L('SCORE (research)', 'SCORE (بحثي)') },
        ],
      },
      { name: 'country', label: L('Country', 'الدولة'), type: 'text', required: true, max: 80, half: true },
      {
        name: 'period',
        label: L('When?', 'إمتى؟'),
        type: 'text',
        max: 60,
        hint: L('e.g. August 2025', 'مثلاً أغسطس 2025'),
        half: true,
      },
      { name: 'host', label: L('Hospital / lab', 'المستشفى / المعمل'), type: 'text', max: 160 },
      {
        name: 'quote',
        label: L('Your experience in one sentence', 'تجربتك في جملة واحدة'),
        type: 'text',
        required: true,
        max: 300,
      },
      {
        name: 'story',
        label: L('Your story', 'احكي تجربتك'),
        type: 'textarea',
        required: true,
        max: 5000,
        hint: L(
          'The department, daily life, costs, tips for the next student...',
          'القسم، اليوم بيعدي إزاي، التكاليف، نصايح للي جاي...',
        ),
      },
    ],
    consent: L(
      'I wrote this myself and agree that BMSA Benisuef may publish it with my name.',
      'أنا اللي كاتب التجربة دي وموافق إن بمسا بني سويف تنشرها باسمي.',
    ),
    submit: L('Send story', 'ابعت تجربتك'),
    successTitle: L('Thank you for sharing!', 'شكراً إنك شاركتنا!'),
    successBody: L('The team will read your story and publish it on the Exchange page.', 'الفريق هيقرا تجربتك وينشرها في صفحة التبادل.'),
  },
} satisfies Record<string, PublicFormSpec>;

export type PublicFormKey = keyof typeof publicForms;

export function getPublicForm(key: string): PublicFormSpec | undefined {
  return Object.hasOwn(publicForms, key) ? publicForms[key as PublicFormKey] : undefined;
}
