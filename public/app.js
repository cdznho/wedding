import inviteeNames from './invitees.js';

const app = document.querySelector('#app');
const guestTemplate = document.querySelector('#guest-template');
const plannerTemplate = document.querySelector('#planner-template');

let state = null;
let stateMode = 'api';
let stateScope = '';
let plannerUser = null;
let inviteeDirectory = Array.isArray(inviteeNames) ? inviteeNames : [];
let inviteeRecords = [];
let taskFilter = 'all';
let inviteeFilter = 'all';
let inviteeQuery = '';
let currentLang = (() => { try { return localStorage.getItem('mc_lang') || 'en'; } catch { return 'en'; } })();
let countdownInterval = null;

const WEDDING_DATE = new Date('2027-05-01T17:00:00-05:00');
const PLANNER_ADMIN_EMAIL = 'cedric@agenticautomates.com';

// ===================== TRANSLATIONS =====================
const TRANSLATIONS = {
  en: {
    nav_weekend: 'Weekend', nav_details: 'Details', nav_rsvp: 'RSVP ✦',
    audio_play: 'Play ocean', audio_pause: 'Pause ocean',
    footer_left: 'M × C · MMXXVII', footer_center: 'See you in Playa del Carmen.', footer_right: 'Made with love · Not transferable',

    hero_kicker_1: 'Boarding pass · Personal invitation', hero_kicker_2: 'Welcome aboard',
    hero_route_1: 'From Irapuato', hero_route_2: 'and Wevelgem',
    hero_route_3: 'to the rest of the world', hero_route_destination: 'Playa del Carmen · 01.05.27',
    hero_countdown_label: 'Countdown · celebration',
    hero_cd_days: 'Days', hero_cd_hours: 'Hours', hero_cd_minutes: 'Minutes', hero_cd_seconds: 'Seconds',
    hero_savedate: 'Save the date', hero_date_full: 'Friday, April 30 & Saturday, May 1, 2027',
    hero_where: 'Blue Venado · Playa del Carmen',
    hero_scroll_hint: 'Scroll for the full story ↓',
    hero_seal_label: 'PLAYA DEL CARMEN · MÉXICO · MAY 01 · 2027',
    hero_polaroid_teotihuacan: 'TEOTIHUACÁN · 05:42 AM',
    hero_polaroid_dubai: 'DUBAI · RED DUNES',
    hero_stamp_text: 'ARRIVING', hero_stamp_sub: 'MAY 2027',

    marquee: 'MARIANA & CEDRIC · PLAYA DEL CARMEN 2027 · ☀ · SAVE THE DATE · ☀ · A WEDDING BY THE SEA · ☀ · ',

    story_chapter: 'Chapter One · Mexico City',
    story_title_a: 'A ', story_title_b: 'Le Wagon', story_title_c: ' love story.',
    story_p1: 'We met in Mexico City. Cedric flew in to teach Data Science at Le Wagon; Mariana was part of the Le Wagon Mexico team that kept the whole thing running. One batch turned into one kiss, then a trip to Quintana Roo, then a whole world of stamps in the passport.',
    story_p2: "Four years later, we'd like to add one more stamp — and we'd love you there.",
    story_stamp_location: 'Riviera Maya, Quintana Roo',
    story_polaroid_gto: 'GUANAJUATO', story_polaroid_pe: 'PUERTO ESCONDIDO', story_polaroid_nb: 'NINH BÌNH',
    story_stamp: 'EST. 2024', story_stamp_sub: 'MÉXICO',

    weekend_chapter: 'Chapter Two · Six days',
    weekend_title_a: 'The ', weekend_title_b: 'weekend', weekend_title_c: ' itinerary',
    weekend_range: 'Apr 29 — May 4', weekend_city: 'Riviera Maya, QR',

    thu_day: 'Thursday', thu_date: 'April 29', thu_key: 'THU', thu_title: 'Icebreaker activity',
    thu_b1_time: 'Day trip', thu_b1_label: 'Snorkeling on Cozumel', thu_b1_desc: 'Optional pre-wedding adventure in turquoise water, with time to meet other guests before the weekend begins.',
    thu_stamp: 'OPTIONAL',

    fri_day: 'Friday', fri_date: 'April 30', fri_key: 'FRI', fri_title: 'Official Ceremony', fri_official_title: 'Official Ceremony',
    fri_b1_time: '5 PM', fri_b1_label: 'Ceremony at the cenote · ends at 6:30 PM', fri_b1_desc: 'We gather by the water for the ceremony. The ceremony ends around 6:30 PM, followed by time for pictures and the option to swim in the cenote until 8 PM — please bring swim clothes.',
    fri_b2_time: '8 PM', fri_b2_label: 'Intimate family dinner · invite-only', fri_b2_desc: 'The couple will have dinner with their intimate family after the ceremony. This dinner is invite-only.',
    fri_stamp: 'CEREMONY',

    sat_day: 'Saturday', sat_date: 'May 1', sat_key: 'SAT', sat_title: 'Celebration & Party Time',
    sat_b1_time: '5 PM onward', sat_b1_label: 'Dinner & Dancing', sat_b1_desc: "Guests are expected at Blue Venado at 5 PM for dinner, toasts, music, and dancing. Send us your song request — we'll play it.",
    sat_stamp: 'PARTY',

    sun_day: 'Sunday', sun_date: 'May 2', sun_key: 'SUN', sun_title: 'Recovery day',
    sun_b1_time: '', sun_b1_label: 'No planned activity · city centre suggestion', sun_b1_desc: 'No activity is planned from our side. If you have not visited Playa del Carmen city centre yet, we recommend exploring it at your own pace.',
    sun_stamp: 'OPTIONAL', sun_place: 'Playa del Carmen city centre · no planned meet-up', sun_detail: 'No activity is planned from our side on Sunday. If you have not visited Playa del Carmen city centre yet, we recommend exploring its streets, shops, and restaurants at your own pace.',

    mon_day: 'Monday', mon_date: 'May 3', mon_key: 'MON', mon_title: 'Chichén Itzá',
    mon_b1_time: 'Day trip', mon_b1_label: 'Chichén Itzá', mon_b1_desc: 'Optional trip to the pyramid. Bring sunglasses, comfortable shoes, and curiosity.',
    mon_stamp: 'OPTIONAL', mon_place: 'Chichén Itzá, Yucatán', mon_detail: 'We leave Playa del Carmen at 10 AM. The ride is around 2 hours 30 minutes each way. Bring water, mosquito spray, and something to cover you from the heat. Tickets cost 700 Mexican pesos and will be bought on site. We will arrange private transportation and share more logistics later.',

    tue_day: 'Tuesday', tue_date: 'May 4', tue_key: 'TUE', tue_title: 'Xcaret',
    tue_b1_time: 'Afternoon / evening', tue_b1_label: 'Xcaret', tue_b1_desc: 'Optional visit for underground rivers, jungle, shows, and Mexican hospitality.',
    tue_stamp: 'OPTIONAL', tue_place: 'Xcaret Park entrance · meet at 11 AM', tue_detail: 'Xcaret is a great place to visit because it combines nature, Mexican culture, history, and adventure all in one beautiful setting. You can swim in underground rivers, see local wildlife, explore Mayan traditions, relax by the Caribbean Sea, and enjoy colourful cultural performances. It is especially nice if you want a fun day out while also experiencing some of Mexico’s traditions and natural beauty. We recommend taking Uber. The estimated price for the park ticket is around €100 per person, and we will meet at the Park entrance at 11 AM.',

    gem_day: 'Hidden gem', gem_date: 'Worth the detour', gem_key: 'GEM', gem_title: 'Holbox',
    gem_b1_time: 'Optional day trip', gem_b1_label: 'Holbox Island', gem_b1_desc: 'A slower island escape for anyone extending their stay in Quintana Roo.',
    gem_stamp: 'HIDDEN GEM', gem_not_planned: 'Outside the plan · hidden gem', gem_not_planned_desc: 'A personal suggestion for anyone extending their stay — this is not part of the official wedding planning.', gem_contact_desc: 'Want more tips for Mexico if you have extra time? Contact either one of us.', gem_place: 'Holbox Island, Quintana Roo', gem_detail: 'If you are extending your stay, Holbox is a beautiful slower-paced escape: sandy streets, quiet beaches, and a different side of the Caribbean coast.',

    thu_place: 'Cozumel · meet at Ultramar Ferry Playa del Carmen', thu_detail: 'Meet at 2 PM at Ultramar Ferry Playa del Carmen, then travel to Cozumel for snorkeling and time to meet other guests. We expect to be back in Playa del Carmen around 6 PM. Estimated price: around €50 per person.',
    fri_ceremony_place: 'Cenote Taak Bi Ha, Parque Dos Ojos', fri_ceremony_detail: 'The official ceremony starts at 5 PM and will end around 6:30 PM. From then until 8 PM there will be time for pictures and swimming in the cenote. Dress code: beach formal. It will be hot, but you will be able to swim in the cenote after the ceremony. We will offer transportation options from Playa del Carmen to the cenote.',
    fri_dinner_place: 'Invite-only · location shared privately', fri_dinner_detail: 'At 8 PM, the couple will have dinner with their intimate family. This is an invite-only dinner and is not part of the guest itinerary.',
    sat_party_place: 'Blue Venado, Playa del Carmen', sat_party_detail: 'Guests are expected at Blue Venado at 5 PM for dinner, toasts, music, and dancing. Dress code: beach formal. It will be hot, but we expect a little breeze. For the men: feel free to come in formal shorts and/or short sleeves. We will offer transportation options from Playa del Carmen to Blue Venado.',
    event_read_more: 'Read more', event_detail_kicker: 'A closer look', event_detail_back: 'Back to itinerary', event_detail_when: 'When', event_detail_where: 'Where', event_detail_note: 'Good to know', event_detail_map: 'Open location in Maps ↗', event_detail_map_cozumel: 'Open Cozumel map ↗', event_detail_map_ferry: 'Open ferry meeting point ↗', event_detail_map_blue_venado: 'Open Blue Venado map ↗', event_detail_map_city: 'Open city centre map ↗', event_detail_map_chichen: 'Open Chichén Itzá map ↗', event_detail_map_xcaret: 'Open Xcaret map ↗', event_detail_invite_only: 'Invite-only', event_detail_optional: 'Optional plan', event_detail_dress_code: 'Dress code', dress_code_beach_formal: 'Beach formal', event_detail_no_map: 'Map link coming soon.', event_detail_no_location: 'Final location details will be shared privately.',

    details_chapter: 'Chapter Three · Logistics',
    details_title_a: 'Everything you need to ', details_title_b: 'pack', details_title_c: '.',
    stay_kicker: '01 — Where to stay', stay_name: 'Occidental at Xcaret Destination',
    stay_desc: 'No hotel is provided by us, so please arrange your own accommodation. The couple will stay at Occidental at Xcaret Destination, and you are welcome to stay in the same hotel. We have included suggestions to help you choose.',
    stay_promo: 'Check the current promotion ↗',
    stay_airport_label: 'Airport', stay_airport_value: 'CUN',
    stay_transfer_label: 'Wedding venue', stay_transfer_value: 'Blue Venado',
    stay_arrival_label: 'Couple arrival', stay_arrival_value: 'Wed Apr 28',
    stay_departure_label: 'Couple departure', stay_departure_value: 'Wed May 5',
    stay_cta: 'See three hotel suggestions →',

    dress_kicker: '02 — Dress code', dress_title: 'Beach formal.',
    dress_desc_a: 'Think flowy, breathable, unfussy. Linen suits, long dresses, something you can dance in. ',
    dress_desc_bold: 'Bring swim clothes for the cenote ceremony day.',
    dress_tag_linen: 'Linen', dress_tag_flowy: 'Flowy', dress_tag_breathable: 'Breathable',
    dress_tag_noheels: 'No heels on sand', dress_tag_colors: 'Swimwear for Friday',

    faq_title: 'Good questions',
    faq_q1: 'What language will the ceremony be in?',
    faq_a1: "The ceremony will be in Spanish, but we'll provide a little overview in English.",
    faq_q2: 'Can I bring a plus-one?',
    faq_a2: 'For one plus-one, find the name in the RSVP by typing the first three letters of the first name. If the name does not appear, please reach out to Mariana or Cedric directly.',
    faq_q3: 'Are kids invited?',
    faq_a3: "Adult-focused weekend, but please reach out directly if you're traveling with little ones — we'll figure it out together.",
    faq_q4: 'What about the cenote?',
    faq_a4: 'The Friday ceremony is at 5 PM at the cenote. After the ceremony there will be the option to swim, so bring swim clothes and a small towel.',
    faq_q5: 'Any dietary needs?',
    faq_a5: "Let us know on the RSVP form — we'll make sure everyone is fed and happy.",
    faq_q6: 'Where should I stay?',
    faq_a6: 'The couple will stay at Occidental at Xcaret Destination from Wednesday, April 28 until Wednesday, May 5. Feel free to stay in the same hotel or', faq_a6_cta: 'See hotel suggestions ↗', faq_a6_tail: 'The couple will not provide accommodation.',

    rsvp_chapter: 'Chapter Four · Your seat',
    rsvp_title_a: 'Please ', rsvp_title_b: 'RSVP', rsvp_title_c: ' by 1 December 2026.',
    rsvp_name: 'Full name *', rsvp_whatsapp: 'WhatsApp number',
    rsvp_lookup: 'Find your name in the guest list', rsvp_lookup_placeholder: 'Type the first 3 letters of your first name', rsvp_lookup_new: 'New RSVP / enter a different name', rsvp_lookup_help: 'Type the first three letters of your first name to find your invitation.', rsvp_lookup_no_match: 'No invited name matches those letters.',
    rsvp_attending: 'Will you attend? *',
    rsvp_yes: 'Joyfully attending', rsvp_no: 'Sadly, cannot make it',
    rsvp_plusone: 'Plus-one name (if applicable)', rsvp_song: 'Song request 🎵',
    rsvp_song_ph: 'What would get you on the dance floor?',
    rsvp_diet: 'Dietary needs', rsvp_diet_ph: 'Veg, gluten-free, allergies…',
    rsvp_notes: 'Notes for us', rsvp_notes_ph: "Anything you'd like us to know.",
    rsvp_activities: 'Optional activities', rsvp_activity_yes: 'Yes', rsvp_activity_no: 'No', rsvp_activity_maybe: 'Maybe', rsvp_activity_thu: 'Thursday · Cozumel icebreaker', rsvp_activity_mon: 'Monday · Chichén Itzá', rsvp_activity_tue: 'Tuesday · Xcaret', rsvp_activity_required: 'Please select Yes, No, or Maybe for every optional activity.',
    rsvp_boarding: 'Boarding pass · no. 0001',
    rsvp_submit: 'Send my RSVP ✈',
    rsvp_received: 'RECEIVED', rsvp_received_sub: 'MARIANA & CEDRIC · CUN 2027',
    rsvp_thanks_yes: 'Thank you — see you on the sand.',
    rsvp_thanks_no: "We'll miss you — thank you for letting us know.",
    rsvp_detail_yes: "We've got your details. We'll be in touch with updates.",
    rsvp_detail_no: "We hope to celebrate with you next time you're in town.",
    rsvp_saving: 'Saving…', rsvp_error: 'Something went wrong. Please try again.',
  },

  es: {
    nav_weekend: 'Fin de semana', nav_details: 'Detalles', nav_rsvp: 'Confirmar ✦',
    audio_play: 'Sonido del mar', audio_pause: 'Pausar mar',
    footer_left: 'M × C · MMXXVII', footer_center: 'Nos vemos en Playa del Carmen.', footer_right: 'Hecho con amor · Intransferible',

    hero_kicker_1: 'Pase de abordar · Invitación personal', hero_kicker_2: 'Bienvenidos a bordo',
    hero_route_1: 'Desde Irapuato', hero_route_2: 'y Wevelgem',
    hero_route_3: 'hacia el resto del mundo', hero_route_destination: 'Playa del Carmen · 01.05.27',
    hero_countdown_label: 'Cuenta regresiva · celebración',
    hero_cd_days: 'Días', hero_cd_hours: 'Horas', hero_cd_minutes: 'Minutos', hero_cd_seconds: 'Segundos',
    hero_savedate: 'Reserva la fecha', hero_date_full: 'Viernes 30 de abril y sábado 1 de mayo de 2027',
    hero_where: 'Blue Venado · Playa del Carmen',
    hero_scroll_hint: 'Desliza para la historia completa ↓',
    hero_seal_label: 'PLAYA DEL CARMEN · MÉXICO · 01 DE MAYO · 2027',
    hero_polaroid_teotihuacan: 'TEOTIHUACÁN · 05:42 AM',
    hero_polaroid_dubai: 'DUBÁI · DUNAS ROJAS',
    hero_stamp_text: 'LLEGANDO', hero_stamp_sub: 'MAYO 2027',

    marquee: 'MARIANA & CEDRIC · PLAYA DEL CARMEN 2027 · ☀ · RESERVA LA FECHA · ☀ · UNA BODA JUNTO AL MAR · ☀ · ',

    story_chapter: 'Capítulo Uno · Ciudad de México',
    story_title_a: 'Una historia de amor de ', story_title_b: 'Le Wagon', story_title_c: '.',
    story_p1: 'Nos conocimos en la Ciudad de México. Cedric vino a dar clases de Data Science en Le Wagon; Mariana era parte del equipo de Le Wagon México que hacía que todo funcionara. Un batch se volvió un beso, luego un viaje a Quintana Roo, y luego un mundo entero de sellos en el pasaporte.',
    story_p2: 'Cuatro años después, queremos agregar un sello más — y nos encantaría que estuvieras ahí.',
    story_stamp_location: 'Riviera Maya, Quintana Roo',
    story_polaroid_gto: 'GUANAJUATO', story_polaroid_pe: 'PUERTO ESCONDIDO', story_polaroid_nb: 'NINH BÌNH',
    story_stamp: 'DESDE 2024', story_stamp_sub: 'MÉXICO',

    weekend_chapter: 'Capítulo Dos · Seis días',
    weekend_title_a: 'El ', weekend_title_b: 'itinerario', weekend_title_c: ' del fin de semana',
    weekend_range: '29 abr — 4 may', weekend_city: 'Riviera Maya, QR',

    thu_day: 'Jueves', thu_date: '29 de abril', thu_key: 'JUE', thu_title: 'Actividad rompehielos',
    thu_b1_time: 'Excursión', thu_b1_label: 'Snorkel en Cozumel', thu_b1_desc: 'Aventura opcional antes de la boda en agua turquesa, para conocer a otros invitados antes de que empiece el fin de semana.',
    thu_stamp: 'OPCIONAL',

    fri_day: 'Viernes', fri_date: '30 de abril', fri_key: 'VIE', fri_title: 'Ceremonia oficial', fri_official_title: 'Ceremonia oficial',
    fri_b1_time: '5 PM', fri_b1_label: 'Ceremonia en el cenote · termina a las 18:30', fri_b1_desc: 'Nos reuniremos junto al agua para la ceremonia. La ceremonia termina alrededor de las 18:30; después habrá tiempo para fotos y opción de nadar en el cenote hasta las 20:00 — por favor trae traje de baño.',
    fri_b2_time: '8 PM', fri_b2_label: 'Cena familiar íntima · solo con invitación', fri_b2_desc: 'La pareja cenará con su familia íntima después de la ceremonia. Esta cena es solo con invitación.',
    fri_stamp: 'CEREMONIA',

    sat_day: 'Sábado', sat_date: '1 de mayo', sat_key: 'SÁB', sat_title: 'Celebración y fiesta',
    sat_b1_time: 'Desde las 5 PM', sat_b1_label: 'Cena y baile', sat_b1_desc: 'Los invitados deberán llegar a Blue Venado a las 5 PM para la cena, los brindis, la música y el baile. Mándanos tu canción — la ponemos.',
    sat_stamp: 'FIESTA',

    sun_day: 'Domingo', sun_date: '2 de mayo', sun_key: 'DOM', sun_title: 'Día de recuperación',
    sun_b1_time: '', sun_b1_label: 'Sin actividad planeada · sugerencia del centro', sun_b1_desc: 'No hemos planeado ninguna actividad. Si aún no has visitado el centro de Playa del Carmen, te recomendamos explorarlo a tu ritmo.',
    sun_stamp: 'OPCIONAL', sun_place: 'Centro de Playa del Carmen · sin encuentro planeado', sun_detail: 'El domingo no hemos planeado ninguna actividad. Si aún no has visitado el centro de Playa del Carmen, te recomendamos recorrer sus calles, tiendas y restaurantes a tu ritmo.',

    mon_day: 'Lunes', mon_date: '3 de mayo', mon_key: 'LUN', mon_title: 'Chichén Itzá',
    mon_b1_time: 'Excursión', mon_b1_label: 'Chichén Itzá', mon_b1_desc: 'Viaje opcional a la pirámide. Trae lentes de sol, zapatos cómodos y curiosidad.',
    mon_stamp: 'OPCIONAL', mon_place: 'Chichén Itzá, Yucatán', mon_detail: 'Saldremos de Playa del Carmen a las 10 AM. El trayecto dura unas 2 horas y 30 minutos por trayecto. Lleva agua, repelente de mosquitos y algo para cubrirte del calor. Las entradas cuestan 700 pesos mexicanos, o 300 MXN para residentes locales, y se comprarán en el lugar. Organizaremos transporte privado y compartiremos más información logística después.',

    tue_day: 'Martes', tue_date: '4 de mayo', tue_key: 'MAR', tue_title: 'Xcaret',
    tue_b1_time: 'Tarde / noche', tue_b1_label: 'Xcaret', tue_b1_desc: 'Visita opcional para ríos subterráneos, jungla, espectáculos y hospitalidad mexicana.',
    tue_stamp: 'OPCIONAL', tue_place: 'Entrada del parque Xcaret · encuentro a las 11 AM', tue_detail: 'Xcaret es un gran lugar para visitar porque combina naturaleza, cultura mexicana, historia y aventura en un mismo entorno. Puedes nadar en ríos subterráneos, ver fauna local, conocer tradiciones mayas, relajarte junto al Caribe y disfrutar espectáculos culturales llenos de color. Recomendamos tomar Uber. El precio estimado de la entrada al parque es de unos €100 por persona y nos encontraremos en la entrada del parque a las 11 AM.',

    gem_day: 'Lugar especial', gem_date: 'Vale la pena', gem_key: 'GEM', gem_title: 'Holbox',
    gem_b1_time: 'Excursión opcional', gem_b1_label: 'Isla Holbox', gem_b1_desc: 'Una escapada tranquila para quienes extiendan su estancia en Quintana Roo.',
    gem_stamp: 'LUGAR ESPECIAL', gem_not_planned: 'Fuera del plan · lugar especial', gem_not_planned_desc: 'Una sugerencia personal para quienes extiendan su estancia; no forma parte de la planificación oficial de la boda.', gem_contact_desc: '¿Quieres más consejos para visitar México si tienes tiempo extra? Contacta a cualquiera de los dos.', gem_place: 'Isla Holbox, Quintana Roo', gem_detail: 'Si extiendes tu estancia, Holbox es una escapada caribeña más tranquila: calles de arena, playas silenciosas y otra cara de la costa.',

    thu_place: 'Cozumel · encuentro en Ultramar Ferry Playa del Carmen', thu_detail: 'Encuéntranos a las 2 PM en Ultramar Ferry Playa del Carmen. Viajaremos a Cozumel para hacer snorkel y conocernos antes de la boda. Regresaremos a Playa del Carmen alrededor de las 6 PM. Precio estimado: unos €50 por persona.',
    fri_ceremony_place: 'Cenote Taak Bi Ha, Parque Dos Ojos', fri_ceremony_detail: 'La ceremonia oficial empieza a las 5 PM y terminará alrededor de las 6:30 PM. Desde ese momento hasta las 8 PM habrá tiempo para fotos y para nadar en el cenote. Dress code: formal de playa. Hará calor, pero podrás nadar después de la ceremonia. Ofreceremos opciones de transporte desde Playa del Carmen hasta el cenote.',
    fri_dinner_place: 'Solo con invitación · ubicación privada', fri_dinner_detail: 'A las 8 PM, la pareja cenará con su familia íntima. Esta cena es solo con invitación y no forma parte del itinerario general.',
    sat_party_place: 'Blue Venado, Playa del Carmen', sat_party_detail: 'Los invitados deberán llegar a Blue Venado a las 5 PM para la cena, los brindis, la música y el baile. Dress code: formal de playa. Hará calor, pero esperamos una pequeña brisa. Para los hombres: pueden llevar shorts formales y/o mangas cortas. Ofreceremos opciones de transporte desde Playa del Carmen hasta Blue Venado.',
    event_read_more: 'Leer más', event_detail_kicker: 'Más de cerca', event_detail_back: 'Volver al itinerario', event_detail_when: 'Cuándo', event_detail_where: 'Dónde', event_detail_note: 'Para tener en cuenta', event_detail_map: 'Abrir ubicación en Maps ↗', event_detail_map_cozumel: 'Abrir mapa de Cozumel ↗', event_detail_map_ferry: 'Abrir punto de encuentro del ferry ↗', event_detail_map_blue_venado: 'Abrir mapa de Blue Venado ↗', event_detail_map_city: 'Abrir mapa del centro ↗', event_detail_map_chichen: 'Abrir mapa de Chichén Itzá ↗', event_detail_map_xcaret: 'Abrir mapa de Xcaret ↗', event_detail_invite_only: 'Solo con invitación', event_detail_optional: 'Plan opcional', event_detail_dress_code: 'Dress code', dress_code_beach_formal: 'Formal de playa', event_detail_no_map: 'El enlace del mapa estará disponible pronto.', event_detail_no_location: 'La ubicación final se compartirá en privado.',

    details_chapter: 'Capítulo Tres · Logística',
    details_title_a: 'Todo lo que necesitas ', details_title_b: 'empacar', details_title_c: '.',
    stay_kicker: '01 — Dónde hospedarse', stay_name: 'Occidental at Xcaret Destination',
    stay_desc: 'Nosotros no proporcionamos hotel, así que organiza tu propio alojamiento. La pareja se hospedará en Occidental at Xcaret Destination y puedes alojarte en el mismo hotel. Hemos incluido sugerencias para ayudarte a elegir.',
    stay_promo: 'Ver la promoción actual ↗',
    stay_airport_label: 'Aeropuerto', stay_airport_value: 'CUN',
    stay_transfer_label: 'Lugar de la boda', stay_transfer_value: 'Blue Venado',
    stay_arrival_label: 'Llegada pareja', stay_arrival_value: 'Mié 28 abr',
    stay_departure_label: 'Salida pareja', stay_departure_value: 'Mié 5 may',
    stay_cta: 'Ver tres sugerencias de hoteles →',

    dress_kicker: '02 — Código de vestimenta', dress_title: 'Formal de playa.',
    dress_desc_a: 'Piensa en fluido, fresco, sin complicaciones. Trajes de lino, vestidos largos, algo para bailar. ',
    dress_desc_bold: 'Trae traje de baño para el día de la ceremonia en el cenote.',
    dress_tag_linen: 'Lino', dress_tag_flowy: 'Fluido', dress_tag_breathable: 'Fresco',
    dress_tag_noheels: 'Sin tacones en la arena', dress_tag_colors: 'Traje de baño el viernes',

    faq_title: 'Buenas preguntas',
    faq_q1: '¿En qué idioma será la ceremonia?', faq_a1: 'La ceremonia será en español, pero ofreceremos un pequeño resumen en inglés.',
    faq_q2: '¿Puedo llevar acompañante?', faq_a2: 'Para un acompañante, busca el nombre en el RSVP escribiendo las primeras tres letras de su nombre. Si no aparece, ponte directamente en contacto con Mariana o Cedric.',
    faq_q3: '¿Los niños están invitados?', faq_a3: 'Es un fin de semana enfocado en adultos, pero avísanos si vienes con pequeños — lo resolvemos juntos.',
    faq_q4: '¿Qué pasa en el cenote?', faq_a4: 'La ceremonia del viernes será a las 5 PM en el cenote. Después habrá opción de nadar, así que trae traje de baño y una toalla pequeña.',
    faq_q5: '¿Alguna necesidad alimenticia?', faq_a5: 'Dínoslo en la confirmación — nos aseguraremos de que todos coman bien.',
    faq_q6: '¿Dónde me hospedo?', faq_a6: 'La pareja se hospedará en Occidental at Xcaret Destination del miércoles 28 de abril al miércoles 5 de mayo. Si quieres, puedes alojarte en el mismo hotel o', faq_a6_cta: 'Ver sugerencias de hoteles ↗', faq_a6_tail: 'La pareja no proporcionará alojamiento.',

    rsvp_chapter: 'Capítulo Cuatro · Tu lugar',
    rsvp_title_a: 'Por favor ', rsvp_title_b: 'confirma', rsvp_title_c: ' antes del 1 de diciembre de 2026.',
    rsvp_name: 'Nombre completo *', rsvp_whatsapp: 'Número de WhatsApp',
    rsvp_lookup: 'Busca tu nombre en la lista de invitados', rsvp_lookup_placeholder: 'Escribe las primeras 3 letras de tu nombre', rsvp_lookup_new: 'Nueva confirmación / escribe otro nombre', rsvp_lookup_help: 'Escribe las primeras tres letras de tu nombre para encontrar tu invitación.', rsvp_lookup_no_match: 'No hay ningún invitado con esas letras.',
    rsvp_attending: '¿Asistirás? *',
    rsvp_yes: 'Sí, con gusto', rsvp_no: 'Tristemente, no puedo',
    rsvp_plusone: 'Nombre de acompañante (si aplica)', rsvp_song: 'Canción pedida 🎵',
    rsvp_song_ph: '¿Qué te saca a bailar?',
    rsvp_diet: 'Necesidades alimenticias', rsvp_diet_ph: 'Vegetariano, sin gluten, alergias…',
    rsvp_notes: 'Notas para nosotros', rsvp_notes_ph: 'Cualquier cosa que debamos saber.',
    rsvp_activities: 'Actividades opcionales', rsvp_activity_yes: 'Sí', rsvp_activity_no: 'No', rsvp_activity_maybe: 'Quizá', rsvp_activity_thu: 'Jueves · rompehielos en Cozumel', rsvp_activity_mon: 'Lunes · Chichén Itzá', rsvp_activity_tue: 'Martes · Xcaret', rsvp_activity_required: 'Selecciona Sí, No o Quizá para cada actividad opcional.',
    rsvp_boarding: 'Pase de abordar · no. 0001',
    rsvp_submit: 'Enviar confirmación ✈',
    rsvp_received: 'RECIBIDO', rsvp_received_sub: 'MARIANA & CEDRIC · CUN 2027',
    rsvp_thanks_yes: 'Gracias — nos vemos en la arena.',
    rsvp_thanks_no: 'Te extrañaremos — gracias por avisar.',
    rsvp_detail_yes: 'Tenemos tus datos. Te mantendremos al tanto.',
    rsvp_detail_no: 'Esperamos celebrar contigo la próxima vez que estés en la ciudad.',
    rsvp_saving: 'Guardando…', rsvp_error: 'Algo salió mal. Inténtalo de nuevo.',
  },

  nl: {
    nav_weekend: 'Weekend', nav_details: 'Details', nav_rsvp: 'RSVP ✦',
    audio_play: 'Zee aan', audio_pause: 'Zee uit',
    footer_left: 'M × C · MMXXVII', footer_center: 'Tot in Playa del Carmen.', footer_right: 'Met liefde gemaakt · Niet overdraagbaar',

    hero_kicker_1: 'Instapkaart · Persoonlijke uitnodiging', hero_kicker_2: 'Welkom aan boord',
    hero_route_1: 'Van Irapuato', hero_route_2: 'en Wevelgem',
    hero_route_3: 'naar de rest van de wereld', hero_route_destination: 'Playa del Carmen · 01.05.27',
    hero_countdown_label: 'Aftellen · viering',
    hero_cd_days: 'Dagen', hero_cd_hours: 'Uren', hero_cd_minutes: 'Minuten', hero_cd_seconds: 'Seconden',
    hero_savedate: 'Noteer de data', hero_date_full: 'Vrijdag 30 april & zaterdag 1 mei 2027',
    hero_where: 'Blue Venado · Playa del Carmen',
    hero_scroll_hint: 'Scroll voor het hele verhaal ↓',
    hero_seal_label: 'PLAYA DEL CARMEN · MEXICO · 01 MEI · 2027',
    hero_polaroid_teotihuacan: 'TEOTIHUACÁN · 05:42',
    hero_polaroid_dubai: 'DUBAI · RODE DUINEN',
    hero_stamp_text: 'AANKOMST', hero_stamp_sub: 'MEI 2027',

    marquee: 'MARIANA & CEDRIC · PLAYA DEL CARMEN 2027 · ☀ · NOTEER DE DATUM · ☀ · EEN BRUILOFT AAN ZEE · ☀ · ',

    story_chapter: 'Hoofdstuk Een · Mexico-Stad',
    story_title_a: 'Een ', story_title_b: 'Le Wagon', story_title_c: ' liefdesverhaal.',
    story_p1: 'We ontmoetten elkaar in Mexico-Stad. Cedric kwam Data Science geven bij Le Wagon; Mariana maakte deel uit van het Le Wagon Mexico-team dat alles draaiende hield. Eén batch werd één kus, daarna een reis naar Quintana Roo, en toen een hele wereld vol stempels in het paspoort.',
    story_p2: 'Vier jaar later willen we er nog één stempel bij — en we zouden jou er graag bij hebben.',
    story_stamp_location: 'Riviera Maya, Quintana Roo',
    story_polaroid_gto: 'GUANAJUATO', story_polaroid_pe: 'PUERTO ESCONDIDO', story_polaroid_nb: 'NINH BÌNH',
    story_stamp: 'SINDS 2024', story_stamp_sub: 'MEXICO',

    weekend_chapter: 'Hoofdstuk Twee · Zes dagen',
    weekend_title_a: 'Het ', weekend_title_b: 'weekend', weekend_title_c: '-programma',
    weekend_range: '29 apr — 4 mei', weekend_city: 'Riviera Maya, QR',

    thu_day: 'Donderdag', thu_date: '29 april', thu_key: 'DO', thu_title: 'Icebreaker-activiteit',
    thu_b1_time: 'Dagtrip', thu_b1_label: 'Snorkelen op Cozumel', thu_b1_desc: 'Optioneel pre-wedding avontuur in turquoise water, met tijd om andere gasten te leren kennen voor het weekend begint.',
    thu_stamp: 'OPTIONEEL',

    fri_day: 'Vrijdag', fri_date: '30 april', fri_key: 'VRI', fri_title: 'Officiële ceremonie', fri_official_title: 'Officiële ceremonie',
    fri_b1_time: '17:00', fri_b1_label: 'Ceremonie bij de cenote · eindigt rond 18:30', fri_b1_desc: 'We verzamelen aan het water voor de ceremonie. De ceremonie eindigt rond 18:30; daarna is er tijd voor foto’s en de optie om tot 20:00 in de cenote te zwemmen — neem zwemkleding mee.',
    fri_b2_time: '20:00', fri_b2_label: 'Intiem familiediner · alleen op uitnodiging', fri_b2_desc: 'Het koppel dineert na de ceremonie met hun intieme familie. Dit diner is alleen op uitnodiging.',
    fri_stamp: 'CEREMONIE',

    sat_day: 'Zaterdag', sat_date: '1 mei', sat_key: 'ZAT', sat_title: 'Viering & feest',
    sat_b1_time: 'Vanaf 17:00', sat_b1_label: 'Diner & dansen', sat_b1_desc: 'Gasten worden om 17:00 bij Blue Venado verwacht voor diner, toasts, muziek en dansen. Stuur je liedje door — we draaien het.',
    sat_stamp: 'FEEST',

    sun_day: 'Zondag', sun_date: '2 mei', sun_key: 'ZON', sun_title: 'Hersteldag',
    sun_b1_time: '', sun_b1_label: 'Geen geplande activiteit · tip voor het centrum', sun_b1_desc: 'Wij hebben zelf geen activiteit gepland. Als je het centrum van Playa del Carmen nog niet hebt bezocht, raden we aan om het op eigen tempo te ontdekken.',
    sun_stamp: 'OPTIONEEL', sun_place: 'Centrum van Playa del Carmen · geen geplande afspraak', sun_detail: 'Op zondag hebben wij zelf geen activiteit gepland. Als je het centrum van Playa del Carmen nog niet hebt bezocht, raden we aan om de straten, winkels en restaurants op eigen tempo te ontdekken.',

    mon_day: 'Maandag', mon_date: '3 mei', mon_key: 'MA', mon_title: 'Chichén Itzá',
    mon_b1_time: 'Dagtrip', mon_b1_label: 'Chichén Itzá', mon_b1_desc: 'Optionele trip naar de piramide. Neem zonnebril, comfortabele schoenen en nieuwsgierigheid mee.',
    mon_stamp: 'OPTIONEEL', mon_place: 'Chichén Itzá, Yucatán', mon_detail: 'We vertrekken om 10:00 uit Playa del Carmen. De rit duurt ongeveer 2 uur en 30 minuten per enkele reis. Neem water, muggenspray en iets mee om je tegen de hitte te bedekken. Tickets kosten 700 Mexicaanse peso en worden ter plaatse gekocht. Wij regelen privévervoer en delen later meer logistieke informatie.',

    tue_day: 'Dinsdag', tue_date: '4 mei', tue_key: 'DIE', tue_title: 'Xcaret',
    tue_b1_time: 'Middag / avond', tue_b1_label: 'Xcaret', tue_b1_desc: 'Optioneel bezoek voor ondergrondse rivieren, jungle, shows en Mexicaanse gastvrijheid.',
    tue_stamp: 'OPTIONEEL', tue_place: 'Ingang Xcaret Park · afspraak om 11:00', tue_detail: 'Xcaret combineert natuur, Mexicaanse cultuur, geschiedenis en avontuur. Je kunt zwemmen in ondergrondse rivieren, lokale dieren zien, Maya-tradities ontdekken, ontspannen aan de Caraïbische Zee en kleurrijke culturele voorstellingen meemaken. We raden Uber aan. De geschatte prijs voor het parkticket is ongeveer €100 per persoon en we spreken om 11:00 af bij de ingang van het park.',

    gem_day: 'Verborgen parel', gem_date: 'De omweg waard', gem_key: 'GEM', gem_title: 'Holbox',
    gem_b1_time: 'Optionele dagtrip', gem_b1_label: 'Holbox-eiland', gem_b1_desc: 'Een rustig eilanduitstapje voor iedereen die langer in Quintana Roo blijft.',
    gem_stamp: 'VERBORGEN PAREL', gem_not_planned: 'Buiten het plan · verborgen parel', gem_not_planned_desc: 'Een persoonlijke tip voor wie langer blijft; dit maakt geen deel uit van de officiële trouwplanning.', gem_contact_desc: 'Meer tips voor Mexico als je langer blijft? Neem contact op met een van ons.', gem_place: 'Holbox-eiland, Quintana Roo', gem_detail: 'Blijf je langer, dan is Holbox een prachtig rustig eiland: zandstraten, stille stranden en een andere kant van de Caribische kust.',

    thu_place: 'Cozumel · afspraak bij Ultramar Ferry Playa del Carmen', thu_detail: 'Spreek ons om 14:00 af bij Ultramar Ferry Playa del Carmen. We reizen naar Cozumel om te snorkelen en elkaar te leren kennen. We zijn rond 18:00 terug in Playa del Carmen. Geschatte prijs: ongeveer €50 per persoon.',
    fri_ceremony_place: 'Cenote Taak Bi Ha, Parque Dos Ojos', fri_ceremony_detail: 'De officiële ceremonie begint om 17:00 en eindigt rond 18:30. Vanaf dat moment tot 20:00 is er tijd voor foto’s en zwemmen in de cenote. Dresscode: strand-formeel. Het wordt warm, maar na de ceremonie kun je zwemmen. We bieden vervoersopties aan van Playa del Carmen naar de cenote.',
    fri_dinner_place: 'Alleen op uitnodiging · locatie privé gedeeld', fri_dinner_detail: 'Om 20:00 dineert het koppel met hun intieme familie. Dit diner is alleen op uitnodiging en maakt geen deel uit van het algemene gastenprogramma.',
    sat_party_place: 'Blue Venado, Playa del Carmen', sat_party_detail: 'Gasten worden om 17:00 bij Blue Venado verwacht voor diner, toasts, muziek en dansen. Dresscode: strand-formeel. Het wordt warm, maar we verwachten een lichte bries. Mannen mogen gerust een nette korte broek en/of korte mouwen dragen. We bieden vervoersopties aan van Playa del Carmen naar Blue Venado.',
    event_read_more: 'Lees meer', event_detail_kicker: 'Van dichterbij', event_detail_back: 'Terug naar programma', event_detail_when: 'Wanneer', event_detail_where: 'Waar', event_detail_note: 'Goed om te weten', event_detail_map: 'Open locatie in Maps ↗', event_detail_map_cozumel: 'Open kaart van Cozumel ↗', event_detail_map_ferry: 'Open ontmoetingspunt ferry ↗', event_detail_map_blue_venado: 'Open kaart van Blue Venado ↗', event_detail_map_city: 'Open kaart van het centrum ↗', event_detail_map_chichen: 'Open kaart van Chichén Itzá ↗', event_detail_map_xcaret: 'Open kaart van Xcaret ↗', event_detail_invite_only: 'Alleen op uitnodiging', event_detail_optional: 'Optioneel plan', event_detail_dress_code: 'Dresscode', dress_code_beach_formal: 'Strand-formeel', event_detail_no_map: 'Een kaartlink volgt binnenkort.', event_detail_no_location: 'De definitieve locatie wordt privé gedeeld.',

    details_chapter: 'Hoofdstuk Drie · Logistiek',
    details_title_a: 'Alles wat je moet ', details_title_b: 'inpakken', details_title_c: '.',
    stay_kicker: '01 — Waar te verblijven', stay_name: 'Occidental at Xcaret Destination',
    stay_desc: 'Wij voorzien geen hotel, dus regel zelf je accommodatie. Het koppel verblijft in Occidental at Xcaret Destination en je bent welkom om in hetzelfde hotel te verblijven. We hebben suggesties toegevoegd om je te helpen kiezen.',
    stay_promo: 'Bekijk de huidige promotie ↗',
    stay_airport_label: 'Luchthaven', stay_airport_value: 'CUN',
    stay_transfer_label: 'Trouwlocatie', stay_transfer_value: 'Blue Venado',
    stay_arrival_label: 'Aankomst koppel', stay_arrival_value: 'Wo 28 apr',
    stay_departure_label: 'Vertrek koppel', stay_departure_value: 'Wo 5 mei',
    stay_cta: 'Bekijk drie hotelsuggesties →',

    dress_kicker: '02 — Dresscode', dress_title: 'Strand-formeel.',
    dress_desc_a: 'Denk aan vloeiend, ademend, ongedwongen. Linnen pakken, lange jurken, iets waar je in kunt dansen. ',
    dress_desc_bold: 'Neem zwemkleding mee voor de ceremoniedag bij de cenote.',
    dress_tag_linen: 'Linnen', dress_tag_flowy: 'Vloeiend', dress_tag_breathable: 'Ademend',
    dress_tag_noheels: 'Geen hakken in zand', dress_tag_colors: 'Zwemkleding vrijdag',

    faq_title: 'Goede vragen',
    faq_q1: 'In welke taal is de ceremonie?', faq_a1: 'De ceremonie is in het Spaans, maar we geven een korte uitleg in het Engels.',
    faq_q2: 'Mag ik iemand meebrengen?', faq_a2: 'Voor een plus-one: zoek de naam in de RSVP door de eerste drie letters van de voornaam in te typen. Als de naam niet verschijnt, neem dan rechtstreeks contact op met Mariana of Cedric.',
    faq_q3: 'Zijn kinderen welkom?', faq_a3: 'Het is een weekend voor volwassenen, maar laat het weten als je met kleintjes reist — we vinden samen een oplossing.',
    faq_q4: 'Wat gebeurt er bij de cenote?', faq_a4: 'De ceremonie op vrijdag is om 17:00 bij de cenote. Daarna kun je zwemmen, dus neem zwemkleding en een kleine handdoek mee.',
    faq_q5: 'Dieetwensen?', faq_a5: 'Geef het aan op het RSVP-formulier — we zorgen dat iedereen tevreden eet.',
    faq_q6: 'Waar verblijf ik?', faq_a6: 'Het koppel verblijft van woensdag 28 april tot woensdag 5 mei in Occidental at Xcaret Destination. Je bent welkom om in hetzelfde hotel te verblijven of', faq_a6_cta: 'Bekijk hotelsuggesties ↗', faq_a6_tail: 'Het koppel voorziet geen accommodatie.',

    rsvp_chapter: 'Hoofdstuk Vier · Jouw plek',
    rsvp_title_a: 'Graag ', rsvp_title_b: 'RSVP', rsvp_title_c: ' voor 1 oktober 2026.',
    rsvp_name: 'Volledige naam *', rsvp_whatsapp: 'WhatsApp-nummer',
    rsvp_lookup: 'Vind je naam in de gastenlijst', rsvp_lookup_placeholder: 'Typ de eerste 3 letters van je voornaam', rsvp_lookup_new: 'Nieuwe RSVP / andere naam invoeren', rsvp_lookup_help: 'Typ de eerste drie letters van je voornaam om je uitnodiging te vinden.', rsvp_lookup_no_match: 'Geen uitgenodigde naam komt overeen met deze letters.',
    rsvp_attending: 'Kom je? *',
    rsvp_yes: 'Met plezier erbij', rsvp_no: 'Helaas, kan niet',
    rsvp_plusone: 'Naam partner (indien van toepassing)', rsvp_song: 'Songverzoek 🎵',
    rsvp_song_ph: 'Waar krijgen we jou mee op de dansvloer?',
    rsvp_diet: 'Dieetwensen', rsvp_diet_ph: 'Veg, glutenvrij, allergieën…',
    rsvp_notes: 'Notities voor ons', rsvp_notes_ph: 'Alles wat we moeten weten.',
    rsvp_activities: 'Optionele activiteiten', rsvp_activity_yes: 'Ja', rsvp_activity_no: 'Nee', rsvp_activity_maybe: 'Misschien', rsvp_activity_thu: 'Donderdag · Cozumel-icebreaker', rsvp_activity_mon: 'Maandag · Chichén Itzá', rsvp_activity_tue: 'Dinsdag · Xcaret', rsvp_activity_required: 'Kies Ja, Nee of Misschien voor elke optionele activiteit.',
    rsvp_boarding: 'Instapkaart · nr. 0001',
    rsvp_submit: 'Verstuur mijn RSVP ✈',
    rsvp_received: 'ONTVANGEN', rsvp_received_sub: 'MARIANA & CEDRIC · CUN 2027',
    rsvp_thanks_yes: 'Dank je — tot in het zand.',
    rsvp_thanks_no: 'We gaan je missen — bedankt voor je bericht.',
    rsvp_detail_yes: 'We hebben je gegevens. We houden je op de hoogte.',
    rsvp_detail_no: 'We hopen te vieren als je weer in de buurt bent.',
    rsvp_saving: 'Opslaan…', rsvp_error: 'Er ging iets mis. Probeer het opnieuw.',
  },
};

const FLAGS = {
  en: `<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg"><clipPath id="uf"><rect width="60" height="40"/></clipPath><g clip-path="url(#uf)"><rect width="60" height="40" fill="#012169"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" stroke-width="3"/><path d="M30,0 V40 M0,20 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V40 M0,20 H60" stroke="#C8102E" stroke-width="6"/></g></svg>`,
  es: `<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="40" fill="#006847"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#CE1126"/><circle cx="30" cy="20" r="5" fill="none" stroke="#8C6B1F" stroke-width="0.8"/></svg>`,
  nl: `<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg"><rect width="60" height="40" fill="#AE1C28"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="27" width="60" height="13" fill="#21468B"/></svg>`,
};

// ===================== UTILS =====================
function t(key) {
  return (TRANSLATIONS[currentLang]?.[key] ?? TRANSLATIONS.en[key]) ?? key;
}

function escHtml(v) {
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function normalizeSearch(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();
}

function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  // Re-apply audio label based on playing state
  const audioBtn = document.getElementById('audioToggle');
  const audioLabel = document.getElementById('audioLabel');
  if (audioLabel) {
    audioLabel.textContent = audioBtn?.classList.contains('playing') ? t('audio_pause') : t('audio_play');
  }
  // Update lang switcher active state
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });
}

let appDeployClientPromise = null;

async function getAppDeployClient() {
  if (!window.__APPDEPLOY_APP_ID) return null;
  if (!appDeployClientPromise) appDeployClientPromise = import('@appdeploy/client');
  return appDeployClientPromise;
}

async function getAppDeployApi() {
  const client = await getAppDeployClient();
  return client?.api || null;
}

async function getAppDeployAuth() {
  const client = await getAppDeployClient();
  return client?.auth || null;
}

async function api(path, options = {}) {
  const appDeployApi = await getAppDeployApi();
  if (appDeployApi) {
    const method = String(options.method || 'GET').toLowerCase();
    const payload = options.body ? JSON.parse(options.body) : undefined;
    const response = method === 'get'
      ? await appDeployApi.get(path)
      : await appDeployApi[method](path, payload);
    return response.data;
  }

  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const msg = await response.text();
    throw new Error(msg || 'Request failed');
  }
  return response.json();
}

async function loadState(scope = routeName() === 'planner' ? 'planner' : 'public') {
  const endpoint = scope === 'planner' ? '/api/state' : '/api/public-state';
  try {
    state = await api(endpoint);
    stateMode = 'api';
    stateScope = scope;
  } catch (error) {
    if (scope === 'planner') throw error;
    state = { tasks: [], rsvps: [] };
    stateMode = 'local';
    stateScope = 'local';
    console.warn('Using an empty local RSVP state because the planner API is unavailable.', error);
  }
  try {
    const localRsvps = JSON.parse(localStorage.getItem('mc_local_rsvps') || '[]');
    state.rsvps = [...(state.rsvps || []), ...localRsvps.filter((local) => !(state.rsvps || []).some((record) => record.id === local.id))];
  } catch {}
  await loadInviteeDirectory(scope);
}

async function loadInviteeDirectory(scope = stateScope) {
  try {
    const endpoint = scope === 'planner' ? '/api/invitees' : '/api/public-invitees';
    let result = await api(endpoint);
    if (scope === 'planner' && (!Array.isArray(result.invitees) || !result.invitees.length)) {
      result = await api('/api/invitees/seed', {
        method: 'POST',
        body: JSON.stringify({ names: inviteeDirectory }),
      });
    }
    inviteeRecords = Array.isArray(result.invitees) ? result.invitees : [];
    inviteeDirectory = inviteeRecords.map((record) => record.name).filter(Boolean);
  } catch (error) {
    inviteeRecords = inviteeDirectory.map((name, index) => ({ id: `static-${index}`, name }));
    console.warn('Invitee directory unavailable; using bundled names.', error);
  }
}

function routeName() {
  if (window.location.pathname.startsWith('/event/')) return 'event';
  if (window.location.pathname.startsWith('/hotels')) return 'hotels';
  return window.location.pathname.startsWith('/planner') ? 'planner' : 'guest';
}

function eventIdFromPath() {
  return decodeURIComponent(window.location.pathname.split('/').filter(Boolean)[1] || '');
}

function navigateTo(path) {
  window.history.pushState({}, '', path);
  render().catch((error) => {
    app.innerHTML = '<p class="empty-state" style="padding:2rem">Could not load this event.</p>';
    console.error(error);
  });
}

// ===================== LANG SWITCHER =====================
function buildLangSwitcher() {
  const sw = document.getElementById('langSwitch');
  if (!sw) return;
  sw.innerHTML = '';
  ['en', 'es', 'nl'].forEach((code) => {
    const btn = document.createElement('button');
    btn.className = 'lang-btn' + (code === currentLang ? ' active' : '');
    btn.dataset.lang = code;
    btn.title = { en: 'English', es: 'Español', nl: 'Nederlands' }[code];
    btn.innerHTML = FLAGS[code];
    btn.addEventListener('click', () => {
      currentLang = code;
      try { localStorage.setItem('mc_lang', code); } catch {}
      applyTranslations();
      // Re-render marquee and day cards with new lang
      renderMarquee();
      renderDayCards();
      renderHolboxFeature();
      renderHotelFacts();
      ensureHotelPromoMarkup();
      renderDressTags();
      renderFaq();
      renderRsvpForm();
      // Re-register freshly rendered cards with the reveal observer after a language switch.
      setTimeout(setupReveal, 50);
      if (routeName() === 'event') renderEventDetail(eventIdFromPath());
      document.querySelectorAll('.lang-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.lang === currentLang);
      });
    });
    sw.appendChild(btn);
  });
}

// ===================== AUDIO =====================
function setupAudio() {
  const btn = document.getElementById('audioToggle');
  const label = document.getElementById('audioLabel');
  if (!btn) return;

  let ctx, source, filter, gain, lfo, playing = false;

  btn.addEventListener('click', async () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const bufSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.5;
      }
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 700;
      filter.Q.value = 0.8;
      gain = ctx.createGain();
      gain.gain.value = 0;
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.15;
      lfoGain.gain.value = 400;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      lfo.start();
    }
    if (ctx.state === 'suspended') await ctx.resume();
    playing = !playing;
    gain.gain.linearRampToValueAtTime(playing ? 0.35 : 0, ctx.currentTime + 0.6);
    btn.classList.toggle('playing', playing);
    if (label) label.textContent = playing ? t('audio_pause') : t('audio_play');
  });
}

// ===================== SCROLL REVEAL =====================
function setupReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
        // Reveal passport stamps too
        const stamp = entry.target.querySelector?.('.passport-stamp');
        if (stamp) setTimeout(() => stamp.classList.add('revealed'), 200);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal, .reveal-delay').forEach((el) => io.observe(el));

  // Standalone passport stamps
  const stampIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('revealed'); stampIo.unobserve(e.target); }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.passport-stamp').forEach((el) => stampIo.observe(el));
}

// ===================== COUNTDOWN =====================
function updateCountdown() {
  const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const days = document.getElementById('cdDays');
  const hours = document.getElementById('cdHours');
  const mins = document.getElementById('cdMinutes');
  const secs = document.getElementById('cdSeconds');
  if (days) days.textContent = String(d).padStart(3, '0');
  if (hours) hours.textContent = String(h).padStart(2, '0');
  if (mins) mins.textContent = String(m).padStart(2, '0');
  if (secs) secs.textContent = String(s).padStart(2, '0');
}

function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  updateCountdown();
  countdownInterval = setInterval(updateCountdown, 1000);
}

// ===================== SEAL STAMP =====================
function buildSeal() {
  const el = document.getElementById('heroSeal');
  if (!el) return;
  const label = t('hero_seal_label');
  const id = 'seal-path-' + Math.random().toString(36).slice(2);
  el.innerHTML = `
    <svg class="hero-seal-svg" viewBox="0 0 180 180" width="180" height="180" aria-hidden="true">
      <defs><path id="${id}" d="M 90,90 m -70,0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0"/></defs>
      <circle cx="90" cy="90" r="82" fill="none" stroke="#ff6b4a" stroke-width="1.5" opacity="0.6"/>
      <circle cx="90" cy="90" r="58" fill="none" stroke="#ff6b4a" stroke-width="1" opacity="0.6"/>
      <text fill="#ff6b4a" style="font-family:'Space Mono',monospace;font-size:11px;letter-spacing:0.15em">
        <textPath href="#${id}">${escHtml(label)} · </textPath>
      </text>
      <g transform="translate(90,90)">
        <text text-anchor="middle" y="-4" fill="#ff6b4a" style="font-family:'Libre Caslon Text',serif;font-size:18px;font-style:italic">save</text>
        <text text-anchor="middle" y="18" fill="#ff6b4a" style="font-family:'Libre Caslon Text',serif;font-size:18px;font-style:italic">the date</text>
      </g>
    </svg>`;
}

// ===================== PARALLAX / TILT =====================
function setupParallax() {
  const hero = document.getElementById('heroSection');
  const amp = document.getElementById('heroAmp');
  const photos = document.getElementById('heroPhotos');
  if (!hero || !photos) return;

  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const polMain = photos.querySelector('.pol-main');
    const polSm = photos.querySelector('.pol-sm');
    if (polMain) polMain.style.transform = `rotate(${-2 + x * 1.5}deg) translate(${x * -8}px, 0)`;
    if (polSm) polSm.style.transform = `rotate(${6 + y * 2}deg) translate(${x * 12}px, 0)`;
    if (amp) amp.style.transform = `translateX(${40 + x * 30}px) rotate(${x * 3}deg)`;
  });

  // Scroll parallax for seal
  const seal = document.getElementById('heroSeal');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (seal) seal.style.transform = `translateY(${-y * 0.25}px)`;
  }, { passive: true });
}

// ===================== MARQUEE =====================
function renderMarquee() {
  const track = document.getElementById('marqueeTrack');
  if (!track) return;
  const text = t('marquee');
  track.textContent = (text + ' ').repeat(8);
}

// ===================== DAY CARDS =====================
const EVENT_DETAILS = [
  { id: 'thu-icebreaker', dayKey: 'thu_day', dateKey: 'thu_date', keyKey: 'thu_key', titleKey: 'thu_b1_label', timeKey: 'thu_b1_time', labelKey: 'thu_b1_label', descKey: 'thu_b1_desc', placeKey: 'thu_place', detailKey: 'thu_detail', image: '/assets/cozumel.png', stampKey: 'thu_stamp', mapLinks: [{ labelKey: 'event_detail_map_cozumel', url: 'https://maps.app.goo.gl/mLvYe1kmgYS4BYB89' }, { labelKey: 'event_detail_map_ferry', url: 'https://maps.app.goo.gl/LvUz5QGrNBVaQVfB8' }] },
  { id: 'fri-ceremony', dayKey: 'fri_day', dateKey: 'fri_date', keyKey: 'fri_key', titleKey: 'fri_official_title', timeKey: 'fri_b1_time', labelKey: 'fri_b1_label', descKey: 'fri_b1_desc', placeKey: 'fri_ceremony_place', detailKey: 'fri_ceremony_detail', image: '/assets/cenote-ceremony.png', stampKey: 'fri_stamp', featured: true, mapUrl: 'https://maps.app.goo.gl/T1tiY36VLHQUkE6k6?g_st=ic', dressCodeKey: 'dress_code_beach_formal' },
  { id: 'fri-family-dinner', dayKey: 'fri_day', dateKey: 'fri_date', keyKey: 'fri_key', titleKey: 'fri_b2_label', timeKey: 'fri_b2_time', labelKey: 'fri_b2_label', descKey: 'fri_b2_desc', placeKey: 'fri_dinner_place', detailKey: 'fri_dinner_detail', image: '/assets/invite-photo.png', stampKey: 'fri_stamp', inviteOnly: true },
  { id: 'sat-dinner-dancing', dayKey: 'sat_day', dateKey: 'sat_date', keyKey: 'sat_key', titleKey: 'sat_b1_label', timeKey: 'sat_b1_time', labelKey: 'sat_b1_label', descKey: 'sat_b1_desc', placeKey: 'sat_party_place', detailKey: 'sat_party_detail', image: '/assets/main-event.svg', stampKey: 'sat_stamp', mapLinks: [{ labelKey: 'event_detail_map_blue_venado', url: 'https://maps.app.goo.gl/7fxdvAzGqg3bxczf7' }], dressCodeKey: 'dress_code_beach_formal' },
  { id: 'sun-city-centre', dayKey: 'sun_day', dateKey: 'sun_date', keyKey: 'sun_key', titleKey: 'sun_b1_label', timeKey: 'sun_b1_time', labelKey: 'sun_b1_label', descKey: 'sun_b1_desc', placeKey: 'sun_place', detailKey: 'sun_detail', image: '/assets/playa-del-carmen-center.png', stampKey: 'sun_stamp', mapLinks: [{ labelKey: 'event_detail_map_city', url: 'https://maps.app.goo.gl/8NSfLRnafQKzoohi9' }] },
  { id: 'mon-chichen-itza', dayKey: 'mon_day', dateKey: 'mon_date', keyKey: 'mon_key', titleKey: 'mon_b1_label', timeKey: 'mon_b1_time', labelKey: 'mon_b1_label', descKey: 'mon_b1_desc', placeKey: 'mon_place', detailKey: 'mon_detail', image: '/assets/chichen.jpg', stampKey: 'mon_stamp', mapLinks: [{ labelKey: 'event_detail_map_chichen', url: 'https://maps.app.goo.gl/Le468a3cKBr6PZVKA' }] },
  { id: 'tue-xcaret', dayKey: 'tue_day', dateKey: 'tue_date', keyKey: 'tue_key', titleKey: 'tue_b1_label', timeKey: 'tue_b1_time', labelKey: 'tue_b1_label', descKey: 'tue_b1_desc', placeKey: 'tue_place', detailKey: 'tue_detail', image: '/assets/xcaret.jpg', stampKey: 'tue_stamp', mapLinks: [{ labelKey: 'event_detail_map_xcaret', url: 'https://maps.app.goo.gl/K2j825CD7TLzVCxc7' }] },
  { id: 'holbox', dayKey: 'gem_day', dateKey: 'gem_date', keyKey: 'gem_key', titleKey: 'gem_b1_label', timeKey: 'gem_b1_time', labelKey: 'gem_b1_label', descKey: 'gem_b1_desc', placeKey: 'gem_place', detailKey: 'gem_detail', image: '/assets/holbox.png', stampKey: 'gem_stamp' },
];

const DAY_CARDS = [
  { dayKey: 'thu_day', dateKey: 'thu_date', keyKey: 'thu_key', titleKey: 'thu_title', stampKey: 'thu_stamp', image: '/assets/cozumel.png', eventIds: ['thu-icebreaker'] },
  { dayKey: 'fri_day', dateKey: 'fri_date', keyKey: 'fri_key', titleKey: 'fri_title', stampKey: 'fri_stamp', image: '/assets/cenote-ceremony.png', eventIds: ['fri-ceremony', 'fri-family-dinner'], featured: true },
  { dayKey: 'sat_day', dateKey: 'sat_date', keyKey: 'sat_key', titleKey: 'sat_title', stampKey: 'sat_stamp', image: '/assets/main-event.svg', eventIds: ['sat-dinner-dancing'], featured: true },
  { dayKey: 'sun_day', dateKey: 'sun_date', keyKey: 'sun_key', titleKey: 'sun_title', stampKey: 'sun_stamp', image: '/assets/playa-del-carmen-center.png', eventIds: ['sun-city-centre'] },
  { dayKey: 'mon_day', dateKey: 'mon_date', keyKey: 'mon_key', titleKey: 'mon_title', stampKey: 'mon_stamp', image: '/assets/chichen.jpg', eventIds: ['mon-chichen-itza'] },
  { dayKey: 'tue_day', dateKey: 'tue_date', keyKey: 'tue_key', titleKey: 'tue_title', stampKey: 'tue_stamp', image: '/assets/xcaret.jpg', eventIds: ['tue-xcaret'] },
];

function getEvent(id) {
  return EVENT_DETAILS.find((event) => event.id === id);
}

function renderDayCards() {
  const container = document.getElementById('dayCards');
  if (!container) return;

  container.replaceChildren(
    ...DAY_CARDS.map((d) => {
      const card = document.createElement('article');
      card.className = 'day-card reveal' + (d.featured ? ' featured' : '');
      card.innerHTML = `
        <div class="day-card-header"><span>${escHtml(t(d.keyKey))}</span><span>${escHtml(t(d.dateKey))}</span></div>
        <div class="day-card-photo" style="background-image:url('${escHtml(d.image)}')"></div>
        <h3 class="day-card-title">${escHtml(t(d.titleKey))}</h3>
        <div class="day-card-blocks">
          ${d.eventIds.map((eventId) => {
            const event = getEvent(eventId);
            return `
            <button class="day-block day-block-link" type="button" data-event-id="${escHtml(event.id)}" aria-label="${escHtml(t(event.titleKey))}">
              <div class="day-block-time">${escHtml(t(event.timeKey))}</div>
              <div>
                <div class="day-block-label">${escHtml(t(event.labelKey))}</div>
                <div class="day-block-read-more">${escHtml(t('event_read_more'))} ↗</div>
              </div>
              <span class="day-block-arrow" aria-hidden="true">↗</span>
            </button>`;
          }).join('')}
        </div>
        <div class="day-stamp">${escHtml(t(d.stampKey))}</div>
      `;
      return card;
    }),
  );

  container.querySelectorAll('[data-event-id]').forEach((button) => {
    button.addEventListener('click', () => navigateTo(`/event/${button.dataset.eventId}`));
  });
}

function renderHolboxFeature() {
  const container = document.getElementById('holboxFeature');
  const event = getEvent('holbox');
  if (!container || !event) return;
  container.innerHTML = `
    <div class="holbox-feature-image" style="background-image:url('${escHtml(event.image)}')"></div>
    <div class="holbox-feature-copy">
      <div class="section-kicker">${escHtml(t('gem_not_planned'))}</div>
      <h3>${escHtml(t(event.titleKey))}</h3>
      <p>${escHtml(t('gem_not_planned_desc'))}</p>
      <p class="holbox-feature-contact">${escHtml(t('gem_contact_desc'))}</p>
      <button class="holbox-feature-link" type="button" data-event-id="${escHtml(event.id)}">${escHtml(t('event_read_more'))} ↗</button>
    </div>
  `;
  container.querySelector('[data-event-id]')?.addEventListener('click', (e) => navigateTo(`/event/${e.currentTarget.dataset.eventId}`));
}

// ===================== HOTEL FACTS =====================
function renderHotelFacts() {
  const container = document.getElementById('hotelFacts');
  if (!container) return;
  const facts = [
    { label: t('stay_airport_label'), value: t('stay_airport_value') },
    { label: t('stay_transfer_label'), value: t('stay_transfer_value') },
    { label: t('stay_arrival_label'), value: t('stay_arrival_value') },
    { label: t('stay_departure_label'), value: t('stay_departure_value') },
  ];
  container.innerHTML = facts.map((f) => `
    <div class="hotel-fact">
      <div class="hotel-fact-label">${escHtml(f.label)}</div>
      <div class="hotel-fact-val">${escHtml(f.value)}</div>
    </div>`).join('');
}

// ===================== DRESS TAGS =====================
function renderDressTags() {
  const container = document.getElementById('dressTags');
  if (!container) return;
  const tags = ['dress_tag_linen', 'dress_tag_flowy', 'dress_tag_breathable', 'dress_tag_noheels', 'dress_tag_colors'];
  container.innerHTML = tags.map((k) => `<span class="dress-tag">${escHtml(t(k))}</span>`).join('');
  // Update watermark text
  const wm = document.querySelector('.dress-wm');
  if (wm) wm.textContent = t('dress_tag_linen').toLowerCase();
}

// ===================== FAQ =====================
function renderFaq() {
  const container = document.getElementById('faqGrid');
  if (!container) return;
  const faqs = [1, 2, 3, 4, 5, 6].map((n) => ({
    n,
    q: t(`faq_q${n}`),
    a: t(`faq_a${n}`),
    cta: n === 6 ? t('faq_a6_cta') : '',
  }));
  container.innerHTML = '';
  faqs.forEach(({ n, q, a, cta }) => {
    const item = document.createElement('div');
    item.className = 'faq-item';
    const tail = n === 6 ? ` ${escHtml(t('faq_a6_tail'))}` : '';
    const answer = `${escHtml(a)}${cta ? ` <a class="faq-inline-link" href="/hotels">${escHtml(cta)}</a>${tail}` : ''}`;
    item.innerHTML = `
      <button class="faq-q" type="button">
        <span>${escHtml(q)}</span>
        <span class="faq-icon">+</span>
      </button>
      <div class="faq-a"><div class="faq-a-inner">${answer}</div></div>
    `;
    item.querySelector('.faq-q').addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      container.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
    container.appendChild(item);
  });
}

// ===================== RSVP FORM =====================
function renderRsvpForm() {
  const inner = document.getElementById('rsvpInner');
  if (!inner) return;

  const form = document.createElement('form');
  form.className = 'rsvp-form';
  form.noValidate = true;

  let attending = '';
  let selectedRecordId = '';
  const activityChoices = {};
  const activityOptions = [
    { id: 'cozumel', labelKey: 'rsvp_activity_thu' },
    { id: 'chichenItza', labelKey: 'rsvp_activity_mon' },
    { id: 'xcaret', labelKey: 'rsvp_activity_tue' },
  ];
  const activityMarkup = activityOptions.map((activity) => `
    <div class="rsvp-activity-row">
      <span class="rsvp-activity-name">${escHtml(t(activity.labelKey))}</span>
      <div class="rsvp-choice-btns" role="group" aria-label="${escHtml(t(activity.labelKey))}">
        <button type="button" class="rsvp-choice-btn" data-activity-id="${escHtml(activity.id)}" data-val="yes">${escHtml(t('rsvp_activity_yes'))}</button>
        <button type="button" class="rsvp-choice-btn" data-activity-id="${escHtml(activity.id)}" data-val="no">${escHtml(t('rsvp_activity_no'))}</button>
        <button type="button" class="rsvp-choice-btn" data-activity-id="${escHtml(activity.id)}" data-val="maybe">${escHtml(t('rsvp_activity_maybe'))}</button>
      </div>
    </div>`).join('');

  form.innerHTML = `
    <div class="rsvp-field-wrap full">
      <label class="rsvp-label" for="r-lookup">${escHtml(t('rsvp_lookup'))}</label>
      <input class="rsvp-input" id="r-lookup" autocomplete="off" placeholder="${escHtml(t('rsvp_lookup_placeholder'))}" />
      <div class="rsvp-lookup-results" id="rsvpLookupResults" role="listbox" hidden></div>
      <span class="rsvp-help">${escHtml(t('rsvp_lookup_help'))}</span>
    </div>
    <div class="rsvp-field-wrap">
      <label class="rsvp-label" for="r-name">${escHtml(t('rsvp_name'))}</label>
      <input class="rsvp-input" id="r-name" name="name" autocomplete="name" required />
    </div>
    <div class="rsvp-field-wrap">
      <label class="rsvp-label" for="r-wa">${escHtml(t('rsvp_whatsapp'))}</label>
      <input class="rsvp-input" id="r-wa" name="whatsapp" type="tel" placeholder="+52 …" autocomplete="tel" />
    </div>
    <div class="rsvp-field-wrap">
      <span class="rsvp-label" id="r-attend-lbl">${escHtml(t('rsvp_attending'))}</span>
      <div class="rsvp-attend-btns" role="group" aria-labelledby="r-attend-lbl">
        <button type="button" class="rsvp-attend-btn" data-val="yes">${escHtml(t('rsvp_yes'))}</button>
        <button type="button" class="rsvp-attend-btn" data-val="no">${escHtml(t('rsvp_no'))}</button>
      </div>
    </div>
    <div class="rsvp-field-wrap">
      <label class="rsvp-label" for="r-song">${escHtml(t('rsvp_song'))}</label>
      <input class="rsvp-input" id="r-song" name="song" placeholder="${escHtml(t('rsvp_song_ph'))}" />
    </div>
    <div class="rsvp-field-wrap">
      <label class="rsvp-label" for="r-diet">${escHtml(t('rsvp_diet'))}</label>
      <input class="rsvp-input" id="r-diet" name="diet" placeholder="${escHtml(t('rsvp_diet_ph'))}" />
    </div>
    <div class="rsvp-field-wrap full">
      <label class="rsvp-label" for="r-notes">${escHtml(t('rsvp_notes'))}</label>
      <textarea class="rsvp-input" id="r-notes" name="notes" rows="3" placeholder="${escHtml(t('rsvp_notes_ph'))}"></textarea>
    </div>
    <div class="rsvp-field-wrap full">
      <span class="rsvp-label">${escHtml(t('rsvp_activities'))}</span>
      <div class="rsvp-activities">${activityMarkup}</div>
    </div>
    <div class="rsvp-bottom">
      <span class="rsvp-boarding">${escHtml(t('rsvp_boarding'))}</span>
      <button class="rsvp-submit-btn" id="rsvp-submit" type="submit" disabled>${escHtml(t('rsvp_submit'))}</button>
    </div>
    <p class="rsvp-status" id="rsvpStatus" role="status" style="grid-column:1/-1;color:var(--ink-soft);font-size:14px;margin:0"></p>
  `;

  const submitButton = form.querySelector('#rsvp-submit');
  const syncSubmitState = () => {
    const coreFieldsReady = Boolean(form.elements.name?.value.trim() && attending);
    const activitiesReady = activityOptions.every(({ id }) => activityChoices[id]);
    if (submitButton) submitButton.disabled = !(coreFieldsReady && activitiesReady);
  };

  // Attendance toggle
  form.querySelectorAll('.rsvp-attend-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      attending = btn.dataset.val;
      form.querySelectorAll('.rsvp-attend-btn').forEach((b) => b.classList.toggle('selected', b.dataset.val === attending));
      syncSubmitState();
    });
  });

  form.querySelectorAll('.rsvp-choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const activityId = btn.dataset.activityId;
      activityChoices[activityId] = btn.dataset.val;
      form.querySelectorAll(`[data-activity-id="${activityId}"]`).forEach((choice) => choice.classList.toggle('selected', choice === btn));
      syncSubmitState();
    });
  });

  form.querySelectorAll('input[name="name"]').forEach((input) => input.addEventListener('input', syncSubmitState));

  const fillFromRecord = (record, selectedName = '') => {
    if (!record) {
      selectedRecordId = '';
      form.elements.name.value = selectedName;
      form.elements.whatsapp.value = '';
      form.elements.diet.value = '';
      form.elements.notes.value = '';
      form.elements.song.value = '';
      attending = '';
      form.querySelectorAll('.rsvp-attend-btn').forEach((btn) => btn.classList.remove('selected'));
      activityOptions.forEach(({ id }) => {
        activityChoices[id] = '';
        form.querySelectorAll(`[data-activity-id="${id}"]`).forEach((btn) => btn.classList.remove('selected'));
      });
      syncSubmitState();
      return;
    }
    selectedRecordId = record.id || '';
    form.elements.name.value = record.primaryName || selectedName;
    form.elements.whatsapp.value = record.whatsapp || '';
    form.elements.diet.value = record.diet || '';
    form.elements.notes.value = record.notes || '';
    form.elements.song.value = record.song || '';
    attending = record.attending ? 'yes' : 'no';
    form.querySelectorAll('.rsvp-attend-btn').forEach((btn) => btn.classList.toggle('selected', btn.dataset.val === attending));
    activityOptions.forEach(({ id }) => {
      activityChoices[id] = record.activities?.[id] || '';
      form.querySelectorAll(`[data-activity-id="${id}"]`).forEach((btn) => btn.classList.toggle('selected', btn.dataset.val === activityChoices[id]));
    });
    syncSubmitState();
  };

  const lookupInput = form.querySelector('#r-lookup');
  const lookupResults = form.querySelector('#rsvpLookupResults');
  const renderLookupResults = () => {
    if (!lookupInput || !lookupResults) return;
    const query = lookupInput.value.trim().toLocaleLowerCase();
    if (query.length < 3) {
      lookupResults.hidden = true;
      lookupResults.replaceChildren();
      return;
    }
    const registeredNames = (state?.rsvps || []).map((record) => record.primaryName).filter(Boolean);
    const inviteeNames = Array.isArray(inviteeDirectory) ? inviteeDirectory : [];
    const searchableNames = [...new Set([...inviteeNames, ...registeredNames])]
      .sort((a, b) => a.localeCompare(b));
    const normalizedQuery = normalizeSearch(query);
    const matches = searchableNames.filter((name) => normalizeSearch(name).split(/\s+/)[0].startsWith(normalizedQuery));
    lookupResults.hidden = false;
    lookupResults.innerHTML = matches.length
      ? matches.map((name) => `<button type="button" class="rsvp-lookup-result" role="option" data-name="${escHtml(name)}">${escHtml(name)}</button>`).join('')
      : `<span class="rsvp-help">${escHtml(t('rsvp_lookup_no_match'))}</span>`;
    lookupResults.querySelectorAll('.rsvp-lookup-result').forEach((button) => {
      button.addEventListener('click', () => {
        const selectedName = button.dataset.name;
        lookupInput.value = selectedName;
        lookupResults.hidden = true;
        fillFromRecord((state?.rsvps || []).find((record) => record.primaryName === selectedName), selectedName);
      });
    });
  };
  lookupInput?.addEventListener('input', renderLookupResults);
  lookupInput?.addEventListener('blur', () => setTimeout(() => { if (lookupResults) lookupResults.hidden = true; }, 150));

  form.addEventListener('input', () => {
    syncSubmitState();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = document.getElementById('rsvpStatus');
    const name = form.elements.name?.value.trim();
    if (!name || !attending) return;
    if (!activityOptions.every(({ id }) => activityChoices[id])) {
      status.textContent = t('rsvp_activity_required');
      return;
    }

    status.textContent = t('rsvp_saving');
    const song = form.elements.song?.value.trim();
    const diet = form.elements.diet?.value.trim();
    const notes = form.elements.notes?.value.trim();
    const whatsapp = form.elements.whatsapp?.value.trim();
    const activities = Object.fromEntries(activityOptions.map(({ id }) => [id, activityChoices[id] || '']));

    const notesParts = [diet, song ? `Song: ${song}` : '', whatsapp ? `WhatsApp: ${whatsapp}` : '', notes].filter(Boolean);

    try {
      const payload = {
        ...(selectedRecordId ? { id: selectedRecordId } : {}),
        primaryName: name,
        attending: attending === 'yes',
        guests: [],
        diet,
        notes: notesParts.join(' · '),
        song,
        whatsapp,
        activities,
      };
      const result = await api('/api/rsvps', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      state.rsvps = upsertById(state.rsvps || [], result.rsvp);
      showConfetti();
      showRsvpSuccess(attending === 'yes');
    } catch (err) {
      const localRecord = {
        id: selectedRecordId || `local-${name.toLowerCase().replaceAll(' ', '-')}`,
        primaryName: name,
        email: '',
        attending: attending === 'yes',
        guests: [],
        diet,
        notes: notesParts.join(' · '),
        song,
        whatsapp,
        activities,
      };
      try {
        const saved = JSON.parse(localStorage.getItem('mc_local_rsvps') || '[]');
        localStorage.setItem('mc_local_rsvps', JSON.stringify(upsertById(saved, localRecord)));
        state.rsvps = upsertById(state.rsvps || [], localRecord);
        showConfetti();
        showRsvpSuccess(attending === 'yes');
      } catch (storageError) {
        status.textContent = t('rsvp_error');
        console.error(err, storageError);
      }
    }
  });

  inner.replaceChildren(form);
}

function showRsvpSuccess(attending) {
  const inner = document.getElementById('rsvpInner');
  if (!inner) return;
  inner.innerHTML = `
    <div class="rsvp-success">
      <div class="rsvp-received-stamp">
        <div class="pst">${escHtml(t('rsvp_received'))}</div>
        <div class="pss">${escHtml(t('rsvp_received_sub'))}</div>
      </div>
      <h3 class="rsvp-thanks">${escHtml(attending ? t('rsvp_thanks_yes') : t('rsvp_thanks_no'))}</h3>
      <p class="rsvp-detail">${escHtml(attending ? t('rsvp_detail_yes') : t('rsvp_detail_no'))}</p>
    </div>
  `;
}

function showConfetti() {
  const colors = ['#ff6b4a', '#ffc857', '#1a7a6b', '#2a1d15'];
  const pieces = Array.from({ length: 40 }, (_, i) => {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    const isPaper = Math.random() > 0.7;
    const color = colors[i % colors.length];
    const dx = (Math.random() - 0.5) * 600;
    const dy = -(Math.random() * 400 + 200);
    const rot = Math.random() * 360;
    const x = 50 + (Math.random() - 0.5) * 30;
    Object.assign(el.style, {
      left: `${x}%`, top: '50%',
      width: `${isPaper ? 20 : 10}px`, height: `${isPaper ? 16 : 5}px`,
      background: isPaper ? 'transparent' : color,
      border: isPaper ? `1.5px solid ${color}` : 'none',
      borderRadius: `${isPaper ? 0 : 2}px`,
      opacity: '1',
      transform: `rotate(${rot}deg)`,
      transition: 'transform 2.2s cubic-bezier(.2,.6,.3,1), opacity 1.8s ease-out 0.4s',
    });
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot + 720}deg)`;
      el.style.opacity = '0';
    }));
    return el;
  });
  setTimeout(() => pieces.forEach((el) => el.remove()), 2700);
}

// ===================== GUEST RENDER =====================
function ensureHotelPromoMarkup() {
  const card = document.querySelector('.hotel-card');
  const description = card?.querySelector('[data-i18n="stay_desc"]');
  if (!card || !description) return;

  let link = card.querySelector('.hotel-promo-link');
  if (!link) {
    link = document.createElement('a');
    link.className = 'hotel-promo-link';
    link.href = 'https://www.barcelo.com/en-us/occidental-at-xcaret-destination/';
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.dataset.i18n = 'stay_promo';
    description.insertAdjacentElement('afterend', link);
  }
  link.textContent = t('stay_promo');
}

function renderGuest() {
  document.body.classList.remove('event-view');
  app.replaceChildren(guestTemplate.content.cloneNode(true));
  applyTranslations();

  // Show guest chrome
  document.getElementById('siteNav')?.removeAttribute('hidden');
  document.getElementById('langSwitch')?.removeAttribute('hidden');
  document.getElementById('audioToggle')?.removeAttribute('hidden');

  buildSeal();
  startCountdown();
  setupParallax();
  renderMarquee();
  renderDayCards();
  renderHolboxFeature();
  renderHotelFacts();
  ensureHotelPromoMarkup();
  document.querySelector('[data-hotel-options]')?.addEventListener('click', () => navigateTo('/hotels'));
  renderDressTags();
  renderFaq();
  renderRsvpForm();

  // Reveal animations (next tick so DOM is ready)
  setTimeout(setupReveal, 50);
}

function renderHotelsPage() {
  document.body.classList.remove('event-view');
  if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
  document.getElementById('siteNav')?.removeAttribute('hidden');
  document.getElementById('langSwitch')?.removeAttribute('hidden');
  document.getElementById('audioToggle')?.removeAttribute('hidden');
  window.scrollTo(0, 0);
  app.innerHTML = `
    <main class="hotels-page">
      <a class="event-detail-back" href="/">← Back to the invitation</a>
      <div class="section-kicker">Where to stay</div>
      <h1>Three ways to make yourself at home.</h1>
      <p class="hotels-intro">No hotel is provided by us, so please arrange your own accommodation. The couple will stay at <a class="faq-inline-link" href="https://maps.app.goo.gl/z79v14FGxg6HzB7U9" target="_blank" rel="noreferrer">Occidental at Xcaret Destination</a> from Wednesday, April 28 until Wednesday, May 5. You can choose the same hotel or another base in Playa del Carmen that fits your trip.</p>
      <div class="hotel-options">
        <article class="hotel-option">
          <div class="hotel-option-level">Budget</div>
          <h2>Hotel Kinbe</h2>
          <p>A small, central option close to the beach and Quinta Avenida, ideal if you want to spend more time out exploring.</p>
          <a href="https://www.kinbe.com/" target="_blank" rel="noreferrer">Visit the official site ↗</a>
        </article>
        <article class="hotel-option hotel-option-featured">
          <div class="hotel-option-level">Mid-market</div>
          <h2>The Fives Downtown</h2>
          <p>A stylish option in the centre of Playa del Carmen, with residence-style rooms, a rooftop, and easy access to restaurants and shops.</p>
          <a href="https://www.thefiveshotels.com/the-fives-downtown-hotel--residences.html" target="_blank" rel="noreferrer">Visit the official site ↗</a>
        </article>
        <article class="hotel-option">
          <div class="hotel-option-level">High-end · couple’s hotel</div>
          <h2>Occidental at Xcaret Destination</h2>
          <p>The couple’s base for the week. There is currently a promotion on the official website.</p>
          <a href="https://maps.app.goo.gl/z79v14FGxg6HzB7U9" target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
          <a href="https://www.barcelo.com/en-us/occidental-at-xcaret-destination/" target="_blank" rel="noreferrer">Check the current promotion ↗</a>
        </article>
      </div>
      <section class="hotel-alternatives">
        <div class="hotel-alternatives-heading-wrap">
          <h2 class="hotel-alternatives-heading">Other options</h2>
          <p class="hotel-alternatives-intro">A few alternatives from the map, including three higher-end resort options and one central budget hotel.</p>
        </div>
        <article class="hotel-alternative">
          <div class="hotel-alternative-level">High-end alternative</div>
          <h3>Petit Lafitte Hotel</h3>
          <p>A relaxed beachfront stay north of Playa del Carmen.</p>
          <a href="https://maps.app.goo.gl/zUh9Qsp4uTmx4pgt8?g_st=ic" target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
        </article>
        <article class="hotel-alternative">
          <div class="hotel-alternative-level">High-end alternative</div>
          <h3>Sandos Caracol Nature Resort &amp; Water Park</h3>
          <p>A large resort with nature, pools, and water-park facilities.</p>
          <a href="https://www.google.com/maps?q=Sandos+Caracol+Nature+Resort+%26+Water+Park,+Cancun+-+Chetumal+km+295,+77710+Playa+del+Carmen,+Q.R.&amp;ftid=0x8f4e5d1373869c1f:0x73c6152510886982&amp;entry=gps" target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
        </article>
        <article class="hotel-alternative">
          <div class="hotel-alternative-level">Budget alternative</div>
          <h3>HM Playa del Carmen</h3>
          <p>A central, practical base close to Playa del Carmen’s restaurants and shops.</p>
          <a href="https://maps.app.goo.gl/XxtDbHgTwXCtBd5b9?g_st=ic" target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
        </article>
      </section>
    </main>
  `;
}

// ===================== PLANNER =====================
function isPlannerAdmin(user) {
  return String(user?.email || '').trim().toLowerCase() === PLANNER_ADMIN_EMAIL;
}

function renderPlannerAccess(user = null, message = '') {
  document.body.classList.remove('event-view');
  document.getElementById('siteNav')?.setAttribute('hidden', '');
  document.getElementById('langSwitch')?.setAttribute('hidden', '');
  document.getElementById('audioToggle')?.setAttribute('hidden', '');
  app.innerHTML = `
    <main class="planner-access">
      <section class="planner-access-card">
        <div class="planner-access-mark" aria-hidden="true">💍</div>
        <div class="kicker">Private planner</div>
        <h1>Wedding workspace.</h1>
        <p>Sign in with Google to access the private planning workspace.</p>
        ${user?.email ? `<p class="planner-access-account">Signed in as ${escHtml(user.email)}.</p>` : ''}
        <button class="primary-action" type="button" data-planner-auth-action>${user ? 'Sign out and use another account' : 'Continue with Google'}</button>
        <p class="planner-access-status" role="status">${escHtml(message)}</p>
        <a class="planner-access-back" href="/">Return to the guest invitation</a>
      </section>
    </main>
  `;
  const button = document.querySelector('[data-planner-auth-action]');
  const status = document.querySelector('.planner-access-status');
  button?.addEventListener('click', async () => {
    const auth = await getAppDeployAuth();
    if (!auth) {
      if (status) status.textContent = 'Google sign-in is unavailable here. Please use the published invitation link.';
      return;
    }
    button.disabled = true;
    try {
      if (user) {
        await auth.signOut();
        plannerUser = null;
        renderPlannerAccess();
        return;
      }
      if (status) status.textContent = 'Opening Google sign-in…';
      const result = await auth.signIn({ scope: 'openid email profile' });
      if (!isPlannerAdmin(result.user)) {
        await auth.signOut();
        renderPlannerAccess(result.user, `This workspace is reserved for ${PLANNER_ADMIN_EMAIL}.`);
        return;
      }
      plannerUser = result.user;
      state = null;
      stateScope = '';
      await render();
    } catch (error) {
      button.disabled = false;
      if (status) {
        status.textContent = error?.code === 'popup_blocked'
          ? 'Please allow pop-ups for Google sign-in and try again.'
          : error?.code === 'popup_closed'
            ? 'Sign-in was cancelled.'
            : 'Sign-in was not completed. Please try again.';
      }
      console.error(error);
    }
  });
}

async function ensurePlannerAccess() {
  const auth = await getAppDeployAuth();
  if (!auth) {
    renderPlannerAccess(null, 'Google sign-in is available on the published invitation only.');
    return false;
  }
  try {
    const user = await auth.getUser();
    if (!user) {
      renderPlannerAccess();
      return false;
    }
    if (!isPlannerAdmin(user)) {
      renderPlannerAccess(user, `This workspace is reserved for ${PLANNER_ADMIN_EMAIL}.`);
      return false;
    }
    plannerUser = user;
    return true;
  } catch (error) {
    renderPlannerAccess(null, 'We could not verify your Google account. Please try again.');
    console.error(error);
    return false;
  }
}

function renderPlanner() {
  document.body.classList.remove('event-view');
  if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
  app.replaceChildren(plannerTemplate.content.cloneNode(true));

  // Hide guest chrome on planner
  document.getElementById('siteNav')?.setAttribute('hidden', '');
  document.getElementById('langSwitch')?.setAttribute('hidden', '');
  document.getElementById('audioToggle')?.setAttribute('hidden', '');

  updatePlannerStats();
  renderTaskBoard();
  ensureInviteeDirectoryMarkup();
  ensureRsvpSections();
  renderInviteeTable();
  renderRsvpTable();
  bindPlanner();
}

function bindPlanner() {
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      taskFilter = btn.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('active', b === btn));
      renderTaskBoard();
    });
  });
  document.querySelectorAll('[data-invitee-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inviteeFilter = btn.dataset.inviteeFilter;
      document.querySelectorAll('[data-invitee-filter]').forEach((b) => b.classList.toggle('active', b === btn));
      renderInviteeTable();
    });
  });
  document.querySelector('[data-invitee-search]')?.addEventListener('input', (event) => {
    inviteeQuery = event.currentTarget.value;
    renderInviteeTable();
  });
  document.querySelector('[data-add-invitee]')?.addEventListener('click', () => {
    const record = { id: `draft-${Date.now()}`, name: '', created_at: '', updated_at: '' };
    inviteeRecords = [record, ...inviteeRecords];
    inviteeFilter = 'all';
    inviteeQuery = '';
    renderInviteeTable();
    const input = document.querySelector(`[data-invitee-id="${record.id}"]`);
    input?.focus();
  });
  document.querySelector('[data-add-rsvp]')?.addEventListener('click', () => {
    const record = {
      id: `draft-rsvp-${Date.now()}`,
      primaryName: '', email: '', whatsapp: '', attending: true, guests: [], diet: '', notes: '', song: '',
      activities: { cozumel: '', chichenItza: '', xcaret: '' }, created_at: '', updated_at: '',
    };
    state.rsvps = [record, ...(state.rsvps || [])];
    renderRsvpTable();
    document.querySelector(`[data-rsvp-id="${record.id}"] [data-rsvp-field="primaryName"]`)?.focus();
  });
  document.querySelector('[data-copy-link]')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const url = `${window.location.origin}/`;
    try {
      await navigator.clipboard.writeText(url);
      btn.textContent = 'Copied';
      setTimeout(() => { btn.textContent = 'Copy invite link'; }, 1400);
    } catch {
      btn.textContent = url;
    }
  });
}

function getInviteeRsvp(name) {
  const normalized = normalizeSearch(name);
  return (state?.rsvps || []).find((record) => normalizeSearch(record.primaryName) === normalized)
    || (state?.rsvps || []).find((record) => (record.guests || []).some((guest) => normalizeSearch(guest.name) === normalized));
}

function getInviteeStatus(name) {
  const rsvp = getInviteeRsvp(name);
  if (!rsvp) return { label: 'Awaiting RSVP', className: 'awaiting', rsvp: null };
  if (!rsvp.attending) return { label: 'Declined', className: 'declined', rsvp };
  return { label: 'Confirmed', className: 'confirmed', rsvp };
}

function ensureInviteeDirectoryMarkup() {
  if (document.querySelector('[data-invitee-table]')) return;
  const workspace = document.querySelector('.planner-workspace');
  const responseHeading = workspace?.querySelector('.rsvp-top');
  if (!workspace || !responseHeading) return;
  const section = document.createElement('div');
  section.innerHTML = `
    <div class="planner-top invitee-top">
      <div>
        <p class="kicker">Guest directory</p>
        <h2>Everyone invited</h2>
        <p class="planner-section-note">Edit a name here and save it. RSVP status is based on submitted responses.</p>
      </div>
      <button class="primary-action" type="button" data-add-invitee>Add invitee</button>
    </div>
    <div class="invitee-toolbar">
      <label class="invitee-search-wrap">
        <span class="sr-only">Search invitees</span>
        <input class="invitee-search" type="search" placeholder="Search invitees" aria-label="Search invitees" data-invitee-search />
      </label>
      <div class="task-filters" role="group" aria-label="Invitee filters">
        <button type="button" class="active" data-invitee-filter="all">All</button>
        <button type="button" data-invitee-filter="confirmed">Confirmed</button>
        <button type="button" data-invitee-filter="awaiting">Awaiting RSVP</button>
        <button type="button" data-invitee-filter="declined">Declined</button>
      </div>
    </div>
    <div class="invitee-table" data-invitee-table></div>
  `;
  responseHeading.parentNode.insertBefore(section, responseHeading);
}

function ensureRsvpSections() {
  const confirmedTable = document.querySelector('[data-rsvp-table]');
  if (!confirmedTable) return;
  const confirmedHeading = confirmedTable.parentElement?.querySelector('.rsvp-top');
  const confirmedHeadingCopy = confirmedHeading?.querySelector(':scope > div');
  if (confirmedHeadingCopy && !confirmedHeadingCopy.querySelector('[data-add-rsvp]')) {
    confirmedHeadingCopy.insertAdjacentHTML('beforeend', '<button class="primary-action rsvp-add-person" type="button" data-add-rsvp>Add person</button>');
  }
  if (document.querySelector('[data-rsvp-declined-table]')) return;
  const section = document.createElement('div');
  section.className = 'rsvp-declined-block';
  section.innerHTML = `
    <div class="planner-top rsvp-declined-top">
      <div>
        <p class="kicker">Guest responses</p>
        <h2>Not attending</h2>
        <p class="planner-section-note">These RSVP submissions are marked as not attending. Change Attendance to move a response back to Confirmed guest list.</p>
      </div>
    </div>
    <div class="rsvp-table" data-rsvp-declined-table></div>
  `;
  confirmedTable.insertAdjacentElement('afterend', section);
}

function renderInviteeTable() {
  const container = document.querySelector('[data-invitee-table]');
  if (!container) return;
  const normalizedQuery = normalizeSearch(inviteeQuery.trim());
  const filtered = inviteeRecords.filter((record) => {
    const status = getInviteeStatus(record.name);
    const matchesFilter = inviteeFilter === 'all' || status.className === inviteeFilter;
    const matchesQuery = !normalizedQuery || normalizeSearch(record.name).includes(normalizedQuery);
    return matchesFilter && matchesQuery;
  });

  if (!filtered.length) {
    container.innerHTML = '<p class="empty-state">No invitees match this view.</p>';
    return;
  }

  const rows = filtered.map((record) => {
    const status = getInviteeStatus(record.name);
    const rsvp = status.rsvp;
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><input class="invitee-name-input" data-invitee-id="${escHtml(record.id)}" value="" aria-label="Invitee name" /></td>
      <td><span class="invitee-status ${status.className}">${status.label}</span></td>
      <td>${escHtml(rsvp?.email || '—')}</td>
      <td><button type="button" class="invitee-save" data-save-invitee="${escHtml(record.id)}">Save</button></td>
    `;
    row.querySelector('[data-invitee-id]').value = record.name;
    row.querySelector('[data-save-invitee]').addEventListener('click', async (event) => {
      const button = event.currentTarget;
      const input = row.querySelector('[data-invitee-id]');
      const name = input.value.trim();
      if (!name) {
        input.focus();
        return;
      }
      button.disabled = true;
      try {
        const payload = { name };
        if (!String(record.id).startsWith('draft-') && !String(record.id).startsWith('static-')) payload.id = record.id;
        const result = await api('/api/invitees', { method: 'POST', body: JSON.stringify(payload) });
        inviteeRecords = Array.isArray(result.invitees) ? result.invitees : upsertById(inviteeRecords, result.invitee);
        inviteeDirectory = inviteeRecords.map((item) => item.name).filter(Boolean);
        renderInviteeTable();
      } catch (error) {
        button.disabled = false;
        button.textContent = 'Retry';
        console.error(error);
      }
    });
    return row;
  });
  container.innerHTML = '<table><thead><tr><th>Name</th><th>RSVP status</th><th>Email</th><th>Action</th></tr></thead><tbody></tbody></table>';
  container.querySelector('tbody').replaceChildren(...rows);
}

function updatePlannerStats() {
  const today = new Date();
  const daysLeft = Math.max(0, Math.ceil((WEDDING_DATE - today) / 86_400_000));
  const done = state.tasks.filter((t) => t.done).length;
  const total = state.tasks.length || 1;
  const attending = state.rsvps.filter((r) => r.attending);
  const partyCount = confirmedGuestRows().length;
  const daysEl = document.querySelector('[data-days-left]');
  const progEl = document.querySelector('[data-progress]');
  const rsvpEl = document.querySelector('[data-rsvp-count]');
  const partyEl = document.querySelector('[data-party-count]');
  if (daysEl) daysEl.textContent = daysLeft;
  if (progEl) progEl.textContent = `${Math.round((done / total) * 100)}%`;
  if (rsvpEl) rsvpEl.textContent = attending.length;
  if (partyEl) partyEl.textContent = partyCount;
}

function renderTaskBoard() {
  const board = document.querySelector('[data-task-board]');
  if (!board) return;
  const filtered = state.tasks.filter((task) => {
    if (taskFilter === 'open') return !task.done;
    if (taskFilter === 'done') return task.done;
    return true;
  });
  if (!filtered.length) { board.innerHTML = '<p class="empty-state">No tasks in this view.</p>'; return; }
  const categories = [...new Set(filtered.map((t) => t.category))];
  board.replaceChildren(
    ...categories.map((category) => {
      const group = document.createElement('section');
      group.className = 'task-group';
      const tasks = filtered.filter((t) => t.category === category);
      group.innerHTML = `<h3>${escHtml(category)}</h3>`;
      const list = document.createElement('div');
      list.className = 'task-list';
      tasks.forEach((task) => list.append(taskRow(task)));
      group.append(list);
      return group;
    }),
  );
}

function taskRow(task) {
  const row = document.createElement('label');
  row.className = `task-row${task.done ? ' done' : ''}`;
  const priorityClass = task.priority === 'High' ? ' priority-high' : '';
  row.innerHTML = `
    <input type="checkbox" ${task.done ? 'checked' : ''} aria-label="Mark ${escHtml(task.title)} done" />
    <span>
      <span class="task-title">${escHtml(task.title)}</span>
      <span class="task-meta">Due ${formatDate(task.due)} · ${escHtml(task.owner)}</span>
    </span>
    <span class="badge${priorityClass}">${escHtml(task.priority)}</span>
    <span class="badge">${daysUntil(task.due)}</span>
    <span class="badge">${task.done ? 'Done' : 'Open'}</span>
  `;
  row.querySelector('input').addEventListener('change', async (e) => {
    const done = e.currentTarget.checked;
    task.done = done;
    row.classList.toggle('done', done);
    updatePlannerStats();
    try {
      const result = await api('/api/tasks', { method: 'POST', body: JSON.stringify({ id: task.id, done }) });
      state.tasks = state.tasks.map((item) => (item.id === task.id ? result.task : item));
      updatePlannerStats();
      renderTaskBoard();
    } catch (err) {
      task.done = !done;
      e.currentTarget.checked = !done;
      row.classList.toggle('done', !done);
      console.error(err);
    }
  });
  return row;
}

function renderRsvpTable() {
  const confirmedContainer = document.querySelector('[data-rsvp-table]');
  if (!confirmedContainer) return;
  renderRsvpSection(confirmedContainer, state.rsvps.filter((record) => record.attending), 'No confirmed guests yet.');
  const declinedContainer = document.querySelector('[data-rsvp-declined-table]');
  if (declinedContainer) renderRsvpSection(declinedContainer, state.rsvps.filter((record) => !record.attending), 'No RSVP submissions marked as not attending.');
}

function renderRsvpSection(container, sourceRecords, emptyMessage) {
  const records = sourceRecords.slice().sort((a, b) => a.primaryName.localeCompare(b.primaryName));
  if (!records.length) { container.innerHTML = `<p class="empty-state">${escHtml(emptyMessage)}</p>`; return; }

  const choiceOptions = (selected) => ['yes', 'no', 'maybe']
    .map((value) => `<option value="${value}" ${selected === value ? 'selected' : ''}>${value === 'yes' ? 'Yes' : value === 'no' ? 'No' : 'Maybe'}</option>`)
    .join('');
  const activitySelect = (record, id) => `
    <select class="rsvp-admin-input" data-rsvp-field="activity:${id}" aria-label="${id} RSVP">
      <option value="">Not answered</option>
      ${choiceOptions(record.activities?.[id] || '')}
    </select>`;
  const rows = records.map((record) => {
    const row = document.createElement('tr');
    row.dataset.rsvpId = record.id;
    row.innerHTML = `
      <td><input class="rsvp-admin-input" data-rsvp-field="primaryName" aria-label="Name" /></td>
      <td><input class="rsvp-admin-input" data-rsvp-field="email" type="email" aria-label="Email" /></td>
      <td><input class="rsvp-admin-input" data-rsvp-field="whatsapp" type="tel" aria-label="WhatsApp" /></td>
      <td>
        <select class="rsvp-admin-input" data-rsvp-field="attending" aria-label="Attendance">
          <option value="yes">Confirmed</option>
          <option value="no">Declined</option>
        </select>
      </td>
      <td><input class="rsvp-admin-input" data-rsvp-field="guests" aria-label="Guests or plus-ones" /></td>
      <td>${activitySelect(record, 'cozumel')}</td>
      <td>${activitySelect(record, 'chichenItza')}</td>
      <td>${activitySelect(record, 'xcaret')}</td>
      <td><input class="rsvp-admin-input" data-rsvp-field="song" aria-label="Song request" /></td>
      <td><input class="rsvp-admin-input" data-rsvp-field="diet" aria-label="Dietary requirements" /></td>
      <td><textarea class="rsvp-admin-input rsvp-admin-notes" data-rsvp-field="notes" aria-label="Notes" rows="2"></textarea></td>
      <td class="rsvp-admin-date">${escHtml(formatDateTime(record.updated_at || record.created_at))}</td>
      <td><button type="button" class="invitee-save rsvp-save" data-save-rsvp>Save</button><span class="rsvp-save-status" aria-live="polite"></span></td>
    `;
    row.querySelector('[data-rsvp-field="primaryName"]').value = record.primaryName || '';
    row.querySelector('[data-rsvp-field="email"]').value = record.email || '';
    row.querySelector('[data-rsvp-field="whatsapp"]').value = record.whatsapp || '';
    row.querySelector('[data-rsvp-field="attending"]').value = record.attending ? 'yes' : 'no';
    row.querySelector('[data-rsvp-field="guests"]').value = (record.guests || []).map((guest) => guest.name).join(', ');
    row.querySelector('[data-rsvp-field="song"]').value = record.song || '';
    row.querySelector('[data-rsvp-field="diet"]').value = record.diet || '';
    row.querySelector('[data-rsvp-field="notes"]').value = record.notes || '';
    row.querySelector('[data-save-rsvp]').addEventListener('click', () => saveRsvpRow(row, record));
    return row;
  });

  container.innerHTML = `
    <table class="rsvp-admin-table">
      <thead><tr>
        <th>Name</th><th>Email</th><th>WhatsApp</th><th>Attendance</th><th>Guests / plus-ones</th>
        <th>Cozumel</th><th>Chichén Itzá</th><th>Xcaret</th><th>Song request</th><th>Dietary requirements</th>
        <th>Notes</th><th>Last updated</th><th>Action</th>
      </tr></thead>
      <tbody></tbody>
    </table>`;
  container.querySelector('tbody').replaceChildren(...rows);
}

async function saveRsvpRow(row, original) {
  const button = row.querySelector('[data-save-rsvp]');
  const status = row.querySelector('.rsvp-save-status');
  const value = (field) => row.querySelector(`[data-rsvp-field="${field}"]`)?.value.trim() || '';
  const isDraft = String(original.id).startsWith('draft-rsvp-');
  const primaryName = value('primaryName');
  const email = value('email');
  if (!primaryName || (!email && !isDraft)) {
    status.textContent = isDraft ? 'Name required' : 'Name and email required';
    return;
  }
  const guestNames = value('guests').split(',').map((name) => name.trim()).filter(Boolean);
  const activities = Object.fromEntries(['cozumel', 'chichenItza', 'xcaret'].map((id) => [id, value(`activity:${id}`)]));
  const payload = {
    id: original.id,
    manual: isDraft,
    primaryName,
    email,
    whatsapp: value('whatsapp'),
    attending: value('attending') === 'yes',
    guests: guestNames.map((name) => ({ name, type: 'Partner' })),
    song: value('song'),
    diet: value('diet'),
    notes: value('notes'),
    activities,
  };
  button.disabled = true;
  status.textContent = 'Saving…';
  try {
    const result = await api('/api/rsvps', { method: 'POST', body: JSON.stringify(payload) });
    state.rsvps = upsertById((state.rsvps || []).filter((record) => record.id !== original.id), result.rsvp);
    updatePlannerStats();
    renderRsvpTable();
  } catch (error) {
    button.disabled = false;
    status.textContent = 'Retry';
    console.error(error);
  }
}

function formatDateTime(value) {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function confirmedGuestRows() {
  return state.rsvps
    .filter((r) => r.attending)
    .flatMap((r) => {
      const h = r.primaryName;
      return [
        { name: r.primaryName, type: 'Invitee', household: h, email: r.email, notes: r.notes },
        ...r.guests.map((g) => ({ name: g.name, type: g.type || 'Guest', household: h, email: r.email, notes: r.notes })),
      ];
    });
}

function upsertById(items, record) {
  const idx = items.findIndex((i) => i.id === record.id);
  if (idx === -1) return [...items, record];
  return items.map((i) => (i.id === record.id ? record : i));
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function daysUntil(value) {
  const due = new Date(`${value}T12:00:00`);
  const days = Math.ceil((due - new Date()) / 86_400_000);
  if (days < 0) return 'Overdue';
  if (days === 0) return 'Today';
  return `${days}d`;
}

function renderEventDetail(eventId) {
  const event = getEvent(eventId);
  if (!event) {
    navigateTo('/');
    return;
  }

  document.body.classList.add('event-view');
  document.getElementById('siteNav')?.removeAttribute('hidden');
  document.getElementById('langSwitch')?.removeAttribute('hidden');
  document.getElementById('audioToggle')?.removeAttribute('hidden');
  window.scrollTo(0, 0);

  const mapLinks = event.mapLinks || (event.mapUrl ? [{ labelKey: 'event_detail_map', url: event.mapUrl }] : []);
  const mapMarkup = mapLinks.map((link) => `<a class="event-map-link" href="${escHtml(link.url)}" target="_blank" rel="noreferrer">${escHtml(t(link.labelKey))}</a>`).join('');

  app.innerHTML = `
    <main class="event-detail-page">
      <section class="event-detail-hero">
        <div class="event-detail-visual">
          <img src="${escHtml(event.image)}" alt="${escHtml(t(event.titleKey))}" />
          <div class="event-detail-stamp">${escHtml(t(event.stampKey))}</div>
        </div>
        <div class="event-detail-heading">
          <a class="event-detail-back" href="/">← ${escHtml(t('event_detail_back'))}</a>
          <div class="section-kicker">${escHtml(t('event_detail_kicker'))}</div>
          <div class="event-detail-code"><span>${escHtml(t(event.keyKey))}</span><span>${escHtml(t(event.dateKey))}</span></div>
          <h1>${escHtml(t(event.titleKey))}</h1>
          <p>${escHtml(t(event.descKey))}</p>
        </div>
      </section>

      <section class="event-detail-content">
        <div class="event-detail-facts">
          <div class="event-fact">
            <span>${escHtml(t('event_detail_when'))}</span>
            <strong>${escHtml(t(event.dayKey))}</strong>
            <strong>${escHtml(t(event.dateKey))}</strong>
            <em>${escHtml(t(event.timeKey))}</em>
          </div>
          <div class="event-fact">
            <span>${escHtml(t('event_detail_where'))}</span>
            <strong>${escHtml(t(event.placeKey))}</strong>
            ${mapMarkup || `<em>${escHtml(t(event.inviteOnly ? 'event_detail_no_location' : 'event_detail_no_map'))}</em>`}
          </div>
        </div>
        <div class="event-detail-note">
          <div class="section-kicker">${escHtml(t('event_detail_note'))}</div>
          <p>${escHtml(t(event.detailKey))}</p>
          ${event.dressCodeKey ? `<div class="event-detail-dress"><span>${escHtml(t('event_detail_dress_code'))}</span><strong>${escHtml(t(event.dressCodeKey))}</strong></div>` : ''}
          ${event.inviteOnly ? `<span class="event-detail-badge">${escHtml(t('event_detail_invite_only'))}</span>` : ''}
        </div>
      </section>
    </main>
  `;
}

// ===================== ROUTER =====================
async function render() {
  const currentRoute = routeName();
  if (currentRoute === 'planner') {
    if (!(await ensurePlannerAccess())) return;
    if (!state || stateScope !== 'planner') await loadState('planner');
    renderPlanner();
    return;
  }
  if (!state || stateScope !== 'public') await loadState('public');
  if (currentRoute === 'event') {
    renderEventDetail(eventIdFromPath());
  } else if (currentRoute === 'hotels') {
    renderHotelsPage();
  } else {
    renderGuest();
  }
}

// ===================== MOBILE NAV =====================
function setupMobileNav() {
  const burger = document.getElementById('navBurger');
  const nav = document.getElementById('siteNav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open);
  });

  // Close on link click
  document.getElementById('navLinks')?.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      nav.classList.remove('nav-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  document.querySelectorAll('.nav-links a:last-child').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      navigateTo('/planner');
    });
  });
}

function ensureWeddingFavicon() {
  const href = '/assets/wedding-ring.svg?v=20260823-emoji';
  document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach((link) => link.remove());
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.href = href;
  document.head.appendChild(link);
}

// ===================== BOOT =====================
buildLangSwitcher();
setupAudio();
setupMobileNav();
ensureWeddingFavicon();
applyTranslations();

window.addEventListener('popstate', render);

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link || link.origin !== window.location.origin || link.hash) return;
  e.preventDefault();
  window.history.pushState({}, '', link.href);
  render();
});

render().catch((err) => {
  app.innerHTML = '<p class="empty-state" style="padding:2rem">Could not load — start the server and refresh.</p>';
  console.error(err);
});
