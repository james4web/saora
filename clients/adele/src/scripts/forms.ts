/**
 * Contact form: client-side validation + stubbed submission.
 * Phase 2: replace the setTimeout with a POST to Netlify Forms / Formspree.
 * Delegated listener so it survives view-transition navigations.
 */
import { lang } from '../i18n';

const MSG =
  lang === 'es'
    ? { required: 'Obligatorio', email: 'Introduce un correo válido', sending: 'Enviando…' }
    : { required: 'Required', email: 'Enter a valid email address', sending: 'Sending…' };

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
    if (btn) {
      btn.disabled = true;
      btn.textContent = MSG.sending;
    }

    // Stubbed send — Phase 2 wires this to a real backend
    window.setTimeout(() => {
      form.hidden = true;
      const success = document.querySelector<HTMLElement>('[data-contact-success]');
      if (success) {
        success.hidden = false;
        success.focus();
      }
    }, 700);
  });
}
