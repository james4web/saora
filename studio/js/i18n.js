/* Saora Studio — language (English / Spanish).
   English is the source: the app is written in English, and in Spanish this layer translates the Studio's own
   text as it appears on screen (text, placeholders and accessible labels), like saora.co's switch.
   The artist's own words are never translated: anything inside translate="no" (titles, series names, their
   bio, the preview of their site) is left exactly as they wrote it. Text with no entry stays in English.

   Language = what this artist chose (saved in their studio, so it follows them across devices), else this
   device's last choice, else the phone's language. The site's language is separate (sites/<id>.json). */
(function () {
  'use strict';
  var KEY = 'saora-studio-lang';

  /* ---------- exact phrases ---------- */
  var ES = {
    // top bar, tabs
    'Works': 'Obras', 'About': 'Sobre ti', 'Appearance': 'Aspecto', 'View your site': 'Ver tu web', 'View your site ↗': 'Ver tu web ↗',
    'Add a work': 'Añadir obra', 'Sign in': 'Entrar', 'Skip to content': 'Ir al contenido', 'Language': 'Idioma',
    // works
    'Hang the show. Drag works into the order visitors will see them on your site.': 'Monta la exposición. Arrastra las obras al orden en que se verán en tu web.',
    'In the order they hang on your site.': 'En el orden en que cuelgan en tu web.',
    'Rehang': 'Ordenar', 'View': 'Vista', 'Grid view': 'Vista en cuadrícula', 'List view': 'Vista en lista',
    'Hidden': 'Oculta', 'Draft': 'Borrador', 'Sold': 'Vendida', 'Not for sale': 'No está en venta', 'Available': 'Disponible',
    'Drag to rehang': 'Arrastra para ordenar', 'Work': 'Obra', 'Price': 'Precio', 'Moving': 'Moviendo',
    'Rehang the show': 'Ordena la exposición', 'Done': 'Hecho',
    'Drag a work by its handle. This is the order visitors see on your site.': 'Arrastra cada obra por su asa. Es el orden que verán las visitas en tu web.',
    'Your studio': 'Tu estudio',
    'This is where your works are kept, labelled and priced before they hang on your site.': 'Aquí guardas, describes y pones precio a tus obras antes de colgarlas en tu web.',
    'Add your first work': 'Añade tu primera obra',
    'Photograph a painting. We’ll size it for your site.': 'Fotografía un cuadro. Nosotros lo preparamos para tu web.',
    // drawer
    'Changes are kept as you go. Nothing goes live until you publish.': 'Los cambios se guardan sobre la marcha. Nada se publica hasta que pulses Publicar.',
    'Close': 'Cerrar', 'Adjust crop': 'Ajustar recorte', 'Replace photo': 'Cambiar foto',
    // mailing list
    'Mailing list': 'Lista de correo', 'People who want to hear about new work and shows. The list is yours.': 'Personas que quieren saber de tu obra nueva y tus exposiciones. La lista es tuya.',
    'A short sign-up on your site. Download the list any time and email it from Mailchimp, Substack, MailerLite or your own email.': 'Un pequeño formulario de suscripción en tu web. Descarga la lista cuando quieras y escríbeles desde Mailchimp, Substack, MailerLite o tu propio correo.',
    'Near your contact form': 'Junto a tu formulario de contacto', 'Off': 'Desactivada',
    'Sign-up on your site': 'Suscripción en tu web', 'An email box and a consent tick box, near your contact form.': 'Un campo de correo y una casilla de consentimiento, junto a tu formulario de contacto.',
    'Already use a mailing list tool?': '¿Ya usas una herramienta de listas de correo?', 'optional': 'opcional',
    'Paste its sign-up page and visitors go there instead. Leave it empty and we keep the list for you.': 'Pega su página de suscripción y las visitas irán allí. Déjalo vacío y guardamos la lista por ti.',
    'Loading your list…': 'Cargando tu lista…', 'No one has signed up yet.': 'Todavía no se ha suscrito nadie.',
    'Download list (CSV)': 'Descargar lista (CSV)', 'Showing the newest 50. The download has everyone.': 'Se muestran las 50 más recientes. La descarga incluye a todas.',
    'If someone asks to be taken off your list, remove them here and in any tool you copied the list into.': 'Si alguien pide salir de tu lista, quítalo aquí y en cualquier herramienta a la que copiaste la lista.',
    'The sign-up goes on your site when you publish.': 'La suscripción aparecerá en tu web cuando publiques.',
    'The sign-up comes off your site when you publish. Your list is kept.': 'La suscripción desaparecerá de tu web cuando publiques. Tu lista se conserva.',
    'Removed from your list.': 'Quitado de tu lista.', 'The download didn’t work. Check your connection and try again.': 'La descarga no ha funcionado. Revisa tu conexión e inténtalo de nuevo.',
    'Your list couldn’t load. Check your connection and try again.': 'No se ha podido cargar tu lista. Revisa tu conexión e inténtalo de nuevo.',
    'That didn’t work. Check your connection and try again.': 'No ha funcionado. Revisa tu conexión e inténtalo de nuevo.',
    // other views of a work
    'Other views': 'Otras vistas', 'A detail, the side, the back or the work on a wall. Up to four.': 'Un detalle, el lateral, el reverso o la obra colgada. Hasta cuatro.',
    'Add a view': 'Añadir una vista', 'Earlier': 'Antes', 'Uploading the view…': 'Subiendo la vista…',
    'View added. It goes on your site when you publish.': 'Vista añadida. Aparecerá en tu web cuando publiques.',
    'View removed. It comes off your site when you publish.': 'Vista quitada. Desaparecerá de tu web cuando publiques.',
    'Title': 'Título', 'Year': 'Año', 'Medium': 'Técnica', 'Size': 'Medidas', 'Series': 'Serie',
    'Oil on canvas': 'Óleo sobre lienzo', 'A line or two about this work': 'Una o dos frases sobre esta obra',
    'As on your site': 'Igual que en tu web', 'Shows when you publish': 'Aparece al publicar',
    'No series': 'Sin serie', '+ New series': '+ Nueva serie', 'Name the series': 'Nombre de la serie', 'Add series': 'Añadir serie', 'Cancel': 'Cancelar',
    'Mark as sold': 'Marcar como vendida', 'A red dot now sits beside it on your site': 'Ahora aparece con un punto rojo en tu web', 'Adds the red dot beside it on your site': 'Le pone el punto rojo de vendida en tu web',
    'For commissions and works you’re keeping': 'Para encargos y obras que te quedas', 'Shown on your site as not for sale, with no price': 'En tu web aparece como no disponible, sin precio',
    'Hide from site': 'Ocultar en la web', 'Show on site': 'Mostrar en la web', 'Delete work': 'Borrar obra',
    'Hidden works stay here in your studio but come off your site.': 'Las obras ocultas se quedan en tu estudio, pero salen de tu web.',
    'Hidden works stay here in your studio. Show it to put it back on your site.': 'Las obras ocultas se quedan en tu estudio. Muéstrala para volver a ponerla en tu web.',
    'Hidden. It comes off your site when you publish.': 'Oculta. Sale de tu web cuando publiques.', 'Back on show when you publish.': 'Vuelve a tu web cuando publiques.',
    'It leaves your studio for good, and comes off your site when you next publish.': 'Sale de tu estudio para siempre, y de tu web la próxima vez que publiques.',
    'Keep it': 'Conservarla', 'Delete': 'Borrar', 'Photo replaced': 'Foto cambiada', 'Crop saved': 'Recorte guardado',
    'draft': 'borrador', 'hidden from your site': 'oculta en tu web', 'on your site': 'en tu web',
    // add a work + crop
    'Close without saving': 'Cerrar sin guardar', 'Back': 'Atrás', 'Photos': 'Fotos', 'Take the photo': 'Hacer la foto',
    'Fill the frame, square-on': 'Llena el encuadre, de frente', 'Drop a photo of the painting here': 'Suelta aquí una foto del cuadro',
    'Square-on, in soft daylight': 'De frente, con luz de día suave', 'Retake': 'Repetir', 'Use this photo': 'Usar esta foto', 'Retry': 'Reintentar',
    'Straightening…': 'Enderezando…', 'Saving…': 'Guardando…', 'Uploading…': 'Subiendo…', 'Sending…': 'Enviando…',
    'Couldn’t save that photo. Check your connection and try again.': 'No se ha podido guardar la foto. Revisa la conexión y vuelve a intentarlo.',
    'Couldn’t read that photo. Try another.': 'No se ha podido leer esa foto. Prueba con otra.', 'That isn’t a photo. Try a JPEG or PNG.': 'Eso no es una foto. Prueba con un JPEG o PNG.',
    'Crop to the painting': 'Recortar al cuadro', 'Whole photo': 'Foto entera', 'How this photo goes on your site': 'Cómo va esta foto en tu web',
    'Drag the corners onto the corners of the painting. Edges snap straight as they line up.': 'Arrastra las esquinas a las esquinas del cuadro. Los bordes se enderezan al alinearse.',
    'The whole photo goes on your site, just as it is.': 'La foto entera va a tu web, tal cual.', 'Your photo': 'Tu foto',
    'Top-left corner. Drag it, or use the arrow keys.': 'Esquina superior izquierda. Arrástrala o usa las flechas del teclado.',
    'Top-right corner. Drag it, or use the arrow keys.': 'Esquina superior derecha. Arrástrala o usa las flechas del teclado.',
    'Bottom-right corner. Drag it, or use the arrow keys.': 'Esquina inferior derecha. Arrástrala o usa las flechas del teclado.',
    'Bottom-left corner. Drag it, or use the arrow keys.': 'Esquina inferior izquierda. Arrástrala o usa las flechas del teclado.',
    'New photo': 'Foto nueva', 'Save': 'Guardar',
    'Not on your site until': 'No está en tu web hasta', 'you publish.': 'que publiques.',
    'Name it and price it': 'Ponle nombre y precio', 'Untitled': 'Sin título', 'More details': 'Más detalles',
    'Optional. Add them now or any time later.': 'Opcional. Añádelos ahora o cuando quieras.', 'Save as draft': 'Guardar como borrador', 'Saved as a draft': 'Guardada como borrador',
    // about tab
    'Your words on your site': 'Tus textos en tu web', 'Statement': 'Frase de presentación', 'The line under your name on your homepage.': 'La frase bajo tu nombre en la portada de tu web.',
    'Bio': 'Biografía', 'Your About page. Leave an empty line between paragraphs.': 'Tu página «Sobre mí». Deja una línea en blanco entre párrafos.',
    'Availability': 'Disponibilidad', 'A short line beside your location, like “Commissions open”. Leave it empty to hide it.': 'Una frase corta junto a tu ciudad, como «Acepto encargos». Déjala vacía para ocultarla.',
    'Contact': 'Contacto', 'Email': 'Correo', 'Enquiries about your works go to this email.': 'Las consultas sobre tus obras llegan a este correo.',
    'Finish the address and it saves. Enquiries keep going to your current email until then.': 'Termina la dirección y se guardará. Mientras tanto, las consultas siguen llegando a tu correo actual.',
    'Exhibitions': 'Exposiciones', 'Add an exhibition': 'Añadir exposición', 'Newest first on your site.': 'En tu web, las más recientes primero.',
    'No exhibitions yet. Add your first show and it appears on your site when you publish.': 'Aún no hay exposiciones. Añade la primera y aparecerá en tu web cuando publiques.',
    'Untitled show': 'Exposición sin título', 'Name of the show': 'Nombre de la exposición', 'Gallery or space': 'Galería o espacio', 'City': 'Ciudad', 'Venue': 'Lugar',
    'Solo': 'Individual', 'Group': 'Colectiva', 'Solo show': 'Individual', 'Group show': 'Colectiva', 'Remove': 'Quitar',
    'Removed. It comes off your site when you publish.': 'Quitada. Sale de tu web cuando publiques.', 'this show': 'esta exposición',
    // art-world conventions: exhibitions, born and based, representation, installation views, texts, CV
    'Edition': 'Edición', 'Only for prints and casts': 'Solo para obra gráfica y piezas seriadas',
    'Opens': 'Inauguración', 'Closes': 'Clausura', 'Link': 'Enlace', 'The gallery’s page for the show': 'La página de la galería sobre la exposición',
    'Art fair': 'Feria', 'Selected shows lead your exhibition list.': 'Las exposiciones elegidas encabezan tu lista.',
    'With dates, your site shows the show as current while it’s on, by itself.': 'Con fechas, tu web la muestra como actual mientras esté abierta, sin que hagas nada.',
    'Born and based': 'Origen y residencia', 'Born': 'Nacimiento', 'Lives and works in': 'Vive y trabaja en',
    'One line under your name: “Born 1988, Kalmar. Lives and works in Stockholm.” Leave both empty to hide it.': 'Una línea bajo tu nombre: «Kalmar, 1988. Vive y trabaja en Estocolmo». Déjalos vacíos para ocultarla.',
    'Representation': 'Representación', 'Add a gallery': 'Añadir galería', 'Galleries that represent you.': 'Las galerías que te representan.',
    'Courtesy line': 'Línea de cortesía', 'Adds “All works courtesy the artist and your gallery” under your works.': 'Añade bajo tus obras la línea de cortesía de tu galería.',
    'Installation views': 'Vistas de instalación', 'Add a photo': 'Añadir foto', 'Photos of your work hanging in a show. Real shows only.': 'Fotos de tu obra colgada en una exposición. Solo exposiciones reales.',
    'Texts': 'Textos', 'Add a text': 'Añadir texto', 'Essays, reviews and press about your work.': 'Ensayos, críticas y prensa sobre tu obra.',
    'No galleries. If a gallery represents you, add it and your site says “Represented by” it.': 'Sin galerías. Si una galería te representa, añádela y tu web lo indicará.',
    'No texts yet. Add essays, reviews or press about your work.': 'Aún no hay textos. Añade ensayos, críticas o prensa sobre tu obra.',
    'No installation views. Add real photos of your work hanging in a show.': 'Sin vistas de instalación. Añade fotos reales de tu obra colgada en una exposición.',
    'Gallery': 'Galería', 'Gallery name': 'Nombre de la galería', 'Website': 'Web', 'The gallery’s page about you': 'La página de la galería sobre ti',
    'Title of the essay or article': 'Título del ensayo o artículo', 'Author': 'Autoría', 'Published in': 'Publicado en', 'Magazine, catalogue or website': 'Revista, catálogo o web',
    'Where to read it': 'Dónde leerlo', 'Untitled text': 'Texto sin título', 'Show': 'Exposición', 'Not linked to a show': 'Sin exposición',
    'Photo credit': 'Crédito de la foto', 'Photo: name of the photographer': 'Foto: nombre de quien la hizo',
    'No CV yet. Upload it as a PDF and your site links to it next to your exhibitions.': 'Aún no hay CV. Súbelo en PDF y tu web lo enlazará junto a tus exposiciones.',
    'Upload your CV (PDF)': 'Subir tu CV (PDF)', 'Your CV is uploaded.': 'Tu CV está subido.', 'Open it': 'Abrirlo', 'Replace': 'Cambiar',
    'Uploading your CV…': 'Subiendo tu CV…', 'CV uploaded. It goes on your site when you publish.': 'CV subido. Aparece en tu web cuando publiques.',
    'That isn’t a PDF. Save your CV as a PDF and try again.': 'Eso no es un PDF. Guarda tu CV en PDF y vuelve a intentarlo.',
    'That PDF is over 10 MB. Try a smaller version.': 'Ese PDF pasa de 10 MB. Prueba con una versión más ligera.',
    'The upload didn’t go through. Check your connection and try again.': 'No se ha podido subir. Revisa la conexión y vuelve a intentarlo.',
    'Uploading the photo…': 'Subiendo la foto…', 'this gallery': 'esta galería', 'this text': 'este texto', 'this photo': 'esta foto',
    'Signed in on this device.': 'Sesión iniciada en este dispositivo.', 'Sign out': 'Cerrar sesión',
    'Your site is in English, so write these words in English.': 'Tu web está en inglés: escribe estos textos en inglés.',
    'Your site is in Spanish, so write these words in Spanish.': 'Tu web está en español: escribe estos textos en español.',
    // about tab, grouped (Oct 2026)
    'Everything visitors learn about you, outside the work itself. Changes are kept as you go. Nothing goes live until you publish.': 'Todo lo que las visitas saben de ti, aparte de la obra. Los cambios se guardan sobre la marcha. Nada se publica hasta que pulses Publicar.',
    'About sections': 'Secciones', 'Introduction': 'Presentación', 'Details': 'Datos', 'Record': 'Trayectoria', 'Press and photos': 'Prensa y fotos',
    'The first words visitors read, in your own voice.': 'Las primeras palabras que leen las visitas, con tu propia voz.',
    'Short facts that sit around your name, and where enquiries go.': 'Datos breves junto a tu nombre, y adónde llegan las consultas.',
    'Where your work has been shown and who looks after it.': 'Dónde se ha expuesto tu obra y quién la representa.',
    'What others have written, and your work seen on real walls.': 'Lo que otros han escrito, y tu obra en paredes reales.',
    'One sentence about what you make. It sits under your name.': 'Una frase sobre lo que haces. Va bajo tu nombre.',
    'A few paragraphs in the third person. Leave an empty line between paragraphs.': 'Unos párrafos en tercera persona. Deja una línea en blanco entre párrafos.',
    'One line under your name. Leave both empty to hide it.': 'Una línea bajo tu nombre. Déjalos vacíos para ocultarla.',
    'A short status beside your location. Leave it empty to hide it.': 'Un estado breve junto a tu ciudad. Déjalo vacío para ocultarlo.',
    'Enquiries about your works go to this email. It also shows on your site, so people can write to you.': 'Las consultas sobre tus obras llegan a este correo. También aparece en tu web, para que puedan escribirte.',
    'Listed newest first on your site.': 'En tu web, las más recientes primero.',
    'Galleries that represent you. Your site then says “Represented by”.': 'Las galerías que te representan. Tu web las mostrará como tu representación.',
    'Your full CV as a PDF, linked next to your exhibitions.': 'Tu CV completo en PDF, enlazado junto a tus exposiciones.',
    'Homepage': 'Portada', 'About page': 'Página Sobre ti', 'Under your name': 'Bajo tu nombre', 'Contact form': 'Formulario de contacto',
    'Footer': 'Pie de página', 'Next to exhibitions': 'Junto a las exposiciones', 'Classic homepage': 'Portada Clásica',
    'Empty': 'Vacío', 'Reads as': 'Se lee así', 'Quick add': 'Añadir rápido', 'Instagram': 'Instagram', 'optional': 'opcional',
    'Gallery or venue': 'Galería o espacio', 'Kind of show': 'Tipo de exposición',
    'No galleries yet.': 'Aún no hay galerías.', 'No texts yet.': 'Aún no hay textos.', 'No installation views yet.': 'Aún no hay vistas de instalación.',
    'No CV uploaded.': 'No hay CV subido.', 'Upload PDF': 'Subir PDF',
    // works: filters, numbers, editor sections (Oct 2026)
    'All series': 'Todas las series', 'Show': 'Mostrar', 'Show all works': 'Ver todas las obras', 'No works here.': 'No hay obras aquí.',
    'Drag a work by its handle to rehang it. Numbers show its place on your site.': 'Arrastra cada obra por su asa para cambiar el orden. El número es su lugar en tu web.',
    'Previous work': 'Obra anterior', 'Next work': 'Obra siguiente', 'Sale': 'Venta', 'Status': 'Estado', 'For sale': 'En venta',
    'Shown on your site with its price': 'Aparece en tu web con su precio', 'prints only': 'solo obra gráfica', 'About this work': 'Sobre esta obra',
    'Changes are kept as you go.': 'Los cambios se guardan sobre la marcha.',
    // appearance
    'How your site is dressed': 'Cómo se viste tu web', 'Every combination is designed by Saora.': 'Cada combinación está diseñada por Saora.',
    'Type': 'Tipografía', 'Palette': 'Paleta', 'Selected': 'Elegida', 'On your site': 'En tu web',
    'Warm white walls': 'Paredes blanco cálido', 'Cool grey walls': 'Paredes gris frío', 'Dark walls, brass': 'Paredes oscuras, latón', 'Pure white walls': 'Paredes blanco puro',
    'Designed for you': 'Diseñada para ti', 'Your colours': 'Tus colores',
    'Custom palettes are set up by Saora.': 'Las paletas a medida las prepara Saora.', 'Email us': 'Escríbenos', 'to adjust.': 'para ajustarla.',
    'Choose one of each. Nothing changes on your site until you publish.': 'Elige una de cada. Nada cambia en tu web hasta que publiques.',
    'Your site, previewed': 'Tu web, en vista previa', 'Your site, live preview': 'Tu web, vista previa real', 'Preview size': 'Tamaño de la vista previa',
    'Desktop': 'Ordenador', 'Phone': 'Móvil',
    'Your real site, in the look you’ve picked. Tap around. It only changes for visitors when you publish.': 'Tu web real, con el aspecto que has elegido. Navega por ella. Para tus visitas solo cambia cuando publiques.',
    'Your site, dressed in the type and palette you’ve chosen': 'Tu web, con la tipografía y la paleta que has elegido',
    // publish bar + preview
    'Waiting to publish': 'Pendiente de publicar', 'New appearance · not yet live': 'Aspecto nuevo · aún sin publicar', 'Preview': 'Vista previa', 'Publish': 'Publicar',
    'Publishing': 'Publicando', 'Live on your site': 'Ya está en tu web', 'Saved. Your site will update in a few minutes': 'Guardado. Tu web se actualizará en unos minutos',
    'Couldn’t publish just now. Your changes are safe; try again in a minute.': 'No se ha podido publicar ahora. Tus cambios están a salvo; inténtalo en un minuto.',
    'Preview · how your site will look': 'Vista previa · así se verá tu web', 'Close preview': 'Cerrar vista previa',
    'a minute or two': 'uno o dos minutos', 'about a minute': 'un minuto', 'new hanging order': 'nuevo orden', 'new appearance': 'aspecto nuevo',
    'exhibitions updated': 'exposiciones actualizadas', 'About edited': 'textos editados', 'mailing list updated': 'lista de correo actualizada',
    'New look': 'Aspecto nuevo', 'On your site now': 'En tu web ahora', 'Keep live look': 'Mantener el aspecto actual', 'Back to the look on your site.': 'De vuelta al aspecto de tu web.',
    'galleries updated': 'galerías actualizadas', 'installation views updated': 'vistas de instalación actualizadas', 'texts updated': 'textos actualizados',
    'Couldn’t save that change. Check your connection and try again.': 'No se ha podido guardar el cambio. Revisa la conexión y vuelve a intentarlo.',
    'Your studio was changed on another device. It now shows the latest version.': 'Tu estudio se cambió en otro dispositivo. Ahora ves la versión más reciente.',
    // sign in + errors
    'Sign in to your studio': 'Entra en tu estudio',
    'Enter the email address Saora has for you. We’ll send a link that opens your studio. No password needed.': 'Escribe el correo que Saora tiene tuyo. Te enviaremos un enlace que abre tu estudio. Sin contraseña.',
    'Email me a link': 'Envíame un enlace', 'Just looking?': '¿Solo mirando?', 'See the demo studio': 'Ver el estudio de demostración',
    'That email address doesn’t look complete.': 'Ese correo no parece completo.',
    'Email sign-in isn’t switched on yet. Ask James for your private link.': 'La entrada por correo aún no está activada. Pídele a James tu enlace privado.',
    'That didn’t go through. Check your connection and try again.': 'No se ha podido enviar. Revisa la conexión y vuelve a intentarlo.',
    'Check your email. If': 'Revisa tu correo. Si', 'belongs to a Saora artist, a link is on its way. It works once, for the next 20 minutes.': 'pertenece a un artista de Saora, el enlace va de camino. Funciona una vez, durante 20 minutos.',
    'You’re signed in': 'Ya has entrado', 'This device stays signed in.': 'Este dispositivo sigue con la sesión iniciada.', 'Go to your works': 'Ir a tus obras',
    'That sign-in link has expired': 'Ese enlace ha caducado', 'This sign-in link isn’t working': 'Este enlace no funciona', 'Your studio couldn’t load': 'Tu estudio no ha podido cargarse',
    'Links work once, for 20 minutes.': 'Los enlaces funcionan una vez, durante 20 minutos.', 'Get a new link': 'Pide uno nuevo', ', or ask James for your private link.': ', o pídele a James tu enlace privado.',
    'Check your connection and try again in a minute.': 'Revisa la conexión y vuelve a intentarlo en un minuto.'
  };

  /* ---------- phrases with a number or a name in them ---------- */
  var n = function (k, one, many) { return k + ' ' + (+k === 1 ? one : many); };
  var RX = [
    [/^(\d+) (person|people)$/, function (m) { return n(m[1], 'persona', 'personas'); }],
    [/^Remove (.+@.+)$/, function (m) { return 'Quitar ' + m[1]; }],
    [/^Label for view (\d+)$/, function (m) { return 'Etiqueta de la vista ' + m[1]; }],
    [/^Move view (\d+) earlier$/, function (m) { return 'Mover la vista ' + m[1] + ' antes'; }],
    [/^Remove view (\d+)$/, function (m) { return 'Quitar la vista ' + m[1]; }],
    [/^(\d+) paragraphs?$/, function (m) { return n(m[1], 'párrafo', 'párrafos'); }],
    [/^(\d+) works?$/, function (m) { return n(m[1], 'obra', 'obras'); }],
    [/^(\d+) new works?$/, function (m) { return +m[1] === 1 ? '1 obra nueva' : m[1] + ' obras nuevas'; }],
    [/^(\d+) price changes?$/, function (m) { return n(m[1], 'cambio de precio', 'cambios de precio'); }],
    [/^(\d+) marked sold$/, function (m) { return +m[1] === 1 ? '1 vendida' : m[1] + ' vendidas'; }],
    [/^(\d+) works? edited$/, function (m) { return +m[1] === 1 ? '1 obra editada' : m[1] + ' obras editadas'; }],
    [/^(\d+) hidden$/, function (m) { return +m[1] === 1 ? '1 oculta' : m[1] + ' ocultas'; }],
    [/^(\d+) back on show$/, function (m) { return m[1] + ' de vuelta en la web'; }],
    [/^(\d+) removed$/, function (m) { return +m[1] === 1 ? '1 quitada' : m[1] + ' quitadas'; }],
    [/^Work (\d+) of (\d+)(?: · (Draft|Hidden))?$/, function (m) { return 'Obra ' + m[1] + ' de ' + m[2] + (m[3] ? ' · ' + (m[3] === 'Draft' ? 'Borrador' : 'Oculta') : ''); }],
    [/^(\d+) of (\d+) shown\.$/, function (m) { return m[1] + ' de ' + m[2] + ' a la vista.'; }],
    [/^Add a work · (\d) of (\d)$/, function (m) { return 'Añadir obra · ' + m[1] + ' de ' + m[2]; }],
    [/^Welcome, (.+)$/, function (m) { return 'Hola, ' + m[1]; }],
    [/^Move (.+)\. Drag, or use the arrow keys\.$/, function (m) { return 'Mover ' + m[1] + '. Arrástrala o usa las flechas del teclado.'; }],
    [/^(.+), edit$/, function (m) { return m[1] + ', editar'; }],
    [/^Deleted (.+)$/, function (m) { return 'Borrada: ' + m[1]; }],
    [/^Delete (.+)\?$/, function (m) { return '¿Borrar ' + m[1] + '?'; }],
    [/^Remove (.+)\?$/, function (m) { return '¿Quitar ' + m[1] + '?'; }],
    [/^Was (.+) on your site$/, function (m) { return 'En tu web: ' + m[1]; }],
    [/^Publishing… your site updates in (.+)$/, function (m) { return 'Publicando… tu web se actualiza en ' + (ES[m[1]] || m[1]); }],
    [/^(.+) type on (.+)$/, function (m) { return m[1] + ' con ' + (ES[m[2]] || m[2]); }]
  ];

  function pick() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'en' || saved === 'es') return saved;
    return /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
  }
  var lang = pick();
  document.documentElement.lang = lang;

  function one(k) {
    if (Object.prototype.hasOwnProperty.call(ES, k)) return ES[k];
    for (var i = 0; i < RX.length; i++) { var m = k.match(RX[i][0]); if (m) return RX[i][1](m); }
    return null;
  }
  /* Translate one piece of text, keeping its surrounding spaces. Lists joined by " · " go part by part. */
  function tr(s) {
    if (lang !== 'es' || !s) return s;
    var k = s.trim(); if (!k) return s;
    var v = one(k);
    if (v == null && k.indexOf(' · ') > 0) {
      var parts = k.split(' · '), any = false;
      parts = parts.map(function (p) { var x = one(p); if (x != null) { any = true; return x; } return p; });
      if (any) v = parts.join(' · ');
    }
    return v == null ? s : s.replace(k, v);
  }

  // Never look inside these. Form fields are visited for their placeholder/label, never for what's typed in them.
  var SKIP = { SCRIPT: 1, STYLE: 1, SVG: 1, CODE: 1 };
  var FIELD = { TEXTAREA: 1, INPUT: 1 };
  var ATTRS = ['aria-label', 'placeholder', 'title'];
  function kept(el) { return el.closest && el.closest('[translate="no"]'); }
  function translate(root) {
    if (lang !== 'es' || !root) return;
    if (root.nodeType === 3) { if (root.parentElement && !kept(root.parentElement) && !SKIP[root.parentElement.tagName] && !FIELD[root.parentElement.tagName]) { var t0 = tr(root.nodeValue); if (t0 !== root.nodeValue) root.nodeValue = t0; } return; }
    if (root.nodeType !== 1 || SKIP[root.tagName] || kept(root)) return;
    ATTRS.forEach(function (a) { if (root.hasAttribute(a)) { var v = root.getAttribute(a), t1 = tr(v); if (t1 !== v) root.setAttribute(a, t1); } });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (node.nodeType === 1) return SKIP[node.tagName] || node.getAttribute('translate') === 'no' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    // A label can carry its own Spanish when the English word means different things in different places.
    var own = root.querySelectorAll ? root.querySelectorAll('[data-es]') : [];
    Array.prototype.forEach.call(own, function (el) { if (!kept(el) && el.textContent !== el.dataset.es) el.textContent = el.dataset.es; });
    if (root.dataset && root.dataset.es && root.textContent !== root.dataset.es) root.textContent = root.dataset.es;
    for (var node = w.nextNode(); node; node = w.nextNode()) {
      if (node.nodeType === 3) { if (FIELD[node.parentNode.tagName]) continue; var t = tr(node.nodeValue); if (t !== node.nodeValue) node.nodeValue = t; }
      else ATTRS.forEach(function (a) { if (node.hasAttribute(a)) { var v2 = node.getAttribute(a), t2 = tr(v2); if (t2 !== v2) node.setAttribute(a, t2); } });
    }
  }

  // Whatever the app draws, translate it as it lands.
  if (lang === 'es') {
    var start = function () {
      translate(document.body);
      new MutationObserver(function (list) {
        list.forEach(function (m) {
          if (m.type === 'characterData') translate(m.target);
          else if (m.type === 'attributes') translate(m.target);
          else m.addedNodes.forEach(translate);
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }

  window.SaoraI18n = {
    get lang() { return lang; },
    t: tr,
    /* The site's currency (set by the app once the studio loads). €1,650 in English, 1.650 € in Spanish. */
    currency: 'EUR',
    symbol: function () { return { EUR: '€', GBP: '£', USD: '$' }[this.currency] || '€'; },
    money: function (v) {
      var x = Number(v || 0), sym = this.symbol();
      return lang === 'es'
        ? new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' }).format(x) + ' ' + sym
        : sym + x.toLocaleString('en-IE', { maximumFractionDigits: 0 });
    },
    /* Switch language: remembered on this device (and in the artist's studio, by the app), then redraw. */
    set: function (l, noReload) {
      if (l !== 'en' && l !== 'es') return;
      try { localStorage.setItem(KEY, l); } catch (e) {}
      if (!noReload && l !== lang) location.reload();
    }
  };
})();
