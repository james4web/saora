/**
 * Site chrome language. Set `"language": "en" | "es"` in site.config.json —
 * every built-in label flows through this dict. The artist's own content
 * (statement, bio, series intros, work data) is authored in their language
 * directly in the config/spreadsheet.
 */
import config from './data/site.config.json';

const STRINGS = {
  en: {
    // nav
    work: 'Work',
    about: 'About',
    contact: 'Contact',
    // home
    series: 'Series',
    bodiesOfWork: 'Bodies of work',
    viewSeries: 'View series',
    works: 'works',
    work_one: 'work',
    // series page
    allSeries: 'All series',
    otherWorks: 'Other works',
    previousSeries: 'Previous series',
    nextSeries: 'Next series',
    // work detail
    backTo: 'Back to',
    medium: 'Medium',
    dimensions: 'Dimensions',
    seriesLabel: 'Series',
    price: 'Price',
    status: 'Status',
    sold: 'Sold',
    poa: 'Price on application',
    nfs: 'Not for sale',
    enquire: 'Enquire about this work',
    enquirySubject: 'Enquiry',
    previous: 'Previous',
    next: 'Next',
    clickToEnlarge: 'Click image to enlarge',
    viewLarger: 'View larger image',
    close: 'Close',
    enlargedView: 'enlarged view',
    moreWork: 'More work',
    allWork: 'All work',
    selectedWork: 'Selected work',
    // about page
    aboutEyebrow: 'About',
    exhibitions: 'Exhibitions',
    press: 'Press',
    solo: 'solo',
    group: 'group',
    getInTouch: 'Get in touch',
    // contact
    contactTitle: 'Enquiries & commissions',
    contactSub: (first: string) =>
      `For sales, commissions or exhibition enquiries, send a note. ${first} replies personally.`,
    name: 'Name',
    email: 'Email',
    message: 'Message',
    send: 'Send message',
    sent: 'Thank you, your message has been sent. You’ll hear back soon.',
    // footer
    reserved: 'All works reserved.',
    // aria
    ariaMain: 'Main',
    ariaSocial: 'Social',
    menu: 'Menu',
    skipToContent: 'Skip to content',
  },
  es: {
    work: 'Obra',
    about: 'Sobre',
    contact: 'Contacto',
    series: 'Series',
    bodiesOfWork: 'Cuerpos de obra',
    viewSeries: 'Ver la serie',
    works: 'obras',
    work_one: 'obra',
    allSeries: 'Todas las series',
    otherWorks: 'Otras obras',
    previousSeries: 'Serie anterior',
    nextSeries: 'Serie siguiente',
    backTo: 'Volver a',
    medium: 'Técnica',
    dimensions: 'Dimensiones',
    seriesLabel: 'Serie',
    price: 'Precio',
    status: 'Estado',
    sold: 'Vendido',
    poa: 'Precio a consultar',
    nfs: 'No está en venta',
    enquire: 'Consultar esta obra',
    enquirySubject: 'Consulta',
    previous: 'Anterior',
    next: 'Siguiente',
    clickToEnlarge: 'Haz clic para ampliar',
    viewLarger: 'Ver imagen más grande',
    close: 'Cerrar',
    enlargedView: 'vista ampliada',
    moreWork: 'Más obra',
    allWork: 'Toda la obra',
    selectedWork: 'Obra seleccionada',
    aboutEyebrow: 'Sobre',
    exhibitions: 'Exposiciones',
    press: 'Prensa',
    solo: 'individual',
    group: 'colectiva',
    getInTouch: 'Escríbeme',
    contactTitle: 'Consultas y encargos',
    contactSub: (first: string) =>
      `Para ventas, encargos o consultas de exposición, escríbeme. ${first} responde personalmente.`,
    name: 'Nombre',
    email: 'Correo',
    message: 'Mensaje',
    send: 'Enviar mensaje',
    sent: 'Gracias, tu mensaje se ha enviado. Te responderé pronto.',
    reserved: 'Todos los derechos reservados.',
    ariaMain: 'Principal',
    ariaSocial: 'Redes',
    menu: 'Menú',
    skipToContent: 'Saltar al contenido',
  },
} as const;

export const lang: 'en' | 'es' =
  (config as { language?: string }).language === 'es' ? 'es' : 'en';

export const t = STRINGS[lang];

export function worksCount(n: number): string {
  return `${n} ${n === 1 ? t.work_one : t.works}`;
}
