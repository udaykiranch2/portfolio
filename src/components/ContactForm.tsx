import { useId, useRef, useState, type SyntheticEvent } from 'react';

/**
 * EmailJS contact form — the site's only React island.
 * Keys are read at build time and passed in as props; when any is
 * missing the form is replaced by a plain mailto link.
 * Field names (name, email, message) must match the EmailJS template.
 */
interface Props {
  serviceId?: string | undefined;
  templateId?: string | undefined;
  publicKey?: string | undefined;
  fallbackEmail: string;
}

type Status = { kind: 'idle' | 'sending' | 'success' | 'error'; message: string };

export default function ContactForm({ serviceId, templateId, publicKey, fallbackEmail }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle', message: '' });
  const uid = useId();

  if (!serviceId || !templateId || !publicKey) {
    return (
      <p className="form-note">
        The contact form isn’t configured on this build. Email{' '}
        <a className="link" href={`mailto:${fallbackEmail}`}>
          {fallbackEmail}
        </a>{' '}
        instead.
      </p>
    );
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const el = form.current;
    if (!el || status.kind === 'sending') return;

    const data = new FormData(el);
    // Honeypot: real visitors never see or fill this field.
    if (String(data.get('company') ?? '').trim() !== '') {
      setStatus({ kind: 'success', message: 'Thanks — your message has been sent.' });
      el.reset();
      return;
    }

    setStatus({ kind: 'sending', message: 'Sending…' });
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        serviceId!,
        templateId!,
        {
          name: String(data.get('name') ?? '').trim(),
          email: String(data.get('email') ?? '').trim(),
          message: String(data.get('message') ?? '').trim(),
        },
        { publicKey: publicKey! },
      );
      setStatus({ kind: 'success', message: 'Thanks — your message has been sent. I’ll reply by email.' });
      el.reset();
    } catch (error) {
      console.error('EmailJS error', error);
      setStatus({
        kind: 'error',
        message: `Sorry, the message couldn’t be sent. Please email ${fallbackEmail} directly.`,
      });
    }
  }

  const sending = status.kind === 'sending';

  return (
    <form ref={form} className="form" onSubmit={handleSubmit} aria-describedby={`${uid}-note`}>
      <div className="form-row">
        <div className="field">
          <label htmlFor={`${uid}-name`}>Name</label>
          <input id={`${uid}-name`} name="name" type="text" autoComplete="name" required maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-email`}>Email</label>
          <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required maxLength={200} />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${uid}-message`}>Message</label>
        <textarea id={`${uid}-message`} name="message" required minLength={10} maxLength={4000} rows={5} />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor={`${uid}-company`}>Company</label>
        <input id={`${uid}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-foot">
        <button type="submit" className="btn btn-primary" disabled={sending}>
          {sending ? 'Sending…' : 'Send message'}
        </button>
        <p id={`${uid}-note`} className="form-note">
          Sent with EmailJS. Your address is used only to reply.
        </p>
      </div>
      <p className="form-status" role="status" aria-live="polite" data-kind={status.kind}>
        {status.kind === 'idle' ? '' : status.message}
      </p>
    </form>
  );
}
