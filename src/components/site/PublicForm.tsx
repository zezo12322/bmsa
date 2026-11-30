'use client';

import { startTransition, useActionState, useState, type ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { submitPublicForm, type PublicFormState } from '@/app/actions';
import { publicForms, type PublicField, type PublicFormKey } from '@/lib/public-forms';
import type { Locale } from '@/lib/types';

const copy = {
  en: {
    choose: 'Choose',
    sending: 'Sending…',
    another: 'Send another',
    errors: {
      cms: 'Online submissions are temporarily unavailable. Please try again later.',
      invalid: 'Please fill in the required fields correctly and accept the consent.',
      submit: 'Something went wrong. Please try again in a moment.',
    },
  },
  ar: {
    choose: 'اختار',
    sending: 'جاري الإرسال…',
    another: 'ابعت تاني',
    errors: {
      cms: 'الإرسال مش متاح دلوقتي. جرّب تاني بعد شوية.',
      invalid: 'املا الخانات المطلوبة صح ووافق على الشرط.',
      submit: 'حصل خطأ. جرّب تاني بعد شوية.',
    },
  },
};

const initialState: PublicFormState = { status: 'idle' };

function Field({ field, locale }: { field: PublicField; locale: Locale }) {
  const label = field.label[locale];
  const hint = field.hint?.[locale];

  if (field.type === 'radio' || field.type === 'checkboxes') {
    return (
      <fieldset className="radio-group">
        <legend>{label}</legend>
        {field.options?.map((option, index) => (
          <label key={option.value}>
            <input
              type={field.type === 'radio' ? 'radio' : 'checkbox'}
              name={field.name}
              value={option.value}
              required={field.type === 'radio' && field.required}
              defaultChecked={field.type === 'radio' && index === 0}
            />
            <span>{option.label[locale]}</span>
          </label>
        ))}
      </fieldset>
    );
  }

  let control: ReactNode;
  if (field.type === 'textarea') {
    control = <textarea name={field.name} rows={5} required={field.required} maxLength={field.max} placeholder={hint} />;
  } else if (field.type === 'select') {
    control = (
      <select name={field.name} required={field.required} defaultValue="">
        <option value="" disabled>
          {copy[locale].choose}
        </option>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label[locale]}
          </option>
        ))}
      </select>
    );
  } else {
    const type = field.type === 'datetime' ? 'datetime-local' : field.type;
    control = (
      <input
        name={field.name}
        type={type}
        required={field.required}
        maxLength={field.type === 'datetime' ? undefined : field.max}
        placeholder={hint}
        dir={field.type === 'email' || field.type === 'tel' || field.type === 'url' ? 'ltr' : undefined}
        autoComplete={field.type === 'email' ? 'email' : field.type === 'tel' ? 'tel' : undefined}
      />
    );
  }

  return (
    <label>
      {label}
      {control}
    </label>
  );
}

/** Renders any form from `publicForms`; validation runs on the server against the same spec. */
export default function PublicForm({ formKey, locale }: { formKey: PublicFormKey; locale: Locale }) {
  const spec = publicForms[formKey];
  const t = copy[locale];
  const [state, formAction, pending] = useActionState(submitPublicForm, initialState);
  const [dismissed, setDismissed] = useState<PublicFormState | null>(null);

  if (state.status === 'success' && state !== dismissed) {
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={40} aria-hidden="true" />
        <h3>{spec.successTitle[locale]}</h3>
        <p>{spec.successBody[locale]}</p>
        <button type="button" className="button secondary" onClick={() => setDismissed(state)}>
          {t.another}
        </button>
      </div>
    );
  }

  // Pair consecutive `half` fields on one row.
  const rows: PublicField[][] = [];
  for (const field of spec.fields as PublicField[]) {
    const last = rows[rows.length - 1];
    if (field.half && last?.length === 1 && last[0].half) last.push(field);
    else rows.push([field]);
  }

  return (
    <form
      className="review-form"
      onSubmit={(event) => {
        // Submit manually so what was typed survives a server-side rejection.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <input type="hidden" name="form_key" value={formKey} />
      <input type="hidden" name="locale" value={locale} />
      <div className="hp-field" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === 'error' && state.error ? (
        <div className="form-notice error" role="alert">
          {t.errors[state.error]}
        </div>
      ) : null}

      {rows.map((row) =>
        row.length === 2 ? (
          <div className="form-row" key={row[0].name}>
            <Field field={row[0]} locale={locale} />
            <Field field={row[1]} locale={locale} />
          </div>
        ) : (
          <Field key={row[0].name} field={row[0]} locale={locale} />
        ),
      )}

      <label className="consent">
        <input type="checkbox" name="consent" value="yes" required />
        <span>{spec.consent[locale]}</span>
      </label>
      <button className="button primary full" type="submit" disabled={pending}>
        {pending ? t.sending : spec.submit[locale]}
      </button>
    </form>
  );
}
