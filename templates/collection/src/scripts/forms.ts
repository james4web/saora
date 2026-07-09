/**
 * Contact form: client-side validation + AJAX submit to Netlify Forms.
 * The form carries data-netlify + a hidden form-name so Netlify detects it
 * at deploy; this posts the encoded fields to Netlify, which stores the
 * submission and fires the email notification. Delegated listener so it
 * survives view-transition navigations.
 */
import { lang } from '../i18n';

const MSG =
  lang === 'es'
    ? {
        required: 'Obligatorio',
        email: 'Introduce un correo válido',
        sending: 'Enviando…',
        error: 'No se pudo enviar. Inténtalo de nuevo o escríbeme por correo.',
      }
    : {
        required: 'Required',
        email: 'Enter a valid email address',
        sending: 'Sending…',
        error: "Couldn't send — please try again, or email me directly.",
      };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function initContactForm(): void {
  document.addEventListener('submit', (e) => {
    const form = (e.target as Element).closest?.('form[data-contact]') as HTMLFormElement | null;
    if (!form) return;
    e.preventDefault();

    let ok = true;
    for (const name of ['name', 'email', 'message']) {
      const input = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
      const error = form.querySelector(`[data-error-for="${name}"]`);
      let msg = '';
      if (!input.value.trim()) msg = MSG.required;
      else if (name === 'email' && !EMAIL.test(input.value)) msg = MSG.email;
      if (error) error.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) ok = false;
    }
    if (!ok) return;

    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const originalLabel = btn?.textContent ?? '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = MSG.sending;
    }

    // Netlify captures POSTs whose body carries a matching form-name.
    const body = new URLSearchParams();
    new FormData(form).forEach((value, key) => body.append(key, String(value)));

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        form.hidden = true;
        const success = document.querySelector<HTMLElement>('[data-contact-success]');
        if (success) {
          success.hidden = false;
          success.focus();
        }
      })
      .catch(() => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalLabel;
        }
        let err = form.querySelector<HTMLElement>('[data-error-for="form"]');
        if (!err) {
          err = document.createElement('span');
          err.className = 'field__error';
          err.setAttribute('data-error-for', 'form');
          err.setAttribute('aria-live', 'polite');
          err.style.display = 'block';
          err.style.marginTop = '8px';
          form.appendChild(err);
        }
        err.textContent = MSG.error;
      });
  });
}
