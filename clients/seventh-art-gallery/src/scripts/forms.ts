/**
 * Forms (contact page + artwork enquiry modal): client-side validation +
 * AJAX submit to Netlify Forms. Each form carries data-netlify + a hidden
 * form-name so Netlify detects it at deploy; the POST goes to `/` with the
 * encoded fields, Netlify stores the submission and emails the gallery.
 * Delegated listener so it survives view-transition navigations.
 */
import { lang } from '../i18n';

const MSG =
  lang === 'es'
    ? {
        required: 'Obligatorio',
        agree: 'Marca la casilla para continuar',
        email: 'Introduce un correo válido',
        sending: 'Enviando…',
        error: 'No se pudo enviar. Inténtalo de nuevo o llámanos.',
      }
    : {
        required: 'Required',
        agree: 'Please tick the box to continue',
        email: 'Enter a valid email address',
        sending: 'Sending…',
        error: "Couldn't send — please try again, or call us.",
      };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function initForms(): void {
  document.addEventListener('submit', (e) => {
    const form = (e.target as Element).closest?.('form[data-form]') as HTMLFormElement | null;
    if (!form) return;
    e.preventDefault();

    let ok = true;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-validate]').forEach((input) => {
      const error = form.querySelector(`[data-error-for="${input.name}"]`);
      let msg = '';
      if (input.type === 'checkbox') msg = input.required && !(input as HTMLInputElement).checked ? MSG.agree : '';
      else if (input.required && !input.value.trim()) msg = MSG.required;
      else if (input.type === 'email' && input.value && !EMAIL.test(input.value)) msg = MSG.email;
      if (error) error.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) ok = false;
    });
    if (!ok) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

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
        const success = form.parentElement?.querySelector<HTMLElement>('[data-form-success]');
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
          form.appendChild(err);
        }
        err.textContent = MSG.error;
      });
  });
}
