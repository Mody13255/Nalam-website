/* ==========================================================================
   NALAM — Storefront interactions
   Cart, wishlist, accounts, checkout, catalogue, language and motion
   ========================================================================== */

(function () {
  'use strict';

  var CFG = window.NALAM_CONFIG || {};
  var PRODUCTS = Array.isArray(window.NALAM_PRODUCTS) ? window.NALAM_PRODUCTS : [];
  var CATEGORIES = Array.isArray(window.NALAM_CATEGORIES) ? window.NALAM_CATEGORIES : [];
  var PRODUCT_MAP = new Map(PRODUCTS.map(function (p) { return [p.id, p]; }));
  var CATEGORY_MAP = new Map(CATEGORIES.map(function (c) { return [c.id, c]; }));

  var STORE_KEYS = {
    lang: 'nalam.lang.v3',
    cart: 'nalam.cart.v3',
    wishlist: 'nalam.wishlist.v3',
    accounts: 'nalam.accounts.v3',
    session: 'nalam.session.v3'
  };

  var PHOTO_CACHE = new Map();
  var MAX_QTY = 20;
  var REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = {
    lang: 'en',
    cart: [],
    wishlist: [],
    accounts: [],
    sessionId: '',
    pendingCheckout: false,
    pendingVerify: null,
    hubTab: 'profile',
    activeCategory: 'all',
    currentProductId: '',
    modalQty: 1,
    authMode: 'signin',
    lastFocus: null,
    heroStage: -1,
    lastOrder: null
  };

  var refs = {};

  /* ------------------------------------------------------------------------
     Language
     ------------------------------------------------------------------------ */

  var AR = {
    page_title: 'نالام — مطابخ ودريسينج روم وأثاث فاخر حسب الطلب | القاهرة الجديدة',
    nav_showcase: 'المعرض',
    nav_stages: 'مراحل التنفيذ',
    nav_catalogue: 'الكاتالوج',
    nav_materials: 'الخامات والإكسسوارات',
    nav_contact: 'اتصل بنا',
    nav_wa: 'واتساب',
    nav_wishlist: 'المفضلة',
    nav_delivery: 'وعد التوصيل',
    lang_btn: 'English',
    announcement_text: '<strong>5,000 جنيه مصري فقط</strong> للتوصيل والتركيب الاحترافي في القاهرة والجيزة.',
    announcement_link: 'تفاصيل وعد التوصيل',
    hero_eyebrow: 'معرض القاهرة الجديدة المعماري',
    hero_title_1: 'شاهد المساحة',
    hero_title_em: 'تنبض بالحياة',
    hero_lead: 'من مساحة فارغة إلى مطبخ لا ترغب في مغادرته. تابع ست مراحل من تنفيذ نالام، ثم ادخل إلى الكاتالوج.',
    hero_stage_0_title: 'اللوحة الفارغة',
    hero_stage_0_desc: 'كل مشروع نالام يبدأ من فراغك، يُقاس بالمليمتر قبل أن يُرسم أي خط.',
    hero_stage_1_title: 'القاعدة تتشكّل',
    hero_stage_1_desc: 'تُجهّز الوحدات السفلية المقاومة للرطوبة وتُضبط وتُستوى بدقة مع حدود الغرفة.',
    hero_stage_2_title: 'معمارية بارتفاع كامل',
    hero_stage_2_desc: 'الأبراج ووحدات التخزين الممتدة من الأرض للسقف تصنع جداراً متناسقاً يعمل بقدر ما يبدو جميلاً.',
    hero_stage_3_title: 'الوحدات العلوية',
    hero_stage_3_desc: 'تضيف الوحدات العلوية وإضاءة الليد الدافئة عمقاً وطبقات من الضوء تماماً كما اعتمدت في التصميم ثلاثي الأبعاد.',
    hero_stage_4_title: 'تركيب الأجهزة',
    hero_stage_4_desc: 'تُركّب الأجهزة المدمجة والحوض والإكسسوارات بدقة ملليمترية وتُختبر داخل الموقع.',
    hero_stage_5_title: 'اللحظة الأخيرة',
    hero_stage_5_desc: 'أخضر سيج مطفي وكوارتز معرق وإضاءة دافئة تجتمع معاً — مطبخ نالام مكتمل وجاهز للسكن.',
    hero_cta_cat: 'استكشف الكاتالوج',
    hero_cta_book: 'احجز زيارة للمعرض',
    hero_chip_1: 'ضمان 5 سنوات',
    hero_chip_2: 'توصيل ثابت 5,000 جنيه',
    hero_chip_3: 'إنستاباي والمحفظة الإلكترونية',
    stage_live: 'تصميم 3D مباشر',
    stage_location: 'القاهرة الجديدة',
    stage_caption_kicker: 'بناء نالام',
    hero_scroll_cue: 'مرّر لتكتمل تفاصيل المطبخ',
    trust_1_title: 'ضمان 5 سنوات',
    trust_1_sub: 'تغطية كاملة للهيكل والإكسسوارات',
    trust_2_title: 'توصيل ثابت 5,000 جنيه',
    trust_2_sub: 'القاهرة والجيزة، والتركيب مشمول',
    trust_3_title: 'إنستاباي والمحفظة',
    trust_3_sub: 'دفع بسيط دون بطاقات',
    trust_4_title: 'تصميم 3D مخصص',
    trust_4_sub: 'شاهد النتيجة قبل التنفيذ',
    process_eyebrow: 'رحلة نالام',
    process_title: 'من أول رسم إلى <em>اللحظة الأخيرة.</em>',
    process_lead: 'كل مشروع يتبع نفس الانضباط الهادئ: نستمع بدقة، نرسم بدقة، ننفذ بصدق، ونركّب بعناية. تابع مشروعاً من الورشة إلى الغرفة.',
    process_badge: 'داخل الأتيليه',
    process_step_1_num: 'الخطوة 01 — تصميم 3D',
    process_step_1_title: 'تصميم المساحات، وخلق الإمكانات.',
    process_step_1_desc: 'كل مشروع نالام يبدأ بالتصميم ثلاثي الأبعاد. نمثّل غرفتك بصور واقعية لترى التخزين والإضاءة والتفاصيل قبل أن يُقطع أي لوح — وتخطّط بثقة.',
    process_tag_1a: 'تصميم دقيق',
    process_tag_1b: 'صور واقعية',
    process_tag_1c: 'تخطيط أفضل',
    process_step_2_num: 'الخطوة 02 — الخامات',
    process_step_2_title: 'ألواح مختارة لطريقة حياتك.',
    process_step_2_desc: 'علب المطابخ تحصل على كونتر مقاوم للرطوبة، والحمامات على بورديوم مقاوم للمياه 100%. تلمس كل تشطيب وحرف ومقبض في المعرض قبل الاعتماد.',
    process_tag_2a: 'كونتر 16 مم',
    process_tag_2b: 'بورديوم للمناطق الرطبة',
    process_tag_2c: 'SAMET وFGV',
    process_step_3_num: 'الخطوة 02 — التشطيب المسبق',
    process_step_3_title: 'من المواد الخام إلى التشكيل الدقيق.',
    process_step_3_desc: 'هنا يتشكّل الجودة. تقص وتقفّل وتُشكّل كل وحدة يدوياً في ورشتنا، ثم تُختبر جافة قبل مغادرة طاولة العمل — فما تراه هو ما تحصل عليه.',
    process_tag_3a: 'جودة في كل تفصيلة',
    process_tag_3b: 'تشطيب مثالي',
    process_tag_3c: 'ما تراه هو ما تحصل عليه',
    process_step_4_num: 'الخطوة 03 — في الموقع',
    process_step_4_title: 'مساحات حقيقية، عمل حقيقي، نتائج حقيقية.',
    process_step_4_desc: 'يحمي فريق التركيب أرضياتك ويضبط كل خط ويُنهي الإضاءة والإكسسوارات في الموقع. نسلّم غرفة نظيفة ودليل عناية وضماناً لخمس سنوات، مع صيانة عند الطلب.',
    process_tag_4a: 'تركيب احترافي',
    process_tag_4b: 'ضمان 5 سنوات',
    process_tag_4c: 'صيانة عند الطلب',
    process_caption_0_title: 'التصميم والمعاينة 3D',
    process_caption_0_sub: 'المرحلة 01 — قياس ونمذجة واعتماد',
    process_caption_1_title: 'اختيار الخامات',
    process_caption_1_sub: 'المرحلة 02 — تشطيبات وإكسسوارات',
    process_caption_2_title: 'التنفيذ في الورشة',
    process_caption_2_sub: 'المرحلة 03 — قص وتجميع واختبار',
    process_caption_3_title: 'التسليم والتركيب',
    process_caption_3_sub: 'المرحلة 04 — تركيب وضمان',
    spotlight_eyebrow: 'تجوّل في الغرفة',
    spotlight_title: 'شاهد التشطيب وهو يتحرك.',
    spotlight_quote: '«المطبخ يجب أن يبدو هادئاً قبل أن يبدو مبهراً. نصمم الضوء والوصول والإيقاع أولاً، ثم نختار الحجر.»',
    spotlight_credit: '— استوديو تصميم نالام، القاهرة الجديدة',
    catalogue_eyebrow: 'المجموعة',
    catalogue_title: 'قطع صُنعت <em>لأن تُعاش.</em>',
    catalogue_lead: 'نقطة بداية مدروسة، وليست حداً. كل قطعة تُصنع حسب الطلب ويمكن تعديل مقاسها أو تشطيبها أو إعادة تصورها لغرفتك. الأسعار تشمل التركيب الاحترافي في القاهرة والجيزة.',
    catalogue_note: 'قطعة · تُصنع حسب الطلب',
    catalogue_foot_1: 'كل قطعة تُصنع حسب الطلب',
    catalogue_foot_2: 'مقاسات وتشطيبات مخصصة',
    catalogue_foot_3: 'توصيل ثابت 5,000 جنيه',
    catalogue_foot_4: 'ضمان 5 سنوات',
    materials_eyebrow: 'الخامات والإكسسوارات',
    materials_title: 'الأجزاء التي <em>لا تراها.</em>',
    materials_lead: 'الباب الجميل سهل. أما الخزانة التي تبقى صامتة ومستقيمة وناعمة بعد عشر سنوات فهي الحرفة الحقيقية. هذا ما يقف خلف كل تشطيب نالام.',
    material_1_scope: 'المطابخ',
    material_1_title: 'جود وود / توب وود',
    material_1_desc: 'هياكل مطابخ HPL بيضاء مصممة بدقة من أجود ألواح Good Wood وTop Wood العالمية لضمان مقاومة الرطوبة، والمتانة الهيكلية، وتشطيب عصري يدوم طويلاً.',
    material_2_scope: 'غرف النوم والدريسينج',
    material_2_title: 'كونتر 16 مم مقاوم للتقوس',
    material_2_desc: 'كونتر مكسو بالميلامين بهيكل مستقر وأقل فراغات ممكنة، لتبقى خطوط الدولاب الطويلة مستقيمة والأبواب محاذية دائماً.',
    material_3_scope: 'المناطق الرطبة',
    material_3_title: 'بورديوم مقاوم للمياه 100%',
    material_3_desc: 'قلب مخصص للحمامات يقاوم الرطوبة والرشاش، مع أسطح كوارتز وإكسسوارات محمية من الرطوبة.',
    material_4_scope: 'الإكسسوارات',
    material_4_title: 'SAMET التركي وFGV الإيطالي',
    material_4_desc: 'مفصلات سوفت كلوز ومجرات سفلية مختارة لحركة ناعمة وعمر خدمة طويل، تُختبر قطعة بقطعة قبل التركيب.',
    material_5_scope: 'الإضاءة',
    material_5_title: 'بروفايلات ليد دافئة مدمجة',
    material_5_desc: 'بروفايلات مخفية وقابلة للتعتيم تغمر أسطح العمل ودواخل الدولاب بضوء ناعم دون وهج أو قطع ظاهرة.',
    warranty_1_title: 'ضمان 5 سنوات',
    warranty_1_sub: 'تغطية الهيكل والإكسسوارات',
    warranty_2_title: 'تركيب احترافي',
    warranty_2_sub: 'مشمول مع كل طلب في القاهرة والجيزة',
    warranty_3_title: 'عناية بعد البيع',
    warranty_3_sub: 'ضبط وقطع غيار وزيارات صيانة عند الطلب',
    delivery_eyebrow: 'وعد التوصيل',
    delivery_title: 'سعر واحد ثابت. <em>دون مفاجآت.</em>',
    delivery_note: 'التوصيل والتركيب الاحترافي بسعر ثابت 5,000 جنيه مصري في أي مكان بالقاهرة والجيزة (حتى الدور الثاني) ينطبق على أي حجم طلب، سواء قطعة واحدة أو غرف كاملة.',
    delivery_bullet_1: 'نفس رسوم 5,000 جنيه مصري سواء طلبت كومود واحداً أو منزلاً كاملاً.',
    delivery_bullet_2: 'التركيب الاحترافي والضبط وضبط الإكسسوارات مشمولة.',
    delivery_bullet_3: 'رقم الدور مطلوب للتنظيم اللوجستي، وتُضاف رسوم للأدوار الأعلى من الثاني.',
    delivery_bullet_4: 'الدفع عبر إنستاباي أو المحفظة الإلكترونية، ويؤكده فريقنا على واتساب.',
    delivery_cta: 'ابدأ طلبك',
    delivery_card_label: 'توصيل بسعر ثابت',
    delivery_card_badge: 'القاهرة والجيزة',
    delivery_card_sub: 'التركيب الاحترافي مشمول · حتى الدور الثاني',
    delivery_card_row_1: 'التوصيل والتركيب',
    delivery_card_row_1_val: '5,000 جنيه',
    delivery_card_row_2: 'رسوم الأدوار الأعلى',
    delivery_card_row_2_val: '1,000 جنيه',
    delivery_card_row_3: 'حد لحجم الطلب',
    delivery_card_row_3_val: 'لا يوجد',
    delivery_badge_strong: 'توصيل بسعر ثابت:',
    delivery_badge_text: 'نفس رسوم 5,000 جنيه مصري سواء طلبت قطعة واحدة أو غرفة كاملة.',
    faq_eyebrow: 'معلومات مفيدة',
    faq_title: 'أسئلة، <em>وأجوبة.</em>',
    faq_lead: 'كل ما تحتاجه قبل الطلب. إذا لم تجد سؤالك، يرد فريقنا على واتساب خلال ساعات المعرض.',
    faq_contact_label: 'ما زلت تفكر؟',
    faq_contact_link: 'تحدث إلى مصمم',
    faq_q1: 'كيف يعمل التوصيل الثابت بـ 5,000 جنيه؟',
    faq_a1: 'رسوم ثابتة واحدة 5,000 جنيه مصري تغطي التوصيل والتركيب الاحترافي في أي مكان بالقاهرة والجيزة حتى الدور الثاني. نفس الرسوم تنطبق سواء كان طلبك كومود واحداً أو غرفة كاملة. تُضاف رسوم صغيرة للأدوار الأعلى من الثاني؛ نطلب رقم الدور ليصل فريق التركيب مستعداً.',
    faq_q2: 'هل يمكنني الطلب دون إنشاء حساب؟',
    faq_a2: 'نعم. يمكنك إضافة القطع إلى السلة وحفظ المفضلة دون تسجيل دخول. الحساب مطلوب فقط عند تأكيد الطلب، حتى نحفظ تاريخ طلباتك وبيانات التوصيل وسجل الضمان في مكان واحد. إذا سجلت الدخول عند الدفع، تعود سلتك كما تركتها.',
    faq_q3: 'كيف أدفع عبر إنستاباي أو المحفظة؟',
    faq_a3: 'اختر إنستاباي أو المحفظة الإلكترونية في السلة، أكّد طلبك، وسنرسل ملخصاً ثنائي اللغة على واتساب. يرد فريقنا ببيانات الدفع ويؤكد موعد التصنيع. لا نجمع بيانات البطاقات على هذا الموقع.',
    faq_q4: 'هل أسعار الكاتالوج نهائية؟',
    faq_a4: 'أسعار الكاتالوج نقطة بداية شفافة للمقاس والتشطيب المذكورين، وتشمل التركيب. قد تغيّر المقاسات المخصصة أو الأحجار الفاخرة أو الوحدات الإضافية السعر النهائي. نؤكد كل تفصيلة كتابةً قبل بدء التصنيع.',
    faq_q5: 'ماذا يغطي ضمان الخمس سنوات؟',
    faq_a5: 'يغطي الضمان الهيكل والإكسسوارات الموردة تحت الاستخدام المنزلي الطبيعي، ويشمل ضبط المفصلات والمجرات وعيوب التصنيع والثبات الإنشائي. لا يغطي التلف العرضي أو أضرار المياه من مصادر خارجية أو التآكل الطبيعي للأقمشة.',
    faq_q6: 'هل يمكنني زيارة المعرض قبل الطلب؟',
    faq_a6: 'يسعدنا ذلك. معرض القاهرة الجديدة مفتوح يومياً من ١١:٠٠ صباحًا حتى ٨:٠٠ مساءً. اتصل أو راسلنا لحجز استشارة، وأحضر مقاسات الغرفة أو المخطط إن أمكن.',
    contact_eyebrow: 'زيارة أو حديث',
    contact_title: 'لنصمم <em>مساحتك.</em>',
    contact_lead: 'احجز استشارة في المعرض، أرسل مخططك، أو أخبرنا بما تحلم به. سيرد مصمم بالخطوة العملية التالية.',
    showroom_title: 'معرض القاهرة الجديدة',
    showroom_open: 'مفتوح يومياً',
    showroom_address_label: 'العنوان',
    showroom_address: 'معرض نالام، التجمع الخامس، القاهرة الجديدة، مصر',
    showroom_phone_label: 'الهاتف وواتساب',
    showroom_hours_label: 'ساعات المعرض',
    showroom_hours: 'يومياً: ١١:٠٠ صباحًا – ٨:٠٠ مساءً (المعرض والاستشارات)',
    showroom_orders_label: 'الطلبات والتوصيل',
    showroom_orders: 'توصيل ثابت 5,000 جنيه في القاهرة والجيزة، والتركيب مشمول',
    showroom_map_cta: 'افتح في خرائط جوجل',
    contact_form_title: 'اطلب استشارة',
    contact_form_sub: 'أخبرنا قليلاً عن الغرفة. نرد على واتساب خلال ساعات المعرض.',
    form_name: 'الاسم الكامل',
    form_phone: 'رقم الهاتف',
    form_governorate: 'المحافظة',
    form_select: 'اختر…',
    gov_cairo: 'القاهرة',
    gov_giza: 'الجيزة',
    gov_other: '(Other)',
    form_interest: 'مهتم بـ',
    interest_kitchen: 'مطبخ',
    interest_dressing: 'دريسينج روم',
    interest_bedroom: 'غرفة نوم',
    interest_full: 'منزل كامل',
    interest_other: 'أخرى',
    form_message: 'رسالتك <span>(اختياري)</span>',
    form_submit: 'أرسل عبر واتساب',
    form_note: 'بالإرسال توافق على التواصل معك بخصوص استفسارك. لا تُجمع بيانات البطاقات على هذا الموقع.',
    form_success: 'شكراً — رسالتك جاهزة في واتساب. أرسلها وسيرد فريقنا قريباً.',
    footer_desc: 'مطابخ ودريسينج روم وأثاث مخصص، تُصمم وتُنفذ في القاهرة الجديدة بخامات معتمدة وتركيب احترافي وضمان خمس سنوات.',
    footer_badge_1: 'ضمان 5 سنوات',
    footer_badge_2: 'توصيل ثابت 5,000 جنيه',
    footer_badge_3: 'إنستاباي والمحفظة',
    footer_explore: 'استكشف',
    footer_visit: 'زيارة وتواصل',
    footer_faq: 'الأسئلة الشائعة',
    footer_showroom_page: 'المعرض والاتجاهات',
    footer_hours: 'يومياً: ١١:٠٠ صباحًا – ٨:٠٠ مساءً<br>التجمع الخامس، القاهرة الجديدة',
    footer_copyright_prefix: 'نالام للمطابخ والدريسينج روم.',
    footer_copyright_suffix: 'جميع الحقوق محفوظة.',
    footer_shop: 'تسوق المجموعة',
    footer_back_top: 'إلى الأعلى ↑',
    cart_eyebrow: 'اختيارك',
    cart_title: 'سلة التسوق',
    cart_items_heading: 'قطعك',
    cart_empty_title: 'سلتك ما زالت فارغة.',
    cart_empty_desc: 'استكشف المجموعة وأضف قطعة للبدء. يبقى التوصيل ثابتاً بـ 5,000 جنيه متى كنت جاهزاً.',
    cart_empty_cta: 'استكشف الكاتالوج',
    checkout_step_details: 'بيانات التوصيل',
    checkout_required: 'كل الحقول مطلوبة',
    checkout_name: 'اسم العميل',
    checkout_phone: 'رقم الهاتف',
    checkout_gov: 'المحافظة',
    checkout_floor: 'رقم الدور <span>(للتنظيم اللوجستي)</span>',
    checkout_account_required: 'الحساب مطلوب لتأكيد طلبك. سلتك محفوظة وتُستأنف بعد تسجيل الدخول.',
    checkout_step_payment: 'طريقة الدفع',
    checkout_no_card: 'لا تُجمع بيانات البطاقات',
    payment_instapay_sub: 'تحويل إلى حساب إنستاباي',
    payment_wallet: 'المحفظة الإلكترونية',
    payment_wallet_sub: 'إرسال إلى رقم محفظتنا',
    payment_details_label: 'بيانات الدفع',
    copy: 'نسخ',
    payment_instapay_note: 'أرسل الإجمالي ثم شارك الإيصال على واتساب. نؤكد موعد التصنيع في نفس اليوم.',
    summary_items: 'القطع',
    summary_delivery: 'التوصيل',
    summary_surcharge: 'رسوم الدور الأعلى',
    summary_total: 'الإجمالي',
    floor_ground: 'الطابق الأرضي',
    floor_higher: 'أدوار أعلى',
    checkout_confirm: 'تأكيد الطلب والإرسال عبر واتساب',
    checkout_secure: 'ملخص آمن · يؤكد فريقنا الدفع على واتساب',
    wishlist_eyebrow: 'محفوظة لوقت لاحق',
    wishlist_title: 'المفضلة',
    wishlist_empty_title: 'لا يوجد محفوظ بعد.',
    wishlist_empty_desc: 'اضغط القلب على أي قطعة لتبقى هنا أثناء التفكير.',
    wishlist_empty_cta: 'تصفح المجموعة',
    wishlist_note: 'تبقى القطع المحفوظة على هذا الجهاز. أضف أي قطعة إلى سلتك متى أردت.',
    wishlist_cta: 'متابعة التصفح',
    modal_price_label: 'السعر شامل التركيب',
    modal_add_cart: 'أضف إلى السلة',
    modal_spec_dimensions: 'المقاسات',
    modal_spec_material: 'الخامة',
    modal_spec_hardware: 'الإكسسوارات',
    modal_spec_finish: 'التشطيب',
    modal_spec_code: 'الكود',
    modal_delivery: 'توصيل ثابت 5,000 جنيه وتركيب احترافي في القاهرة والجيزة، أياً كان حجم الطلب.',
    modal_support: 'تحتاج مقاساً أو تشطيباً مخصصاً؟',
    modal_support_link: 'اسأل مصمماً على واتساب',
    auth_visual_title: 'منزلك، بكل تفاصيله.',
    auth_visual_desc: 'حساب واحد لطلباتك وبيانات التوصيل وسجل الضمان — محفوظ بهدوء على هذا الجهاز.',
    auth_benefit_1: 'استأنف سلتك تماماً كما تركتها',
    auth_benefit_2: 'احتفظ ببيانات التوصيل والدور جاهزة',
    auth_benefit_3: 'اطلع على تاريخ طلباتك وسجل الضمان',
    auth_title: 'أهلاً بعودتك.',
    auth_subtitle: 'سجل الدخول لتأكيد طلبك وحفظ تفاصيلك في مكان واحد.',
    auth_tab_signin: 'تسجيل الدخول',
    auth_tab_signup: 'إنشاء حساب',
    auth_email: 'البريد الإلكتروني',
    auth_password: 'كلمة المرور',
    auth_signin_cta: 'تسجيل الدخول والمتابعة',
    auth_footnote: 'يحفظ هذا الموقع الحسابات محلياً على جهازك. تُشفّر كلمة المرور قبل الحفظ؛ لا تعِد استخدام كلمة مرور حساسة.',
    auth_support: 'تحتاج مساعدة في حسابك؟',
    auth_name: 'الاسم الكامل',
    auth_phone: 'رقم الهاتف',
    auth_gov: 'المحافظة',
    auth_confirm: 'تأكيد كلمة المرور',
    auth_signup_cta: 'إنشاء الحساب',
    auth_signup_note: 'بإنشاء حساب توافق على التواصل معك بخصوص طلباتك واستشاراتك. لا تُحفظ بيانات البطاقات.',
    auth_city: 'City / District',
    auth_street: 'Street address',
    auth_building: 'Building / House number',
    auth_floor: 'Floor number',
    auth_apartment: 'Apartment number',
    profile_stat_orders: 'الطلبات',
    profile_stat_wishlist: 'المفضلة',
    profile_stat_cart: 'في السلة',
    profile_recent_orders: 'أحدث الطلبات',
    profile_view_cart: 'عرض السلة',
    profile_view_wishlist: 'المفضلة',
    profile_signout: 'تسجيل الخروج',
    account_signin: 'تسجيل الدخول',
    auth_terms_label: 'أوافق على',
    auth_terms_link: 'الشروط والخدمات',
    verify_title: 'تحقق من بريدك الإلكتروني.',
    verify_desc: 'أنشأنا رمزاً من 6 أرقام لحسابك. أدخله بالأسفل لتفعيل الحساب وتسجيل الدخول.',
    verify_code_label: 'الرمز المكوّن من 6 أرقام',
    verify_btn: 'تحقق وتفعيل',
    verify_resend: 'إعادة إرسال الرمز',
    verify_demo_note: 'وضع التجربة — رمزك معروض بالأسفل للاختبار.',
    profile_verified: 'موثّق',
    profile_unverified: 'غير موثّق',
    hub_tab_profile: 'الملف الشخصي',
    hub_tab_orders: 'طلباتي',
    avatar_upload: 'رفع صورة',
    avatar_remove: 'إزالة الصورة',
    avatar_hint: 'JPG أو PNG. تُحفظ على هذا الجهاز فقط.',
    edit_first: 'الاسم الأول',
    edit_last: 'اسم العائلة',
    edit_address: 'العنوان',
    edit_save: 'حفظ التغييرات',
    order_track: 'تتبع',
    terms_eyebrow: 'نالام',
    terms_title: 'الشروط والخدمات',
    terms_intro: 'بإنشاء حساب وتأكيد طلب، فأنت توافق على الشروط التالية.',
    terms_lead_title: '1. التصنيع المخصص ومواعيد التسليم',
    terms_lead_body: 'تُصنع كل قطعة من نالام حسب الطلب. مدة التصنيع عادةً 4–8 أسابيع من التصميم ثلاثي الأبعاد المؤكد والدفعة، حسب توفر الخامات والتشطيب. نؤكد موعداً تقديرياً كتابياً قبل بدء التصنيع.',
    terms_deposit_title: '2. الدفعة المقدمة والإلغاء',
    terms_deposit_body: 'تُطلب دفعة مقدمة بنسبة 60% لبدء التصنيع. الدفعة قابلة للاسترداد حتى يتم شراء الخامات أو تقطيعها— أيهما أسبق. الإلغاء بعد بدء التصنيع غير قابل للاسترداد.',
    terms_delivery_title: '3. التوصيل وقواعد الأدوار',
    terms_delivery_body: 'التوصيل والتركيب الاحترافي بسعر ثابت 5,000 جنيه في القاهرة والجيزة، حتى الدور الثاني. الأدوار الأعلى، أو المواقع غير الآمنة للشحن، قد تخضع لرسوم إضافية يُتفق عليها كتابياً قبل الشحن.',
    terms_warranty_title: '4. نطاق الضمان',
    terms_warranty_body: 'نوفّر ضماناً لمدة 5 سنوات يغطي الأثاث والأطقم وأعطال التصنيع عند الاستخدام المنزلي الطبيعي. لا يشمل الضرر الناتج عن سوء الاستخدام أو تسرّب المياه أو التعديل غير المصرح به أو الاستهلاك الطبيعي للأسطح.',
    terms_abuse_title: '5. حماية من الاستغلال',
    terms_abuse_body: 'يحتفظ نالام بالحق في رفض أو تقييد أو إلغاء أي طلب أو حساب يستغل أخطاء التسعير أو الخصومات أو الدفع، أو يستخدم أدوات آلية، أو يمارس نشاطاً احتيالياً. قد يؤدي الاستغلال المؤكد إلى بطلان الاسترداد والدفعة والضمان، وقد نصحّح أو نلغي المعاملات المتأثرة.',
    terms_agree: 'أوافق — متابعة',

    /* --- Account Hub Dashboard (account.html) --- */
    hub_guest_eyebrow: 'منطقة الأعضاء',
    hub_guest_title: 'سجّل الدخول للوصول إلى لوحة حسابك',
    hub_guest_desc: 'عرض وتعديل ملفك الشخصي وبيانات التوصيل وتاريخ طلباتك في مكان واحد.',
    hub_guest_cta: 'تسجيل الدخول / إنشاء حساب',
    hub_upload_photo: 'رفع صورة',
    hub_remove_photo: 'إزالة',
    hub_avatar_hint: 'PNG أو JPG أو WebP · حد أقصى 256×256 بكسل',
    hub_stat_cart: 'السلة',
    hub_stat_wish: 'المفضلة',
    hub_stat_orders: 'الطلبات',
    hub_payment_tracking: 'الدفع والتتبع',
    hub_sign_out: 'تسجيل الخروج',
    hub_section_personal_eyebrow: 'القسم أ',
    hub_section_personal: 'البيانات الشخصية',
    hub_full_name: 'الاسم الكامل',
    hub_phone: 'الهاتف / واتساب',
    hub_email: 'البريد الإلكتروني',
    hub_section_address_eyebrow: 'القسم ب',
    hub_section_address: 'عنوان التوصيل في القاهرة والجيزة',
    hub_save_changes: 'حفظ التغييرات',
    hub_save_note: 'تُحدَّث بيانات الدفع السريع فور الحفظ.'
  };

  var MESSAGES = {
    en: {
      signin_label: 'Sign In',
      items: '{{n}} items',
      item_one: '{{n}} item',
      added: '{{name}} added to your cart.',
      removed: 'Removed from your cart.',
      wish_added: '{{name}} saved to your wishlist.',
      wish_removed: '{{name}} removed from your wishlist.',
      max_qty: 'You can add up to {{n}} of this piece per order.',
      copied: 'Copied to clipboard.',
      copy_failed: 'Could not copy — please select the text manually.',
      auth_required: 'Sign in to confirm your order. Your cart is saved.',
      auth_banner: 'Sign in or create an account to confirm your order. Your cart and delivery details are waiting.',
      resume_success: 'Signed in — your cart is ready. Confirm your order below.',
      welcome: 'Welcome back, {{name}}.',
      account_created: 'Your account is ready. Welcome to Nalam, {{name}}.',
      signed_out: 'You have been signed out.',
      order_sent: 'Your order summary is open in WhatsApp. Send the message and we will confirm your slot.',
      order_saved: 'Order {{id}} saved to your account.',
      empty_cart: 'Your cart is empty. Add a piece to continue.',
      empty_wishlist: 'Your wishlist is empty.',
      signed_in_as: 'Signed in as {{name}} — your details are prefilled.',
      guest_note: 'An account is required to confirm your order. Your cart is saved and resumes after sign-in.',
      contact_ready: 'Your message is ready in WhatsApp. Send it and our team will reply shortly.',
      cart_meta: '{{count}} · Cairo & Giza delivery',
      wish_meta: '{{count}} saved',
      order_note: 'Flat-rate 5,000 EGP delivery & professional installation across anywhere in Cairo & Giza (up to 2nd floor) applies to any order size, whether single pieces or full rooms.',
      wallet_note: 'Send the total to our mobile wallet, then share the receipt on WhatsApp.',
      err_required: 'This field is required.',
      err_name: 'Please enter your full name (at least 2 characters).',
      err_phone: 'Enter a valid Egyptian mobile number, for example 011 3228 4750.',
      err_email: 'Enter a valid email address.',
      err_password: 'Use at least 8 characters with letters and numbers.',
      err_confirm: 'The passwords do not match.',
      err_payment: 'Choose InstaPay or Mobile Wallet.',
      err_floor: 'Select the floor for installation logistics.',
      err_exists: 'An account already exists with this email. Please sign in.',
      err_credentials: 'Email or password is incorrect.',
      err_secure: 'Account security is unavailable in this browser context. Open the site over HTTPS.',
      no_orders: 'No orders yet — your first piece is waiting.',
      order_status: 'Sent via WhatsApp',
      cart_short: 'Cart',
      wish_short: 'Saved',
      close: 'Close',
      wa_order_title: 'NEW NALAM ORDER',
      wa_order_title_ar: 'طلب جديد من نالام',
      wa_order_ref: 'Order reference',
      wa_customer: 'Customer',
      wa_phone: 'Phone',
      wa_governorate: 'Governorate',
      wa_floor: 'Floor',
      wa_payment: 'Payment method',
      wa_items: 'ITEMS',
      wa_items_ar: 'القطع',
      wa_qty: 'Qty',
      wa_dimensions: 'Dimensions',
      wa_subtotal: 'Items subtotal',
      wa_delivery: 'Delivery & installation',
      wa_total: 'TOTAL',
      wa_delivery_note: 'Flat 5,000 EGP delivery & professional installation across Cairo & Giza (up to 2nd floor), any order size.',
      wa_delivery_note_ar: 'توصيل وتركيب احترافي بسعر ثابت 5,000 جنيه مصري في القاهرة والجيزة (حتى الدور الثاني)، لأي حجم طلب.',
      wa_thanks: 'Thank you — the Nalam team will confirm your production slot on this chat.',
      wa_thanks_ar: 'شكراً — سيؤكد فريق نالام موعد التصنيع على هذه المحادثة.',
      wa_contact_title: 'NEW NALAM CONSULTATION',
      wa_contact_title_ar: 'استشارة جديدة من نالام',
      wa_interest: 'Interested in',
      wa_message: 'Message',
      wa_contact_thanks: 'Please send this message so our designers can reply.',
      wa_contact_thanks_ar: 'يرجى إرسال هذه الرسالة ليرد مصممونا.',
      auth_title_signin: 'Welcome back.',
      auth_subtitle_signin: 'Sign in to confirm your order and keep your details in one place.',
      auth_title_signup: 'Create your Nalam account.',
      auth_subtitle_signup: 'One account for orders, delivery details and your warranty record.',
      auth_tab_signin: 'Sign In',
      auth_tab_signup: 'Create Account',
      auth_busy: 'Please wait…',
      err_terms: 'Please accept the Terms & Services to create your account.',
      verify_sent: 'A 6-digit code was generated for {{email}}. Enter it below.',
      err_verify_none: 'No verification is pending. Please create your account again.',
      err_code: 'Enter the 6-digit code.',
      err_code_mismatch: 'That code does not match. Please try again.',
      verify_resent: 'A new code has been generated.',
      profile_verified: 'Verified',
      profile_unverified: 'Not verified',
      order_track: 'Track',
      profile_saved: 'Your details were saved.',
      avatar_saved: 'Profile photo updated.',
      avatar_failed: 'Could not load that image. Please try another.',
      avatar_removed: 'Profile photo removed.',
      date_locale: 'en-GB',
      footer_year: '2026',

      /* --- Account Hub Dashboard (account.html) --- */
      hub_guest_eyebrow: 'MEMBER AREA',
      hub_guest_title: 'Sign in to access your Account Hub',
      hub_guest_desc: 'View and edit your profile, delivery details, and order history all in one place.',
      hub_guest_cta: 'Sign In / Create Account',
      hub_upload_photo: 'Upload Photo',
      hub_remove_photo: 'Remove',
      hub_avatar_hint: 'PNG, JPG or WebP · max 256×256px',
      hub_stat_cart: 'Cart Items',
      hub_stat_wish: 'Wishlist',
      hub_stat_orders: 'Orders',
      hub_payment_tracking: 'Payment & Tracking',
      hub_sign_out: 'Sign Out',
      hub_section_personal_eyebrow: 'SECTION A',
      hub_section_personal: 'Personal Details',
      hub_full_name: 'Full Name',
      hub_phone: 'Phone / WhatsApp',
      hub_email: 'Email Address',
      hub_section_address_eyebrow: 'SECTION B',
      hub_section_address: 'Cairo & Giza Delivery Address',
      hub_save_changes: 'Save Changes',
      hub_save_note: 'Changes update your checkout autofill instantly.',
      hub_profile_saved: 'Profile details updated.',
      hub_profile_saved_ar: 'تم تحديث بيانات الحساب'
    },
    ar: {
      signin_label: 'تسجيل الدخول',
      items: '{{n}} قطعة',
      item_one: 'قطعة واحدة',
      added: 'تمت إضافة {{name}} إلى سلتك.',
      removed: 'تمت الإزالة من سلتك.',
      wish_added: 'تم حفظ {{name}} في المفضلة.',
      wish_removed: 'تمت إزالة {{name}} من المفضلة.',
      max_qty: 'يمكنك إضافة {{n}} قطعة كحد أقصى من هذا المنتج في الطلب.',
      copied: 'تم النسخ.',
      copy_failed: 'تعذر النسخ — حدد النص يدوياً.',
      auth_required: 'سجل الدخول لتأكيد طلبك. سلتك محفوظة.',
      auth_banner: 'سجل الدخول أو أنشئ حساباً لتأكيد طلبك. سلتك وبيانات التوصيل في انتظارك.',
      resume_success: 'تم تسجيل الدخول — سلتك جاهزة. أكّد طلبك بالأسفل.',
      welcome: 'أهلاً بعودتك، {{name}}.',
      account_created: 'حسابك جاهز. أهلاً بك في نالام، {{name}}.',
      signed_out: 'تم تسجيل الخروج.',
      order_sent: 'ملخص طلبك مفتوح في واتساب. أرسل الرسالة وسنؤكد موعدك.',
      order_saved: 'تم حفظ الطلب {{id}} في حسابك.',
      empty_cart: 'سلتك فارغة. أضف قطعة للمتابعة.',
      empty_wishlist: 'قائمة المفضلة فارغة.',
      signed_in_as: 'مسجل الدخول باسم {{name}} — بياناتك معبأة مسبقاً.',
      guest_note: 'الحساب مطلوب لتأكيد طلبك. سلتك محفوظة وتُستأنف بعد تسجيل الدخول.',
      cart_meta: '{{count}} · توصيل القاهرة والجيزة',
      wish_meta: '{{count}} محفوظة',
      order_note: 'التوصيل والتركيب الاحترافي بسعر ثابت 5,000 جنيه مصري في أي مكان بالقاهرة والجيزة (حتى الدور الثاني) ينطبق على أي حجم طلب، سواء قطعة واحدة أو غرف كاملة.',
      wallet_note: 'أرسل الإجمالي إلى محفظتنا الإلكترونية ثم شارك الإيصال على واتساب.',
      err_required: 'هذا الحقل مطلوب.',
      err_name: 'أدخل اسمك الكامل (حرفان على الأقل).',
      err_phone: 'أدخل رقم موبايل مصري صحيح، مثل 011 3228 4750.',
      err_email: 'أدخل بريداً إلكترونياً صحيحاً.',
      err_password: 'استخدم 8 أحرف على الأقل مع حروف وأرقام.',
      err_confirm: 'كلمتا المرور غير متطابقتين.',
      err_payment: 'اختر إنستاباي أو المحفظة الإلكترونية.',
      err_floor: 'اختر الدور لأغراض التركيب.',
      err_exists: 'يوجد حساب بهذا البريد بالفعل. سجل الدخول.',
      err_credentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      err_secure: 'أمان الحساب غير متاح في هذه البيئة. افتح الموقع عبر HTTPS.',
      no_orders: 'لا توجد طلبات بعد — قطعتك الأولى في انتظارك.',
      order_status: 'أُرسل عبر واتساب',
      cart_short: 'السلة',
      wish_short: 'المحفوظات',
      close: 'إغلاق',
      wa_order_title: 'NEW NALAM ORDER',
      wa_order_title_ar: 'طلب جديد من نالام',
      wa_order_ref: 'رقم الطلب',
      wa_customer: 'العميل',
      wa_phone: 'الهاتف',
      wa_governorate: 'المحافظة',
      wa_floor: 'الدور',
      wa_payment: 'طريقة الدفع',
      wa_items: 'ITEMS',
      wa_items_ar: 'القطع',
      wa_qty: 'الكمية',
      wa_dimensions: 'المقاسات',
      wa_subtotal: 'إجمالي القطع',
      wa_delivery: 'التوصيل والتركيب',
      wa_total: 'الإجمالي',
      wa_delivery_note: 'Flat 5,000 EGP delivery & professional installation across Cairo & Giza (up to 2nd floor), any order size.',
      wa_delivery_note_ar: 'توصيل وتركيب احترافي بسعر ثابت 5,000 جنيه مصري في القاهرة والجيزة (حتى الدور الثاني)، لأي حجم طلب.',
      wa_thanks: 'Thank you — the Nalam team will confirm your production slot on this chat.',
      wa_thanks_ar: 'شكراً — سيؤكد فريق نالام موعد التصنيع على هذه المحادثة.',
      wa_contact_title: 'NEW NALAM CONSULTATION',
      wa_contact_title_ar: 'استشارة جديدة من نالام',
      wa_interest: 'المهتم به',
      wa_message: 'الرسالة',
      wa_contact_thanks: 'Please send this message so our designers can reply.',
      wa_contact_thanks_ar: 'يرجى إرسال هذه الرسالة ليرد مصممونا.',
      auth_title_signin: 'أهلاً بعودتك.',
      auth_subtitle_signin: 'سجل الدخول لتأكيد طلبك وحفظ تفاصيلك في مكان واحد.',
      auth_title_signup: 'أنشئ حساب نالام.',
      auth_subtitle_signup: 'حساب واحد للطلبات وبيانات التوصيل وسجل الضمان.',
      auth_tab_signin: 'تسجيل الدخول',
      auth_tab_signup: 'إنشاء حساب',
      auth_busy: 'لحظة من فضلك…',
      err_terms: 'يرجى الموافقة على الشروط والخدمات لإنشاء حسابك.',
      verify_sent: 'تم إنشاء رمز من 6 أرقام لـ {{email}}. أدخله بالأسفل.',
      err_verify_none: 'لا يوجد تحقق قيد الانتظار. يرجى إنشاء الحساب مجدداً.',
      err_code: 'أدخل الرمز المكوّن من 6 أرقام.',
      err_code_mismatch: 'الرمز غير مطابق. حاول مجدداً.',
      verify_resent: 'تم إنشاء رمز جديد.',
      profile_verified: 'موثّق',
      profile_unverified: 'غير موثّق',
      order_track: 'تتبع',
      profile_saved: 'تم حفظ بياناتك.',
      avatar_saved: 'تم تحديث صورة الملف الشخصي.',
      avatar_failed: 'تعذر تحميل الصورة. جرّب صورة أخرى.',
      avatar_removed: 'تمت إزالة صورة الملف الشخصي.',
      date_locale: 'ar-EG',
      footer_year: '2026',

      /* --- Account Hub Dashboard (account.html) --- */
      hub_guest_eyebrow: 'منطقة الأعضاء',
      hub_guest_title: 'سجّل الدخول للوصول إلى لوحة حسابك',
      hub_guest_desc: 'عرض وتعديل ملفك الشخصي وبيانات التوصيل وتاريخ طلباتك في مكان واحد.',
      hub_guest_cta: 'تسجيل الدخول / إنشاء حساب',
      hub_upload_photo: 'رفع صورة',
      hub_remove_photo: 'إزالة',
      hub_avatar_hint: 'PNG أو JPG أو WebP · حد أقصى 256×256 بكسل',
      hub_stat_cart: 'السلة',
      hub_stat_wish: 'المفضلة',
      hub_stat_orders: 'الطلبات',
      hub_payment_tracking: 'الدفع والتتبع',
      hub_sign_out: 'تسجيل الخروج',
      hub_section_personal_eyebrow: 'القسم أ',
      hub_section_personal: 'البيانات الشخصية',
      hub_full_name: 'الاسم الكامل',
      hub_phone: 'الهاتف / واتساب',
      hub_email: 'البريد الإلكتروني',
      hub_section_address_eyebrow: 'القسم ب',
      hub_section_address: 'عنوان التوصيل في القاهرة والجيزة',
      hub_save_changes: 'حفظ التغييرات',
      hub_save_note: 'تُحدَّث بيانات الدفع السريع فور الحفظ.',
      hub_profile_saved: 'تم تحديث بيانات الحساب',
      hub_profile_saved_ar: 'تم تحديث بيانات الحساب'
    }
  };

  var PLACEHOLDERS = {
    en: {
      contactName: 'Your full name',
      contactPhone: '01X XXXX XXXX',
      contactMessage: 'Room size, preferred finish, timeline…',
      checkoutName: 'Full name',
      checkoutPhone: '01X XXXX XXXX',
      signInEmail: 'you@example.com',
      signInPassword: 'Your password',
      signUpName: 'Your full name',
      signUpPhone: '01X XXXX XXXX',
      signUpEmail: 'you@example.com',
      signUpPassword: 'At least 8 characters',
      signUpConfirm: 'Repeat password'
    },
    ar: {
      contactName: 'اسمك الكامل',
      contactPhone: '01X XXXX XXXX',
      contactMessage: 'مساحة الغرفة، التشطيب المفضل، التوقيت…',
      checkoutName: 'الاسم الكامل',
      checkoutPhone: '01X XXXX XXXX',
      signInEmail: 'you@example.com',
      signInPassword: 'كلمة المرور',
      signUpName: 'اسمك الكامل',
      signUpPhone: '01X XXXX XXXX',
      signUpEmail: 'you@example.com',
      signUpPassword: '8 أحرف على الأقل',
      signUpConfirm: 'أعد كلمة المرور'
    }
  };

  function t(key, vars) {
    var table = MESSAGES[state.lang] || MESSAGES.en;
    var text = table[key] != null ? table[key] : (MESSAGES.en[key] != null ? MESSAGES.en[key] : key);
    return String(text).replace(/\{\{(\w+)\}\}/g, function (_, token) {
      return vars && vars[token] != null ? String(vars[token]) : '';
    });
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function money(amount) {
    var value = Number(amount) || 0;
    return value.toLocaleString('en-US') + ' EGP';
  }

  function formatDate(value) {
    var date = value ? new Date(value) : new Date();
    try {
      return date.toLocaleDateString(t('date_locale'), { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (error) {
      return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  }

  function categoryName(id) {
    var category = CATEGORY_MAP.get(id);
    if (!category) return id;
    return state.lang === 'ar' ? category.ar : category.en;
  }

  function productTitle(product) {
    return state.lang === 'ar' ? product.titleAr : product.titleEn;
  }

  function productMaterial(product) {
    return state.lang === 'ar' ? product.materialAr : product.materialEn;
  }

  function productHardware(product) {
    return state.lang === 'ar' ? product.hardwareAr : product.hardwareEn;
  }

  function productFinish(product) {
    return state.lang === 'ar' ? product.finishAr : product.finishEn;
  }

  function productImageLabel(product, index) {
    var image = product.images[index];
    if (!image) return state.lang === 'ar' ? 'صورة المنتج' : 'Product view';
    return state.lang === 'ar' ? image.labelAr : image.labelEn;
  }

  function itemCountText(count) {
    if (state.lang === 'ar') return count === 1 ? 'قطعة واحدة' : count + ' قطعة';
    return count === 1 ? '1 item' : count + ' items';
  }

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Storage can be unavailable in private browsing; the session still works in memory. */
    }
  }

  function readText(key, fallback) {
    try {
      return window.localStorage.getItem(key) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeText(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Ignore unavailable storage. */
    }
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = new Map();
    raw.forEach(function (entry) {
      if (!entry || !PRODUCT_MAP.has(entry.id)) return;
      var qty = Math.max(1, Math.min(MAX_QTY, parseInt(entry.qty, 10) || 1));
      seen.set(entry.id, Math.min(MAX_QTY, (seen.get(entry.id) || 0) + qty));
    });
    return Array.from(seen, function (pair) { return { id: pair[0], qty: pair[1] }; });
  }

  function normalizeWishlist(raw) {
    if (!Array.isArray(raw)) return [];
    return Array.from(new Set(raw.filter(function (id) { return PRODUCT_MAP.has(id); })));
  }

  function saveCart() {
    writeJSON(STORE_KEYS.cart, state.cart);
  }

  function saveWishlist() {
    writeJSON(STORE_KEYS.wishlist, state.wishlist);
  }

  function saveAccounts() {
    writeJSON(STORE_KEYS.accounts, state.accounts);
  }

  function currentAccount() {
    if (!state.sessionId) return null;
    return state.accounts.find(function (account) { return account.id === state.sessionId; }) || null;
  }

  function cartDetails() {
    return state.cart.map(function (entry) {
      var product = PRODUCT_MAP.get(entry.id);
      return {
        product: product,
        qty: entry.qty,
        lineTotal: product.priceEgp * entry.qty
      };
    }).filter(function (entry) { return !!entry.product; });
  }

  function cartQuantity() {
    return state.cart.reduce(function (total, entry) { return total + entry.qty; }, 0);
  }

  function cartSubtotal() {
    return cartDetails().reduce(function (total, entry) { return total + entry.lineTotal; }, 0);
  }

  function deliveryFee() {
    return state.cart.length ? Number(CFG.baseDeliveryFeeEgp) || 5000 : 0;
  }

  function selectedFloor() {
    return refs.checkoutFloor ? refs.checkoutFloor.value : '';
  }

  function higherFloorSurcharge() {
    if (!state.cart.length) return 0;
    if (selectedFloor() !== 'higher') return 0;
    return Number(CFG.higherFloorSurchargeEgp) || 0;
  }

  function cartTotal() {
    return cartSubtotal() + deliveryFee() + higherFloorSurcharge();
  }

  function saveLanguage() {
    writeText(STORE_KEYS.lang, state.lang);
  }

  /* ------------------------------------------------------------------------
     Branded product artwork and progressive photo loading
     ------------------------------------------------------------------------ */

  var PALETTES = {
    bed: ['#EFE4D2', '#C7AA80', '#3B3126'],
    dressing: ['#E6DAC7', '#B59A75', '#372D23'],
    kitchens: ['#E1E7DD', '#9AAE9D', '#263129'],
    vanity: ['#F2E7D6', '#D2B48B', '#3D3126'],
    nightstand: ['#ECE1CF', '#C0A47C', '#3A2F25'],
    bedrooms: ['#E8DDCE', '#BFA683', '#362D24'],
    'coffee-corner': ['#E4D8C9', '#A98D6D', '#33291F'],
    'shoe-cabinets': ['#E9DECE', '#B99E7B', '#392F25'],
    'wc-units': ['#E7E6DE', '#B3B2A1', '#30322B']
  };

  var FALLBACK_CACHE = new Map();

  function fallbackArt(product, index) {
    var key = product.id + ':' + index;
    if (FALLBACK_CACHE.has(key)) return FALLBACK_CACHE.get(key);
    var palette = PALETTES[product.category] || ['#EFE5D5', '#C4AA86', '#3A3026'];
    var category = CATEGORY_MAP.get(product.category);
    var categoryLabel = category ? category.en.toUpperCase() : 'NALAM';
    var angle = product.images[index] ? product.images[index].labelEn : 'Atelier view';
    var shift = (index % 4) * 34;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900" role="img">' +
      '<defs>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + palette[0] + '"/>' +
      '<stop offset="0.62" stop-color="' + palette[1] + '"/>' +
      '<stop offset="1" stop-color="' + palette[2] + '"/>' +
      '</linearGradient>' +
      '<radialGradient id="glow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="#FFF6E4" stop-opacity="0.82"/>' +
      '<stop offset="1" stop-color="#FFF6E4" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<rect width="1200" height="900" fill="url(#bg)"/>' +
      '<circle cx="' + (920 - shift) + '" cy="' + (190 + shift) + '" r="330" fill="url(#glow)"/>' +
      '<g opacity="0.24" fill="none" stroke="#FFF9EE" stroke-width="3">' +
      '<rect x="180" y="250" width="840" height="470" rx="18"/>' +
      '<path d="M 330 720 V 360 A 130 130 0 0 1 590 360 V 720"/>' +
      '<path d="M 660 720 V 360 A 130 130 0 0 1 920 360 V 720"/>' +
      '<path d="M 180 470 H 1020"/>' +
      '<path d="M 180 590 H 1020"/>' +
      '<circle cx="985" cy="740" r="46"/>' +
      '</g>' +
      '<g fill="#FFFDF7" font-family="Georgia, Times New Roman, serif">' +
      '<text x="88" y="126" font-size="42" letter-spacing="10">NALAM</text>' +
      '<text x="90" y="166" font-family="Arial, Helvetica, sans-serif" font-size="15" letter-spacing="6" opacity="0.7">ATELIER COLLECTION</text>' +
      '<text x="90" y="735" font-size="31" letter-spacing="2">' + esc(categoryLabel) + '</text>' +
      '<text x="90" y="782" font-family="Arial, Helvetica, sans-serif" font-size="17" letter-spacing="3" opacity="0.72">' + esc(product.code) + '</text>' +
      '</g>' +
      '<g>' +
      '<rect x="88" y="812" width="' + (130 + angle.length * 9) + '" height="40" rx="20" fill="#FFF9EE" fill-opacity="0.16" stroke="#FFF9EE" stroke-opacity="0.35"/>' +
      '<text x="108" y="838" fill="#FFFDF7" font-family="Arial, Helvetica, sans-serif" font-size="14" letter-spacing="2">' + esc(angle.toUpperCase()) + '</text>' +
      '</g>' +
      '<text x="1112" y="846" text-anchor="end" fill="#FFFDF7" fill-opacity="0.58" font-family="Arial, Helvetica, sans-serif" font-size="13" letter-spacing="3">MADE TO ORDER</text>' +
      '</svg>';
    var uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    FALLBACK_CACHE.set(key, uri);
    return uri;
  }

  var PHOTO_WAITERS = new Map();
  var photoObserver = null;

  function applyProductPhoto(img, product, index) {
    if (!img || !product) return;
    var image = product.images[index] || product.images[0];
    var fallback = fallbackArt(product, index);
    if (!image || !image.src) {
      img.src = fallback;
      return;
    }
    var real = image.src;
    var status = PHOTO_CACHE.get(real);
    if (status === 'ok') {
      img.src = real;
      return;
    }
    if (status === 'fail') {
      img.src = fallback;
      return;
    }
    img.src = fallback;
    if (status === 'loading') {
      var waiting = PHOTO_WAITERS.get(real) || [];
      waiting.push(img);
      PHOTO_WAITERS.set(real, waiting);
      return;
    }
    PHOTO_CACHE.set(real, 'loading');
    var probe = new Image();
    probe.decoding = 'async';
    probe.onload = function () {
      PHOTO_CACHE.set(real, 'ok');
      var targets = PHOTO_WAITERS.get(real) || [];
      targets.push(img);
      PHOTO_WAITERS.delete(real);
      targets.forEach(function (target) {
        if (target && target.isConnected) target.src = real;
      });
    };
    probe.onerror = function () {
      PHOTO_CACHE.set(real, 'fail');
      PHOTO_WAITERS.delete(real);
    };
    probe.src = real;
  }

  function observeProductPhoto(img, product, index) {
    img.dataset.photoProduct = product.id;
    img.dataset.photoIndex = String(index);
    img.src = fallbackArt(product, index);
    if (!('IntersectionObserver' in window)) {
      applyProductPhoto(img, product, index);
      return;
    }
    if (!photoObserver) {
      photoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          var productRecord = PRODUCT_MAP.get(target.dataset.photoProduct);
          if (productRecord) {
            applyProductPhoto(target, productRecord, parseInt(target.dataset.photoIndex, 10) || 0);
          }
          photoObserver.unobserve(target);
        });
      }, { rootMargin: '320px 0px', threshold: 0.01 });
    }
    photoObserver.observe(img);
  }

  /* ------------------------------------------------------------------------
     Catalogue
     ------------------------------------------------------------------------ */

  function trackPixel(eventName, params) {
    if (!window.NALAM_PIXEL_READY || typeof window.fbq !== 'function') return;
    try {
      window.fbq('track', eventName, params || {});
    } catch (error) {
      /* Analytics must never interrupt a purchase flow. */
    }
  }

  function renderFilters() {
    if (!refs.filterBar) return;
    var total = PRODUCTS.length;
    var html = '<button type="button" class="filter-tab' + (state.activeCategory === 'all' ? ' active' : '') + '" role="tab" aria-selected="' + (state.activeCategory === 'all') + '" data-filter="all">' +
      esc(state.lang === 'ar' ? 'الكل' : 'All') + ' <span class="filter-count">' + total + '</span></button>';
    CATEGORIES.forEach(function (category) {
      if (category.id === 'all') return;
      var count = PRODUCTS.filter(function (product) { return product.category === category.id; }).length;
      if (!count) return;
      var active = state.activeCategory === category.id;
      html += '<button type="button" class="filter-tab' + (active ? ' active' : '') + '" role="tab" aria-selected="' + active + '" data-filter="' + esc(category.id) + '">' +
        esc(state.lang === 'ar' ? category.ar : category.en) + ' <span class="filter-count">' + count + '</span></button>';
    });
    refs.filterBar.innerHTML = html;
  }

  function productCardHTML(product) {
    var saved = state.wishlist.indexOf(product.id) !== -1;
    return '<article class="product-card" data-product-card="' + esc(product.id) + '">' +
      '<div class="product-media" data-open-product="' + esc(product.id) + '" role="button" tabindex="0" aria-label="' + esc(productTitle(product)) + '">' +
      '<img class="product-img" data-photo-product="' + esc(product.id) + '" data-photo-index="0" alt="' + esc(productTitle(product)) + ' — ' + esc(productImageLabel(product, 0)) + '" width="1200" height="900" loading="lazy" decoding="async">' +
      '<div class="product-badges">' +
      '<span class="product-cat-badge">' + esc(categoryName(product.category)) + '</span>' +
      '<span class="product-code-badge">' + esc(product.code) + '</span>' +
      '</div>' +
      '<button type="button" class="product-wish' + (saved ? ' saved' : '') + '" data-wishlist-toggle="' + esc(product.id) + '" aria-pressed="' + saved + '" aria-label="' + esc(state.lang === 'ar' ? 'حفظ في المفضلة' : 'Save to wishlist') + '">' + (saved ? '♥' : '♡') + '</button>' +
      '<span class="product-angles">' + product.images.length + ' ' + esc(state.lang === 'ar' ? 'زوايا' : 'views') + '</span>' +
      '</div>' +
      '<div class="product-body">' +
      '<div class="product-category-line"><span>' + esc(categoryName(product.category)) + '</span><span>' + esc(product.code) + '</span></div>' +
      '<h3 class="product-title" data-open-product="' + esc(product.id) + '">' + esc(productTitle(product)) + '</h3>' +
      '<p class="product-dims">' + esc(product.dimensions) + '</p>' +
      '<p class="product-spec">' + esc(productMaterial(product)) + '</p>' +
      '<div class="product-footer">' +
      '<div><span class="product-price-label">' + esc(state.lang === 'ar' ? 'السعر شامل التركيب' : 'Price incl. installation') + '</span><span class="product-price-val">' + money(product.priceEgp) + '</span></div>' +
      '</div>' +
      '<div class="product-actions">' +
      '<button type="button" class="btn btn-primary" data-add-to-cart="' + esc(product.id) + '">' + esc(state.lang === 'ar' ? 'أضف إلى السلة' : 'Add to cart') + '</button>' +
      '<button type="button" class="btn btn-outline btn-wish" data-wishlist-toggle="' + esc(product.id) + '" aria-label="' + esc(state.lang === 'ar' ? 'حفظ في المفضلة' : 'Save to wishlist') + '" aria-pressed="' + saved + '">' + (saved ? '♥' : '♡') + '</button>' +
      '</div>' +
      '</div>' +
      '</article>';
  }

  function renderCatalogue() {
    if (!refs.catalogueGrid) return;
    var filtered = state.activeCategory === 'all' ? PRODUCTS : PRODUCTS.filter(function (product) {
      return product.category === state.activeCategory;
    });
    refs.catalogueGrid.innerHTML = filtered.map(productCardHTML).join('');
    $$('.product-img', refs.catalogueGrid).forEach(function (img) {
      var product = PRODUCT_MAP.get(img.dataset.photoProduct);
      if (product) observeProductPhoto(img, product, 0);
    });
    $$('[data-catalogue-count]').forEach(function (node) {
      node.textContent = String(filtered.length);
    });
    renderFilters();
  }

  function setFilter(categoryId) {
    if (categoryId !== 'all' && !CATEGORY_MAP.has(categoryId)) return;
    state.activeCategory = categoryId;
    renderCatalogue();
  }

  /* ------------------------------------------------------------------------
     Badges, cart and wishlist
     ------------------------------------------------------------------------ */

  function updateBadges(bumpCart, bumpWishlist) {
    var cartCount = cartQuantity();
    var wishCount = state.wishlist.length;
    $$('[data-cart-badge]').forEach(function (badge) {
      badge.textContent = String(cartCount);
      badge.classList.toggle('has-items', cartCount > 0);
      if (bumpCart) {
        badge.classList.remove('bump');
        void badge.offsetWidth;
        badge.classList.add('bump');
      }
    });
    $$('[data-wish-badge]').forEach(function (badge) {
      badge.textContent = String(wishCount);
      badge.classList.toggle('has-items', wishCount > 0);
      if (bumpWishlist) {
        badge.classList.remove('bump');
        void badge.offsetWidth;
        badge.classList.add('bump');
      }
    });
  }

  function syncWishButtons() {
    $$('[data-wishlist-toggle]').forEach(function (button) {
      var id = button.dataset.wishlistToggle;
      var saved = state.wishlist.indexOf(id) !== -1;
      button.classList.toggle('saved', saved);
      button.setAttribute('aria-pressed', saved ? 'true' : 'false');
      button.textContent = saved ? '♥' : '♡';
    });
    if (state.currentProductId) {
      var product = PRODUCT_MAP.get(state.currentProductId);
      var wishButton = refs.modalWishlist;
      if (product && wishButton) {
        var inWishlist = state.wishlist.indexOf(product.id) !== -1;
        wishButton.classList.toggle('saved', inWishlist);
        wishButton.setAttribute('aria-pressed', inWishlist ? 'true' : 'false');
        wishButton.textContent = inWishlist ? '♥' : '♡';
      }
    }
  }

function updateAccountLabel() {
    var account = currentAccount();
    var defaultSvg = '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
    var guestGate = document.getElementById('accountHubGuest');
    var signedInHub = document.getElementById('accountHubMember');
    if (guestGate) guestGate.hidden = Boolean(account);
    if (signedInHub) signedInHub.hidden = !Boolean(account);

    $$('[data-open-auth]').forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        if (currentAccount()) {
          // Signed in: toggle header dropdown if inside header
          if (btn.closest('[data-account-wrap]')) {
            toggleAccountDropdown();
          }
          return;
        }
        // Signed out: always open Sign In / Create Account modal
        if (!refs.authModalBackdrop) return;
        closeAccountDropdown();
        closeCart(false);
        closeWishlist(false);
        closeProduct(false);
        closeMobile(false);
        rememberFocus();
        showAuthForms();
        refs.authModalBackdrop.classList.add('open');
        lockBody();
      });
    });

    $$('[data-open-auth]').forEach(function (btn) {
      var labelNode = btn.querySelector('[data-account-label]');
      var avatarNode = btn.querySelector('[data-account-avatar]');
      if (!labelNode) return;

      if (account) {
        var parts = account.name.trim().split(/\s+/);
        var firstName = parts[0];
        var initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();

        btn.classList.add('is-logged-in');
        labelNode.textContent = firstName;
        if (avatarNode) {
          avatarNode.innerHTML = account.avatarUrl
            ? '<img src="' + account.avatarUrl + '" alt="' + firstName + '">'
            : initials;
        }
      } else {
        btn.classList.remove('is-logged-in');
        labelNode.textContent = t('signin_label');
        if (avatarNode) avatarNode.innerHTML = defaultSvg;
      }
    });
  }

const authBtn = document.querySelector('[data-open-auth]');
const accountDropdown = document.getElementById('accountDropdown');

function closeAccountDropdown() {
  if (!accountDropdown || !authBtn) return;
  accountDropdown.hidden = true;
  authBtn.setAttribute('aria-expanded', 'false');
}

if (authBtn && accountDropdown) {
  // Use capture phase (true) so this runs BEFORE any older [data-open-auth] modal listener
  authBtn.addEventListener('click', (e) => {
    const isSignedIn = authBtn.classList.contains('is-logged-in');

    if (isSignedIn) {
      e.preventDefault();
      e.stopImmediatePropagation(); // Stops the old Sign-In popup from opening
      const willOpen = accountDropdown.hidden;
      accountDropdown.hidden = !willOpen;
      authBtn.setAttribute('aria-expanded', String(willOpen));
    } else {
      closeAccountDropdown();
      // Not signed in: let your existing Sign-In modal listener open normally
    }
  }, true);
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-account-wrap]')) {
    closeAccountDropdown();
  }
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-account-wrap]')) {
    closeAccountDropdown();
  }
});

document.querySelectorAll('[data-account-nav]').forEach((item) => {
  item.addEventListener('click', () => {
    const view = item.dataset.accountNav; // 'hub' or 'orders'
    closeAccountDropdown();

    if (view === 'hub') {
      openAccountHub('profile'); // opens Account Hub (full name, email, phone, delivery address)
    } else if (view === 'orders') {
      openAccountHub('orders');  // opens My Orders & Payments (links to payment + admin-controlled chat page)
    }
  });
});

document.querySelector('[data-account-logout]')?.addEventListener('click', () => {
  closeAccountDropdown();
  logoutUser(); // clears session and calls syncAccountHeaderUI(null)
});

  function addToCart(productId, qty, options) {
    var product = PRODUCT_MAP.get(productId);
    if (!product) return;
    var amount = Math.max(1, parseInt(qty, 10) || 1);
    var existing = state.cart.find(function (entry) { return entry.id === productId; });
    if (existing) {
      if (existing.qty >= MAX_QTY) {
        showToast(t('max_qty', { n: MAX_QTY }));
        return;
      }
      existing.qty = Math.min(MAX_QTY, existing.qty + amount);
    } else {
      state.cart.push({ id: productId, qty: Math.min(MAX_QTY, amount) });
    }
    saveCart();
    renderCart();
    updateBadges(true, false);
    trackPixel('AddToCart', {
      content_ids: [product.id],
      content_name: product.titleEn,
      content_type: 'product',
      value: product.priceEgp * amount,
      currency: 'EGP',
      num_items: amount
    });
    showToast(t('added', { name: productTitle(product) }));
    if (!options || options.open !== false) openCart();
  }

  function setCartQty(productId, qty) {
    var entry = state.cart.find(function (item) { return item.id === productId; });
    if (!entry) return;
    var amount = parseInt(qty, 10) || 0;
    if (amount <= 0) {
      removeCartItem(productId);
      return;
    }
    entry.qty = Math.min(MAX_QTY, Math.max(1, amount));
    saveCart();
    renderCart();
    updateBadges(false, false);
  }

  function removeCartItem(productId, silent) {
    var product = PRODUCT_MAP.get(productId);
    state.cart = state.cart.filter(function (entry) { return entry.id !== productId; });
    saveCart();
    renderCart();
    updateBadges(false, false);
    if (!silent) showToast(product ? t('removed') : t('removed'));
  }

  function toggleWishlist(productId, sourceButton) {
    var product = PRODUCT_MAP.get(productId);
    if (!product) return;
    var index = state.wishlist.indexOf(productId);
    var added = index === -1;
    if (added) state.wishlist.push(productId);
    else state.wishlist.splice(index, 1);
    saveWishlist();
    updateBadges(false, true);
    syncWishButtons();
    if (refs.wishlistDrawer && refs.wishlistDrawer.classList.contains('open')) renderWishlist();
    if (state.sessionId) renderProfile();
    if (sourceButton) {
      sourceButton.classList.remove('pop');
      void sourceButton.offsetWidth;
      sourceButton.classList.add('pop');
    }
    showToast(added ? t('wish_added', { name: productTitle(product) }) : t('wish_removed', { name: productTitle(product) }));
  }

  function cartItemHTML(entry) {
    var product = entry.product;
    return '<article class="drawer-item" data-cart-item="' + esc(product.id) + '">' +
      '<div class="drawer-item-img"><img alt="' + esc(productTitle(product)) + '" width="160" height="160" loading="lazy" decoding="async" data-cart-photo="' + esc(product.id) + '"></div>' +
      '<div class="drawer-item-main">' +
      '<div class="drawer-item-title">' + esc(productTitle(product)) + '</div>' +
      '<div class="drawer-item-meta">' + esc(product.code) + ' · ' + esc(product.dimensions) + '</div>' +
      '<div class="drawer-item-price">' + money(entry.lineTotal) + '</div>' +
      '<div class="drawer-item-controls">' +
      '<div class="qty-control">' +
      '<button type="button" class="qty-btn" data-cart-dec="' + esc(product.id) + '" aria-label="' + esc(state.lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity') + '">−</button>' +
      '<span class="qty-value">' + entry.qty + '</span>' +
      '<button type="button" class="qty-btn" data-cart-inc="' + esc(product.id) + '" aria-label="' + esc(state.lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity') + '">+</button>' +
      '</div>' +
      '<button type="button" class="remove-link" data-cart-remove="' + esc(product.id) + '">' + esc(state.lang === 'ar' ? 'إزالة' : 'Remove') + '</button>' +
      '</div>' +
      '</div>' +
      '</article>';
  }

  function syncCheckoutAccountNote() {
    if (!refs.checkoutAccountNote) return;
    var account = currentAccount();
    refs.checkoutAccountNote.classList.toggle('is-guest', !account);
    refs.checkoutAccountNote.textContent = account
      ? t('signed_in_as', { name: account.name })
      : t('guest_note');
  }

  function renderCart() {
    var details = cartDetails();
    var empty = details.length === 0;
    var subtotal = cartSubtotal();
    var delivery = deliveryFee();
    var total = cartTotal();

    if (refs.cartHeadMeta) refs.cartHeadMeta.textContent = t('cart_meta', { count: itemCountText(cartQuantity()) });
    if (refs.cartItemsCount) refs.cartItemsCount.textContent = itemCountText(cartQuantity());
    if (refs.cartItems) {
      refs.cartItems.innerHTML = details.map(cartItemHTML).join('');
      $$('[data-cart-photo]', refs.cartItems).forEach(function (img) {
        var product = PRODUCT_MAP.get(img.dataset.cartPhoto);
        if (product) applyProductPhoto(img, product, 0);
      });
    }
    if (refs.cartItemsSection) refs.cartItemsSection.hidden = empty;
    if (refs.cartEmptyState) refs.cartEmptyState.hidden = !empty;
    if (refs.checkoutForm) refs.checkoutForm.hidden = empty;
    if (refs.cartFooter) refs.cartFooter.classList.toggle('is-empty', empty);
    if (refs.flatRateBadge) refs.flatRateBadge.classList.toggle('show', !empty);
    if (refs.confirmOrderBtn) refs.confirmOrderBtn.hidden = empty;
    if (refs.summaryItems) refs.summaryItems.textContent = money(subtotal);
    if (refs.summaryDelivery) refs.summaryDelivery.textContent = money(delivery);
    var surcharge = higherFloorSurcharge();
    if (refs.summarySurchargeRow) {
      refs.summarySurchargeRow.hidden = surcharge === 0;
      if (refs.summarySurcharge) refs.summarySurcharge.textContent = money(surcharge);
    }
    if (refs.summaryTotal) refs.summaryTotal.textContent = money(total);
    if (refs.checkoutSuccess) {
      refs.checkoutSuccess.classList.remove('show');
      refs.checkoutSuccess.textContent = '';
    }
    syncCheckoutAccountNote();
    syncPaymentDetails();
    updateBadges(false, false);
  }

  function wishlistItemHTML(product) {
    return '<article class="drawer-item">' +
      '<div class="drawer-item-img"><img alt="' + esc(productTitle(product)) + '" width="160" height="160" loading="lazy" decoding="async" data-wish-photo="' + esc(product.id) + '"></div>' +
      '<div class="drawer-item-main">' +
      '<div class="drawer-item-title">' + esc(productTitle(product)) + '</div>' +
      '<div class="drawer-item-meta">' + esc(categoryName(product.category)) + ' · ' + esc(product.dimensions) + '</div>' +
      '<div class="drawer-item-price">' + money(product.priceEgp) + '</div>' +
      '<div class="drawer-item-controls">' +
      '<button type="button" class="btn btn-primary btn-sm" data-wishlist-add="' + esc(product.id) + '">' + esc(state.lang === 'ar' ? 'أضف إلى السلة' : 'Add to cart') + '</button>' +
      '<button type="button" class="remove-link" data-wishlist-remove="' + esc(product.id) + '">' + esc(state.lang === 'ar' ? 'إزالة' : 'Remove') + '</button>' +
      '</div>' +
      '</div>' +
      '</article>';
  }

  function renderWishlist() {
    if (!refs.wishlistItems) return;
    var products = state.wishlist.map(function (id) { return PRODUCT_MAP.get(id); }).filter(Boolean);
    if (refs.wishlistHeadMeta) refs.wishlistHeadMeta.textContent = t('wish_meta', { count: itemCountText(products.length) });
    refs.wishlistItems.innerHTML = products.map(wishlistItemHTML).join('');
    $$('[data-wish-photo]', refs.wishlistItems).forEach(function (img) {
      var product = PRODUCT_MAP.get(img.dataset.wishPhoto);
      if (product) observeProductPhoto(img, product, 0);
    });
    if (refs.wishlistEmptyState) refs.wishlistEmptyState.hidden = products.length > 0;
    syncWishButtons();
  }

  function paymentValue() {
    var selected = document.querySelector('input[name="paymentMethod"]:checked');
    return selected ? selected.value : '';
  }

  function syncPaymentDetails() {
    if (!refs.paymentDetailValue) return;
    var method = paymentValue();
    var handle = CFG.instapayHandle || 'nalam@instapay';
    var wallet = CFG.walletNumber || CFG.phoneDisplay || '+20 11 32284750';
    if (method === 'Mobile Wallet') {
      refs.paymentDetailValue.textContent = wallet;
      if (refs.paymentDetailNote) refs.paymentDetailNote.textContent = t('wallet_note');
    } else {
      refs.paymentDetailValue.textContent = handle;
      if (refs.paymentDetailNote) {
        refs.paymentDetailNote.textContent = state.lang === 'ar'
          ? 'أرسل الإجمالي ثم شارك الإيصال على واتساب. نؤكد موعد التصنيع في نفس اليوم.'
          : 'Send the total, then share the receipt on WhatsApp. We confirm your production slot the same day.';
      }
    }
  }

  function prefillCheckout() {
    var account = currentAccount();
    if (!account) return;
    if (refs.checkoutName && !refs.checkoutName.value) refs.checkoutName.value = account.name || '';
    if (refs.checkoutPhone && !refs.checkoutPhone.value) refs.checkoutPhone.value = account.phone || '';
    if (refs.checkoutGov && !refs.checkoutGov.value && account.governorate) {
      refs.checkoutGov.value = account.governorate;
    }
    if (refs.checkoutFloor && !refs.checkoutFloor.value && account.lastFloor != null) {
      refs.checkoutFloor.value = String(account.lastFloor);
    }
  }

  function showCheckoutSuccess(message) {
    if (!refs.checkoutSuccess) return;
    refs.checkoutSuccess.textContent = message;
    refs.checkoutSuccess.classList.add('show');
  }

  /* ------------------------------------------------------------------------
     Password hashing and account helpers
     ------------------------------------------------------------------------ */

  var SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function rotateRight(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

  function sha256Fallback(message) {
    var bytes = new TextEncoder().encode(message);
    var bitLength = bytes.length * 8;
    var total = (((bytes.length + 9 + 63) >> 6) << 6);
    var padded = new Uint8Array(total);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    var view = new DataView(padded.buffer);
    view.setUint32(total - 4, bitLength >>> 0, false);
    view.setUint32(total - 8, Math.floor(bitLength / 0x100000000), false);
    var hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Uint32Array(64);
    for (var offset = 0; offset < total; offset += 64) {
      var i;
      for (i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4, false);
      for (i = 16; i < 64; i += 1) {
        var s0 = rotateRight(w[i - 15], 7) ^ rotateRight(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        var s1 = rotateRight(w[i - 2], 17) ^ rotateRight(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      var a = hash[0], b = hash[1], c = hash[2], d = hash[3];
      var e = hash[4], f = hash[5], g = hash[6], h = hash[7];
      for (i = 0; i < 64; i += 1) {
        var S1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
        var S0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }
      hash[0] = (hash[0] + a) >>> 0;
      hash[1] = (hash[1] + b) >>> 0;
      hash[2] = (hash[2] + c) >>> 0;
      hash[3] = (hash[3] + d) >>> 0;
      hash[4] = (hash[4] + e) >>> 0;
      hash[5] = (hash[5] + f) >>> 0;
      hash[6] = (hash[6] + g) >>> 0;
      hash[7] = (hash[7] + h) >>> 0;
    }
    return hash.map(function (word) { return word.toString(16).padStart(8, '0'); }).join('');
  }

  function sha256(text) {
    if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function') {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buffer) {
        return Array.prototype.map.call(new Uint8Array(buffer), function (byte) {
          return byte.toString(16).padStart(2, '0');
        }).join('');
      }).catch(function () {
        return sha256Fallback(text);
      });
    }
    return Promise.resolve(sha256Fallback(text));
  }

  function randomToken(length) {
    var alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
    var output = '';
    var values = null;
    if (window.crypto && window.crypto.getRandomValues) {
      values = new Uint8Array(length);
      window.crypto.getRandomValues(values);
    }
    for (var index = 0; index < length; index += 1) {
      var pick = values ? values[index] % alphabet.length : Math.floor(Math.random() * alphabet.length);
      output += alphabet.charAt(pick);
    }
    return output;
  }

  function createPasswordRecord(password) {
    var salt = randomToken(24);
    return sha256(salt + '::' + password).then(function (hash) {
      return { salt: salt, hash: hash };
    });
  }

  function verifyPassword(account, password) {
    return sha256((account.passwordSalt || '') + '::' + password).then(function (hash) {
      return hash === account.passwordHash;
    });
  }

  /* ------------------------------------------------------------------------
     Validation
     ------------------------------------------------------------------------ */

  function normalizePhone(value) {
    var digits = String(value || '').replace(/[^\d+]/g, '');
    if (digits.indexOf('+20') === 0) digits = '0' + digits.slice(3);
    else if (digits.indexOf('20') === 0 && digits.length === 12) digits = '0' + digits.slice(2);
    else if (digits.indexOf('0020') === 0) digits = '0' + digits.slice(4);
    return digits;
  }

  function isEgyptianPhone(value) {
    return /^01[0125]\d{8}$/.test(normalizePhone(value));
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
  }

  function isName(value) {
    return String(value || '').trim().length >= 2;
  }

  function isStrongPassword(value) {
    var text = String(value || '');
    return text.length >= 8 && /[A-Za-z]/.test(text) && /\d/.test(text);
  }

  function setFieldError(fieldId, message) {
    var errorNode = document.querySelector('[data-error-for="' + fieldId + '"]');
    if (errorNode) {
      errorNode.textContent = message;
      errorNode.classList.add('show');
    }
    var field = document.getElementById(fieldId);
    if (field) field.classList.add('invalid');
    if (fieldId === 'paymentMethod') {
      $$('.payment-card').forEach(function (card) { card.classList.add('invalid'); });
    }
  }

  function clearFieldError(fieldId) {
    var errorNode = document.querySelector('[data-error-for="' + fieldId + '"]');
    if (errorNode) {
      errorNode.textContent = '';
      errorNode.classList.remove('show');
    }
    var field = document.getElementById(fieldId);
    if (field) field.classList.remove('invalid');
    if (fieldId === 'paymentMethod') {
      $$('.payment-card').forEach(function (card) { card.classList.remove('invalid'); });
    }
  }

  function clearFormErrors(form) {
    if (!form) return;
    $$('.invalid', form).forEach(function (node) { node.classList.remove('invalid'); });
    $$('.field-error', form).forEach(function (node) {
      node.textContent = '';
      node.classList.remove('show');
    });
  }

  function focusField(fieldId) {
    var field = document.getElementById(fieldId);
    if (field && typeof field.focus === 'function') {
      field.focus({ preventScroll: true });
      field.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
    }
  }

  function validateAccountDetails(prefix) {
    var map = {
      name: prefix + 'Name',
      phone: prefix + 'Phone',
      email: prefix + 'Email',
      password: prefix + 'Password'
    };
    var valid = true;
    var nameField = document.getElementById(map.name);
    var phoneField = document.getElementById(map.phone);
    var emailField = document.getElementById(map.email);
    var passwordField = document.getElementById(map.password);
    if (nameField && !isName(nameField.value)) {
      setFieldError(map.name, t('err_name'));
      valid = false;
    }
    if (phoneField && !isEgyptianPhone(phoneField.value)) {
      setFieldError(map.phone, t('err_phone'));
      valid = false;
    }
    if (emailField && !isEmail(emailField.value)) {
      setFieldError(map.email, t('err_email'));
      valid = false;
    }
    if (passwordField && !isStrongPassword(passwordField.value)) {
      setFieldError(map.password, t('err_password'));
      valid = false;
    }
    return valid;
  }

  function validateCheckout() {
    var valid = true;
    var name = refs.checkoutName ? refs.checkoutName.value.trim() : '';
    var phone = refs.checkoutPhone ? refs.checkoutPhone.value : '';
    var gov = refs.checkoutGov ? refs.checkoutGov.value : '';
    var floor = refs.checkoutFloor ? refs.checkoutFloor.value : '';
    var payment = paymentValue();
    if (!isName(name)) {
      setFieldError('checkoutName', t('err_name'));
      valid = false;
    }
    if (!isEgyptianPhone(phone)) {
      setFieldError('checkoutPhone', t('err_phone'));
      valid = false;
    }
    if (!gov) {
      setFieldError('checkoutGov', t('err_required'));
      valid = false;
    }
    if (floor === '') {
      setFieldError('checkoutFloor', t('err_floor'));
      valid = false;
    }
    if (!payment) {
      setFieldError('paymentMethod', t('err_payment'));
      valid = false;
    }
    if (!valid) {
      var firstInvalid = refs.checkoutForm ? $('.invalid', refs.checkoutForm) : null;
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
        if (typeof firstInvalid.focus === 'function') firstInvalid.focus({ preventScroll: true });
      }
    }
    return valid;
  }

  /* ------------------------------------------------------------------------
     Account interface
     ------------------------------------------------------------------------ */

  function showAuthBanner(message, isError) {
    if (!refs.authBanner) return;
    refs.authBanner.textContent = message || '';
    refs.authBanner.classList.toggle('show', !!message);
    refs.authBanner.classList.toggle('error', !!isError);
  }

  function showVerifyBanner(message, isError) {
    if (!refs.verifyBanner) return;
    refs.verifyBanner.textContent = message || '';
    refs.verifyBanner.classList.toggle('show', !!message);
    refs.verifyBanner.classList.toggle('error', !!isError);
  }

  function showEditBanner(message, isError) {
    if (!refs.editBanner) return;
    refs.editBanner.textContent = message || '';
    refs.editBanner.classList.toggle('show', !!message);
    refs.editBanner.classList.toggle('error', !!isError);
    if (message) {
      window.setTimeout(function () {
        if (refs.editBanner) { refs.editBanner.classList.remove('show'); refs.editBanner.textContent = ''; }
      }, 2600);
    }
  }

  /* Toggle between the sign-in/sign-up forms and the verification step. */
  function setVerifyMode(on) {
    if (!refs.authForms) return;
    var tabs = refs.authForms.querySelector('.auth-tabs');
    var heading = refs.authForms.querySelector('.auth-heading');
    if (refs.signInForm) refs.signInForm.hidden = on;
    if (refs.signUpForm) refs.signUpForm.hidden = on;
    if (tabs) tabs.hidden = on;
    if (heading) heading.hidden = on;
    if (refs.verifyPanel) refs.verifyPanel.hidden = !on;
  }

  function generateVerifyCode(account) {
    var code = String(Math.floor(100000 + Math.random() * 900000));
    state.verifyCode = code;
    if (refs.verifyDemoCode) refs.verifyDemoCode.textContent = code;
    showVerifyBanner(t('verify_sent', { email: account ? account.email : '' }), false);
  }

  function showVerifyStep(account) {
    state.pendingVerify = account;
    if (refs.authForms) refs.authForms.hidden = false;
    if (refs.profilePanel) refs.profilePanel.hidden = true;
    setVerifyMode(true);
    generateVerifyCode(account);
    if (refs.verifyCode) {
      refs.verifyCode.value = '';
      window.setTimeout(function () { if (refs.verifyCode) refs.verifyCode.focus({ preventScroll: true }); }, 90);
    }
  }

  function handleVerify(event) {
    event.preventDefault();
    if (!refs.verifyForm) return;
    clearFormErrors(refs.verifyForm);
    var account = state.pendingVerify;
    if (!account) { showVerifyBanner(t('err_verify_none'), true); return; }
    var entered = (refs.verifyCode ? refs.verifyCode.value : '').trim();
    if (!/^\d{6}$/.test(entered)) { setFieldError('verifyCode', t('err_code')); return; }
    if (entered !== state.verifyCode) { setFieldError('verifyCode', t('err_code_mismatch')); return; }
    account.verified = true;
    saveAccounts();
    state.pendingVerify = null;
    setVerifyMode(false);
    finishAuth(account, true);
  }

  function resendCode() {
    var account = state.pendingVerify;
    generateVerifyCode(account);
    showToast(t('verify_resent'));
  }

  function openTerms() {
    if (!refs.termsModal) return;
    rememberFocus();
    refs.termsModal.classList.add('open');
    lockBody();
  }

  function closeTerms() {
    if (!refs.termsModal) return;
    refs.termsModal.classList.remove('open');
    unlockBody();
    restoreFocus();
  }

  function switchHubTab(tab) {
    state.hubTab = tab === 'orders' ? 'orders' : 'profile';
    var orders = state.hubTab === 'orders';
    if (refs.hubProfileTab) {
      refs.hubProfileTab.classList.toggle('active', !orders);
      refs.hubProfileTab.setAttribute('aria-selected', orders ? 'false' : 'true');
    }
    if (refs.hubOrdersTab) {
      refs.hubOrdersTab.classList.toggle('active', orders);
      refs.hubOrdersTab.setAttribute('aria-selected', orders ? 'true' : 'false');
    }
    if (refs.hubProfilePane) refs.hubProfilePane.hidden = orders;
    if (refs.hubOrdersPane) refs.hubOrdersPane.hidden = !orders;
  }

  function fillEditForm(account) {
    if (!refs.editFirstName) return;
    var parts = (account.name || '').split(/\s+/);
    refs.editFirstName.value = account.firstName || parts[0] || '';
    refs.editLastName.value = account.lastName || parts.slice(1).join(' ');
    if (refs.editPhone) refs.editPhone.value = account.phone || '';
    if (refs.editGov) refs.editGov.value = account.governorate || '';
    if (refs.editAddress) refs.editAddress.value = account.address || '';
  }

  function handleEditProfile(event) {
    event.preventDefault();
    var account = currentAccount();
    if (!account) return;
    clearFormErrors(refs.editProfileForm);
    var firstName = (refs.editFirstName ? refs.editFirstName.value : '').trim();
    var lastName = (refs.editLastName ? refs.editLastName.value : '').trim();
    var phone = refs.editPhone ? refs.editPhone.value : '';
    var valid = true;
    if (!isName(firstName)) { setFieldError('editFirstName', t('err_name')); valid = false; }
    if (phone && !isEgyptianPhone(phone)) { setFieldError('editPhone', t('err_phone')); valid = false; }
    if (!valid) return;
    account.firstName = firstName;
    account.lastName = lastName;
    account.name = (firstName + ' ' + lastName).trim();
    if (phone) account.phone = normalizePhone(phone);
    if (refs.editGov) account.governorate = refs.editGov.value;
    if (refs.editAddress) account.address = refs.editAddress.value.trim();
    saveAccounts();
    prefillCheckout();
    updateAccountLabel();
    renderProfile();
    showEditBanner(t('profile_saved'), false);
  }

  function compressImage(file, maxDim, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('read')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('decode')); };
        img.onload = function () {
          try {
            var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            var w = Math.max(1, Math.round(img.width * scale));
            var h = Math.max(1, Math.round(img.height * scale));
            var canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (error) { reject(error); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function handleAvatarUpload(event) {
    var input = refs.avatarUpload;
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    compressImage(file, 128, 0.72).then(function (dataUrl) {
      var account = currentAccount();
      if (!account) return;
      account.avatar = dataUrl;
      saveAccounts();
      renderProfile();
      showToast(t('avatar_saved'));
    }).catch(function () {
      showToast(t('avatar_failed'));
    });
    input.value = '';
  }

  function handleAvatarRemove() {
    var account = currentAccount();
    if (!account) return;
    account.avatar = '';
    saveAccounts();
    renderProfile();
    showToast(t('avatar_removed'));
  }

  function updateAuthHeading() {
    if (!refs.authTitle || !refs.authSubtitle) return;
    var signup = state.authMode === 'signup';
    refs.authTitle.textContent = signup ? t('auth_title_signup') : t('auth_title_signin');
    refs.authSubtitle.textContent = signup ? t('auth_subtitle_signup') : t('auth_subtitle_signin');
  }

  function switchAuthTab(mode, focus) {
    state.authMode = mode === 'signup' ? 'signup' : 'signin';
    var signup = state.authMode === 'signup';
    if (refs.signInTab) {
      refs.signInTab.classList.toggle('active', !signup);
      refs.signInTab.setAttribute('aria-selected', signup ? 'false' : 'true');
    }
    if (refs.signUpTab) {
      refs.signUpTab.classList.toggle('active', signup);
      refs.signUpTab.setAttribute('aria-selected', signup ? 'true' : 'false');
    }
    if (refs.signInForm) refs.signInForm.hidden = signup;
    if (refs.signUpForm) refs.signUpForm.hidden = !signup;
    clearFormErrors(signup ? refs.signUpForm : refs.signInForm);
    showAuthBanner('');
    updateAuthHeading();
    if (focus) {
      var target = signup ? refs.signUpName : refs.signInEmail;
      if (target) window.setTimeout(function () { target.focus({ preventScroll: true }); }, 80);
    }
  }

  function renderProfile() {
    var account = currentAccount();
    if (!account) return;
    if (refs.profileName) refs.profileName.textContent = account.name;
    if (refs.profileEmail) refs.profileEmail.textContent = account.email;
    if (refs.profileAvatar) {
      if (account.avatar) {
        refs.profileAvatar.innerHTML = '<img src="' + esc(account.avatar) + '" alt="" width="52" height="52">';
      } else {
        refs.profileAvatar.textContent = (account.name || 'N').trim().charAt(0).toUpperCase();
      }
    }
    if (refs.profileVerifiedBadge) {
      refs.profileVerifiedBadge.classList.toggle('unverified', !account.verified);
      refs.profileVerifiedBadge.textContent = account.verified ? t('profile_verified') : t('profile_unverified');
    }
    var orders = Array.isArray(account.orders) ? account.orders : [];
    if (refs.profileOrdersCount) refs.profileOrdersCount.textContent = String(orders.length);
    if (refs.profileWishCount) refs.profileWishCount.textContent = String(state.wishlist.length);
    if (refs.profileCartCount) refs.profileCartCount.textContent = String(cartQuantity());
    if (refs.profileOrdersList) {
      if (!orders.length) {
        refs.profileOrdersList.innerHTML = '<div class="profile-empty">' + esc(t('no_orders')) + '</div>';
      } else {
        refs.profileOrdersList.innerHTML = orders.slice(0, 6).map(function (order) {
          var status = order.status || t('order_status');
          return '<div class="order-mini">' +
            '<div class="order-main">' +
              '<strong>#' + esc(order.id) + '</strong>' +
              '<span>' + esc(formatDate(order.createdAt)) + '</span>' +
              '<span class="order-status-badge">' + esc(status) + '</span>' +
            '</div>' +
            '<div class="order-side">' +
              '<span>' + money(order.total) + '</span>' +
              '<button type="button" class="order-track" data-order-track="' + esc(order.id) + '">' + esc(t('order_track')) + '</button>' +
            '</div>' +
            '</div>';
        }).join('');
      }
    }
    fillEditForm(account);
  }

  function showProfilePanel() {
    if (refs.authForms) refs.authForms.hidden = true;
    if (refs.profilePanel) refs.profilePanel.hidden = false;
    switchHubTab(state.hubTab);
    renderProfile();
  }

  function showAuthForms() {
    if (refs.authForms) refs.authForms.hidden = false;
    if (refs.profilePanel) refs.profilePanel.hidden = true;
    setVerifyMode(false);
    updateAuthHeading();
  }

  function finishAuth(account, isNew) {
    state.sessionId = account.id;
    writeText(STORE_KEYS.session, account.id);
    updateAccountLabel();
    renderProfile();
    prefillCheckout();
    if (isNew) {
      postWebhook({
        type: 'signup',
        name: account.name,
        email: account.email,
        phone: account.phone,
        governorate: account.governorate,
        createdAt: account.createdAt,
        pageUrl: window.location.href
      });
      trackPixel('Lead', { content_name: 'Account Signup', currency: 'EGP', value: 0 });
      showToast(t('account_created', { name: account.name.split(' ')[0] }));
    } else {
      showToast(t('welcome', { name: account.name.split(' ')[0] }));
    }
    if (state.pendingCheckout) {
      state.pendingCheckout = false;
      closeAuth(false);
      window.setTimeout(function () {
        openCart();
        showCheckoutSuccess(t('resume_success'));
      }, 180);
    } else {
      closeAuth();
      if (typeof syncHeaderAccount === 'function') syncHeaderAccount();
    }
  }

  function handleSignIn(event) {
    event.preventDefault();
    if (!refs.signInForm) return;
    clearFormErrors(refs.signInForm);
    showAuthBanner('');
    var email = refs.signInEmail ? refs.signInEmail.value.trim().toLowerCase() : '';
    var password = refs.signInPassword ? refs.signInPassword.value : '';
    var valid = true;
    if (!isEmail(email)) {
      setFieldError('signInEmail', t('err_email'));
      valid = false;
    }
    if (!password) {
      setFieldError('signInPassword', t('err_required'));
      valid = false;
    }
    if (!valid) return;
    var account = state.accounts.find(function (record) { return record.email.toLowerCase() === email; });
    if (!account) {
      showAuthBanner(t('err_credentials'), true);
      return;
    }
    var submit = $('button[type="submit"]', refs.signInForm);
    if (submit) {
      submit.disabled = true;
      submit.dataset.originalText = submit.textContent;
      submit.textContent = t('auth_busy');
    }
    verifyPassword(account, password).then(function (match) {
      if (submit) {
        submit.disabled = false;
        if (submit.dataset.originalText) submit.textContent = submit.dataset.originalText;
      }
      if (!match) {
        showAuthBanner(t('err_credentials'), true);
        return;
      }
      refs.signInForm.reset();
      finishAuth(account, false);
    }).catch(function () {
      if (submit) {
        submit.disabled = false;
        if (submit.dataset.originalText) submit.textContent = submit.dataset.originalText;
      }
      showAuthBanner(t('err_secure'), true);
    });
  }

  function handleSignUp(event) {
    event.preventDefault();
    if (!refs.signUpForm) return;
    clearFormErrors(refs.signUpForm);
    showAuthBanner('');
    var valid = validateAccountDetails('signUp');
    var gov = refs.signUpGov ? refs.signUpGov.value : '';
    var password = refs.signUpPassword ? refs.signUpPassword.value : '';
    var confirm = refs.signUpConfirm ? refs.signUpConfirm.value : '';
    if (!gov) {
      setFieldError('signUpGov', t('err_required'));
      valid = false;
    }
    if (password !== confirm) {
      setFieldError('signUpConfirm', t('err_confirm'));
      valid = false;
    }
    var email = refs.signUpEmail ? refs.signUpEmail.value.trim() : '';
    var exists = state.accounts.some(function (record) { return record.email.toLowerCase() === email.toLowerCase(); });
    if (exists) {
      setFieldError('signUpEmail', t('err_exists'));
      valid = false;
    }
    if (refs.signUpTerms && !refs.signUpTerms.checked) {
      setFieldError('signUpTerms', t('err_terms'));
      var termsField = refs.signUpTerms.closest('.terms-field');
      if (termsField) termsField.classList.add('invalid');
      valid = false;
    }
    if (!valid) return;
    var submit = $('button[type="submit"]', refs.signUpForm);
    if (submit) {
      submit.disabled = true;
      submit.dataset.originalText = submit.textContent;
      submit.textContent = t('auth_busy');
    }
    createPasswordRecord(password).then(function (record) {
      var fullName = refs.signUpName.value.trim();
      var nameParts = fullName.split(/\s+/);
      var firstName = nameParts[0] || '';
      var lastName = nameParts.slice(1).join(' ');
      var account = {
        id: 'acc_' + Date.now().toString(36) + randomToken(6),
        name: fullName,
        email: email,
        phone: normalizePhone(refs.signUpPhone.value),
        governorate: gov,
        firstName: firstName,
        lastName: lastName,
        city: refs.signUpCity ? refs.signUpCity.value.trim() : '',
        street: refs.signUpStreet ? refs.signUpStreet.value.trim() : '',
        building: refs.signUpBuilding ? refs.signUpBuilding.value.trim() : '',
        apartment: refs.signUpApartment ? refs.signUpApartment.value.trim() : '',
        address: '',
        avatar: '',
        verified: false,
        passwordSalt: record.salt,
        passwordHash: record.hash,
        createdAt: new Date().toISOString(),
        lastFloor: refs.signUpFloor ? (refs.signUpFloor.value || null) : null,
        orders: []
      };
      state.accounts.push(account);
      saveAccounts();
      if (submit) {
        submit.disabled = false;
        if (submit.dataset.originalText) submit.textContent = submit.dataset.originalText;
      }
      refs.signUpForm.reset();
      if (refs.passwordMeter) {
        refs.passwordMeter.style.width = '0%';
        refs.passwordMeter.classList.remove('medium', 'strong');
      }
      showVerifyStep(account);
    }).catch(function () {
      if (submit) {
        submit.disabled = false;
        if (submit.dataset.originalText) submit.textContent = submit.dataset.originalText;
      }
      showAuthBanner(t('err_secure'), true);
    });
  }

  function handleSignOut() {
    state.sessionId = '';
    state.pendingVerify = null;
    state.hubTab = 'profile';
    try { window.localStorage.removeItem(STORE_KEYS.session); } catch (error) { /* Ignore storage errors. */ }
    updateAccountLabel();
    switchAuthTab('signin', false);
    showAuthForms();
    if (refs.signInForm) refs.signInForm.reset();
    if (refs.signUpForm) refs.signUpForm.reset();
    if (refs.editProfileForm) refs.editProfileForm.reset();
    if (refs.verifyCode) refs.verifyCode.value = '';
    showToast(t('signed_out'));
  }

  /* ------------------------------------------------------------------------
     Orders, webhook and WhatsApp handoff
     ------------------------------------------------------------------------ */

  function floorText(value) {
    var v = String(value);
    if (v === '0') return state.lang === 'ar' ? 'أرضي' : 'Ground';
    if (v === 'higher') return state.lang === 'ar' ? 'أدوار أعلى' : 'Higher';
    return v;
  }

  function newOrderId() {
    var now = new Date();
    var stamp = String(now.getFullYear()) +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    return 'NLM-' + stamp + '-' + randomToken(4).toUpperCase();
  }

  function postWebhook(payload) {
    var url = String(CFG.googleSheetWebhookUrl || '').trim();
    if (!url) return;
    try {
      fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify(payload)
      }).catch(function () {
        /* Silent by design: the order continues through WhatsApp. */
      });
    } catch (error) {
      /* Older browsers may reject the request; WhatsApp remains the source of truth. */
    }
  }

  function openWhatsApp(message) {
    var number = String(CFG.whatsappNumber || '201132284750').replace(/\D/g, '');
    var url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
    var link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(function () {
      if (link.parentNode) link.parentNode.removeChild(link);
    }, 600);
  }

  function buildOrderMessage(order) {
    var lines = [];
    lines.push('✦ NEW NALAM ORDER / طلب جديد من نالام ✦');
    lines.push('');
    lines.push('Order reference / رقم الطلب: ' + order.id);
    lines.push('Customer / العميل: ' + order.customer.name);
    lines.push('Phone / الهاتف: ' + order.customer.phone);
    if (order.customer.email) lines.push('Email / البريد: ' + order.customer.email);
    lines.push('Governorate / المحافظة: ' + (order.governorate === 'Cairo' ? 'Cairo / القاهرة' : 'Giza / الجيزة'));
    lines.push('Floor / الدور: ' + floorText(order.floor) + ' (installation logistics / للتركيب)');
    lines.push('Payment / الدفع: ' + (order.paymentMethod === 'InstaPay' ? 'InstaPay / إنستاباي' : 'Mobile Wallet / المحفظة الإلكترونية'));
    lines.push('');
    lines.push('──────────────');
    lines.push('ITEMS / القطع');
    order.items.forEach(function (item, index) {
      lines.push((index + 1) + '. ' + item.titleEn + ' / ' + item.titleAr);
      lines.push('   ' + item.code + ' · ' + item.dimensions);
      lines.push('   Qty / الكمية: ' + item.qty + ' × ' + money(item.unitPrice));
      if (item.qty > 1) lines.push('   Line total / إجمالي القطعة: ' + money(item.lineTotal));
    });
    lines.push('──────────────');
    lines.push('Items subtotal / إجمالي القطع: ' + money(order.subtotal));
    lines.push('Delivery & installation / التوصيل والتركيب: ' + money(order.delivery));
    lines.push('Higher-floor surcharge / رسوم الدور الأعلى: ' + money(order.higherSurcharge || 0));
    lines.push('TOTAL / الإجمالي: ' + money(order.total));
    lines.push('');
    lines.push('Flat-rate 5,000 EGP delivery & professional installation across anywhere in Cairo & Giza (up to 2nd floor) applies to any order size, whether single pieces or full rooms.');
    lines.push('التوصيل والتركيب الاحترافي بسعر ثابت 5,000 جنيه مصري في أي مكان بالقاهرة والجيزة (حتى الدور الثاني) ينطبق على أي حجم طلب، سواء قطعة واحدة أو غرف كاملة.');
    lines.push('');
    lines.push('Thank you / شكراً — Nalam / نالام');
    lines.push('Your Zone Is Glam. / مساحتك بأناقة فاخرة.');
    return lines.join('\n');
  }

  function saveOrderToAccount(order) {
    var account = currentAccount();
    if (!account) return;
    if (!Array.isArray(account.orders)) account.orders = [];
    account.orders.unshift(order);
    account.orders = account.orders.slice(0, 30);
    account.lastFloor = order.floor;
    if (!account.phone && order.customer.phone) account.phone = order.customer.phone;
    if (!account.governorate && order.governorate) account.governorate = order.governorate;
    saveAccounts();
    renderProfile();
  }

  function resetCheckoutForm() {
    if (!refs.checkoutForm) return;
    refs.checkoutForm.reset();
    clearFormErrors(refs.checkoutForm);
    if (refs.checkoutSuccess) {
      refs.checkoutSuccess.classList.remove('show');
      refs.checkoutSuccess.textContent = '';
    }
    prefillCheckout();
    syncPaymentDetails();
  }

  function handleConfirmOrder() {
    if (!state.cart.length) {
      showToast(t('empty_cart'));
      return;
    }
    var account = currentAccount();
    if (!account) {
      state.pendingCheckout = true;
      closeCart(false);
      openAuth('signin');
      showAuthBanner(t('auth_banner'));
      return;
    }
    if (!validateCheckout()) return;
    var details = cartDetails();
    var subtotal = cartSubtotal();
    var delivery = deliveryFee();
    var total = cartTotal();
    var method = paymentValue();
    var order = {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      status: t('order_status'),
      accountId: account.id,
      customer: {
        name: refs.checkoutName.value.trim(),
        phone: normalizePhone(refs.checkoutPhone.value),
        email: account.email
      },
      governorate: refs.checkoutGov.value,
      floor: refs.checkoutFloor.value,
      paymentMethod: method,
      items: details.map(function (entry) {
        return {
          id: entry.product.id,
          code: entry.product.code,
          titleEn: entry.product.titleEn,
          titleAr: entry.product.titleAr,
          dimensions: entry.product.dimensions,
          qty: entry.qty,
          unitPrice: entry.product.priceEgp,
          lineTotal: entry.lineTotal
        };
      }),
      subtotal: subtotal,
      delivery: delivery,
      higherSurcharge: higherFloorSurcharge(),
      total: total,
      currency: 'EGP',
      language: state.lang,
      pageUrl: window.location.href
    };

    trackPixel('InitiateCheckout', {
      content_ids: order.items.map(function (item) { return item.id; }),
      content_type: 'product',
      contents: order.items.map(function (item) {
        return { id: item.id, quantity: item.qty, item_price: item.unitPrice };
      }),
      value: total,
      currency: 'EGP',
      num_items: order.items.reduce(function (sum, item) { return sum + item.qty; }, 0)
    });
    postWebhook(Object.assign({ type: 'order' }, order));
    saveOrderToAccount(order);
    state.lastOrder = order;
    openWhatsApp(buildOrderMessage(order));
    state.cart = [];
    saveCart();
    renderCart();
    updateBadges(false, false);
    resetCheckoutForm();
    closeCart(false);
    showToast(t('order_sent') + ' ' + t('order_saved', { id: order.id }));
  }

  /* ------------------------------------------------------------------------
     Consultation form
     ------------------------------------------------------------------------ */

  function handleContactSubmit(event) {
    event.preventDefault();
    var form = refs.contactForm;
    if (!form) return;
    clearFormErrors(form);
    var name = refs.contactName ? refs.contactName.value.trim() : '';
    var phone = refs.contactPhone ? refs.contactPhone.value : '';
    var gov = refs.contactGov ? refs.contactGov.value : '';
    var interest = refs.contactInterest ? refs.contactInterest.value : '';
    var message = refs.contactMessage ? refs.contactMessage.value.trim() : '';
    var valid = true;
    if (!isName(name)) {
      setFieldError('contactName', t('err_name'));
      valid = false;
    }
    if (!isEgyptianPhone(phone)) {
      setFieldError('contactPhone', t('err_phone'));
      valid = false;
    }
    if (!gov) {
      setFieldError('contactGov', t('err_required'));
      valid = false;
    }
    if (!interest) {
      setFieldError('contactInterest', t('err_required'));
      valid = false;
    }
    if (!valid) {
      var first = $('.invalid', form);
      if (first) first.focus({ preventScroll: true });
      return;
    }
    var lines = [];
    lines.push('✦ NEW NALAM CONSULTATION / استشارة جديدة من نالام ✦');
    lines.push('');
    lines.push('Name / الاسم: ' + name);
    lines.push('Phone / الهاتف: ' + normalizePhone(phone));
    lines.push('Governorate / المحافظة: ' + (gov === 'Cairo' ? 'Cairo / القاهرة' : 'Giza / الجيزة'));
    lines.push('Interested in / المهتم به: ' + interest);
    if (message) {
      lines.push('');
      lines.push('Message / الرسالة:');
      lines.push(message);
    }
    lines.push('');
    lines.push('Please send this message so our designers can reply. / يرجى إرسال هذه الرسالة ليرد مصممونا.');
    openWhatsApp(lines.join('\n'));
    if (refs.contactSuccess) refs.contactSuccess.classList.add('show');
    showToast(t('contact_ready'));
    form.reset();
  }

  /* ------------------------------------------------------------------------
     Toast and overlay management
     ------------------------------------------------------------------------ */

  var toastTimer = null;

  function showToast(message) {
    if (!refs.toast) return;
    refs.toast.textContent = message;
    refs.toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      refs.toast.classList.remove('show');
    }, 3400);
  }

  function overlayOpen() {
    return !!(
      (refs.mobileDrawer && refs.mobileDrawer.classList.contains('open')) ||
      (refs.cartDrawer && refs.cartDrawer.classList.contains('open')) ||
      (refs.wishlistDrawer && refs.wishlistDrawer.classList.contains('open')) ||
      (refs.productModalBackdrop && refs.productModalBackdrop.classList.contains('open')) ||
      (refs.authModalBackdrop && refs.authModalBackdrop.classList.contains('open')) ||
      (refs.termsModal && refs.termsModal.classList.contains('open')) ||
      (refs.zoomModal && refs.zoomModal.classList.contains('open'))
    );
  }

  function lockBody() {
    document.body.style.overflow = 'hidden';
  }

  function unlockBody() {
    if (!overlayOpen()) document.body.style.overflow = '';
  }

  function rememberFocus() {
    state.lastFocus = document.activeElement;
  }

  function restoreFocus() {
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
      try { state.lastFocus.focus({ preventScroll: true }); } catch (error) { /* Ignore detached nodes. */ }
    }
  }

  function openCart() {
    if (!refs.cartDrawer) return;
    closeProduct(false);
    closeWishlist(false);
    closeAuth(false);
    closeMobile(false);
    rememberFocus();
    renderCart();
    prefillCheckout();
    refs.cartBackdrop.classList.add('open');
    refs.cartDrawer.classList.add('open');
    refs.cartDrawer.setAttribute('aria-hidden', 'false');
    lockBody();
    var close = $('[data-close-cart]', refs.cartDrawer);
    if (close) window.setTimeout(function () { close.focus({ preventScroll: true }); }, 80);
  }

  function closeCart(restore) {
    if (!refs.cartDrawer) return;
    refs.cartDrawer.classList.remove('open');
    refs.cartDrawer.setAttribute('aria-hidden', 'true');
    if (refs.cartBackdrop) refs.cartBackdrop.classList.remove('open');
    unlockBody();
    if (restore !== false) restoreFocus();
  }

  function openWishlist() {
    if (!refs.wishlistDrawer) return;
    closeCart(false);
    closeProduct(false);
    closeAuth(false);
    closeMobile(false);
    rememberFocus();
    renderWishlist();
    refs.wishlistBackdrop.classList.add('open');
    refs.wishlistDrawer.classList.add('open');
    refs.wishlistDrawer.setAttribute('aria-hidden', 'false');
    lockBody();
    var close = $('[data-close-wishlist]', refs.wishlistDrawer);
    if (close) window.setTimeout(function () { close.focus({ preventScroll: true }); }, 80);
  }

  function closeWishlist(restore) {
    if (!refs.wishlistDrawer) return;
    refs.wishlistDrawer.classList.remove('open');
    refs.wishlistDrawer.setAttribute('aria-hidden', 'true');
    if (refs.wishlistBackdrop) refs.wishlistBackdrop.classList.remove('open');
    unlockBody();
    if (restore !== false) restoreFocus();
  }

  function closeAccountDropdown() {
    var dropdown = document.getElementById('accountDropdown');
    if (dropdown) dropdown.hidden = true;
    $$('[data-open-auth]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  function openAuth(mode) {
    var account = currentAccount();
    if (account) {
      var dropdown = document.getElementById('accountDropdown');
      if (dropdown) {
        var willOpen = dropdown.hidden;
        dropdown.hidden = !willOpen;
        $$('[data-open-auth]').forEach(function (btn) {
          btn.setAttribute('aria-expanded', String(willOpen));
        });
      }
      return;
    }

    closeAccountDropdown();
    if (!refs.authModalBackdrop) return;
    closeCart(false);
    closeWishlist(false);
    closeProduct(false);
    closeMobile(false);
    rememberFocus();
    showAuthForms();
    switchAuthTab(mode || 'signin', false);
    if (state.pendingCheckout) showAuthBanner(t('auth_banner'));
    refs.authModalBackdrop.classList.add('open');
    lockBody();
    var target = state.authMode === 'signup' ? refs.signUpName : refs.signInEmail;
    if (target) window.setTimeout(function () { target.focus({ preventScroll: true }); }, 120);
  }

  function closeAuth(restore) {
    if (!refs.authModalBackdrop) return;
    refs.authModalBackdrop.classList.remove('open');
    if (state.pendingVerify) {
      var pending = state.pendingVerify;
      state.accounts = state.accounts.filter(function (account) { return account.id !== pending.id; });
      state.pendingVerify = null;
      saveAccounts();
    }
    setVerifyMode(false);
    unlockBody();
    if (restore !== false) restoreFocus();
  }

  function openMobile() {
    if (!refs.mobileDrawer) return;
    refs.mobileDrawer.classList.add('open');
    refs.mobileDrawerBackdrop.classList.add('open');
    refs.mobileDrawer.setAttribute('aria-hidden', 'false');
    if (refs.mobileMenuBtn) refs.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    lockBody();
    if (refs.mobileDrawerCloseBtn) refs.mobileDrawerCloseBtn.focus({ preventScroll: true });
  }

  function closeMobile(restore) {
    if (!refs.mobileDrawer) return;
    refs.mobileDrawer.classList.remove('open');
    if (refs.mobileDrawerBackdrop) refs.mobileDrawerBackdrop.classList.remove('open');
    refs.mobileDrawer.setAttribute('aria-hidden', 'true');
    if (refs.mobileMenuBtn) {
      refs.mobileMenuBtn.setAttribute('aria-expanded', 'false');
      if (restore !== false) refs.mobileMenuBtn.focus({ preventScroll: true });
    }
    unlockBody();
  }

  function renderModalProduct() {
    var product = PRODUCT_MAP.get(state.currentProductId);
    if (!product) return;
    var index = state.modalImageIndex || 0;
    if (index >= product.images.length) index = 0;
    state.modalImageIndex = index;
    if (refs.modalCategory) refs.modalCategory.textContent = categoryName(product.category).toUpperCase();
    if (refs.modalProductTitle) refs.modalProductTitle.textContent = productTitle(product);
    if (refs.modalPrice) refs.modalPrice.textContent = money(product.priceEgp);
    if (refs.modalDimensions) refs.modalDimensions.textContent = product.dimensions;
    if (refs.modalMaterial) refs.modalMaterial.textContent = productMaterial(product);
    if (refs.modalHardware) refs.modalHardware.textContent = productHardware(product);
    if (refs.modalFinish) refs.modalFinish.textContent = productFinish(product);
    if (refs.modalCode) refs.modalCode.textContent = product.code;
    if (refs.modalMainLabel) refs.modalMainLabel.textContent = productImageLabel(product, index);
    if (refs.modalMainImg) {
      refs.modalMainImg.alt = productTitle(product) + ' — ' + productImageLabel(product, index);
      applyProductPhoto(refs.modalMainImg, product, index);
    }
    if (refs.modalThumbs) {
      refs.modalThumbs.innerHTML = product.images.map(function (image, imageIndex) {
        return '<button type="button" class="modal-thumb' + (imageIndex === index ? ' active' : '') + '" data-modal-thumb="' + imageIndex + '" aria-label="' + esc(state.lang === 'ar' ? image.labelAr : image.labelEn) + '">' +
          '<img alt="' + esc(state.lang === 'ar' ? image.labelAr : image.labelEn) + '" width="240" height="180" loading="lazy" decoding="async">' +
          '<span>' + esc(state.lang === 'ar' ? image.labelAr : image.labelEn) + '</span>' +
          '</button>';
      }).join('');
      $$('.modal-thumb img', refs.modalThumbs).forEach(function (img, imageIndex) {
        applyProductPhoto(img, product, imageIndex);
      });
    }
    if (refs.modalQty) refs.modalQty.textContent = String(state.modalQty);
    if (refs.modalWishlist) {
      var saved = state.wishlist.indexOf(product.id) !== -1;
      refs.modalWishlist.classList.toggle('saved', saved);
      refs.modalWishlist.setAttribute('aria-pressed', saved ? 'true' : 'false');
      refs.modalWishlist.textContent = saved ? '♥' : '♡';
      refs.modalWishlist.setAttribute('aria-label', state.lang === 'ar' ? 'حفظ في المفضلة' : 'Save to wishlist');
    }
  }

  function openProduct(productId) {
    var product = PRODUCT_MAP.get(productId);
    if (!product || !refs.productModalBackdrop) return;
    closeCart(false);
    closeWishlist(false);
    closeAuth(false);
    closeMobile(false);
    rememberFocus();
    state.currentProductId = productId;
    state.modalQty = 1;
    state.modalImageIndex = 0;
    renderModalProduct();
    refs.productModalBackdrop.classList.add('open');
    lockBody();
    var close = $('.modal-close', refs.productModalBackdrop);
    if (close) window.setTimeout(function () { close.focus({ preventScroll: true }); }, 80);
    trackPixel('ViewContent', {
      content_ids: [product.id],
      content_name: product.titleEn,
      content_type: 'product',
      value: product.priceEgp,
      currency: 'EGP'
    });
  }

  function closeProduct(restore) {
    if (!refs.productModalBackdrop) return;
    refs.productModalBackdrop.classList.remove('open');
    unlockBody();
    if (restore !== false) restoreFocus();
  }

  function openZoom(src, alt) {
    if (!refs.zoomModal || !refs.zoomModalImg) return;
    refs.zoomModalImg.src = src || 'assets/logo.png';
    refs.zoomModalImg.alt = alt || 'Nalam';
    refs.zoomModal.classList.add('open');
    lockBody();
    if (refs.zoomClose) refs.zoomClose.focus({ preventScroll: true });
  }

  function closeZoom() {
    if (!refs.zoomModal) return;
    refs.zoomModal.classList.remove('open');
    unlockBody();
  }

  function closeAllPanels() {
    closeMobile(false);
    closeCart(false);
    closeWishlist(false);
    closeAuth(false);
    closeProduct(false);
    closeZoom();
  }

  /* ------------------------------------------------------------------------
     Language application
     ------------------------------------------------------------------------ */

  var EN_TITLE = '';
  var AR_TITLE = '';
  var EN_DESCRIPTION = '';
  var AR_DESCRIPTION = '';

  function applyLanguage(lang, persist) {
    state.lang = lang === 'ar' ? 'ar' : 'en';
    var isArabic = state.lang === 'ar';
    document.documentElement.lang = isArabic ? 'ar' : 'en';
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    document.title = isArabic ? AR_TITLE : EN_TITLE;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', isArabic ? AR_DESCRIPTION : EN_DESCRIPTION);
    }
    $$('[data-i18n]').forEach(function (node) {
      var key = node.dataset.i18n;
      var original = node.dataset.i18nEn != null ? node.dataset.i18nEn : node.innerHTML;
      if (isArabic && AR[key] != null) node.innerHTML = AR[key];
      else node.innerHTML = original;
    });
    var placeholders = PLACEHOLDERS[state.lang] || PLACEHOLDERS.en;
    Object.keys(placeholders).forEach(function (id) {
      var field = document.getElementById(id);
      if (field) field.setAttribute('placeholder', placeholders[id]);
    });
    $$('[data-config-hours]').forEach(function (node) {
      node.textContent = isArabic ? AR.showroom_hours : (CFG.showroomHoursEn || AR.showroom_hours);
    });
    $$('[data-lang-toggle]').forEach(function (button) {
      button.setAttribute('aria-label', isArabic ? 'Switch to English' : 'التبديل إلى العربية');
    });
    updateAccountLabel();
    renderCatalogue();
    renderCart();
    renderWishlist();
    updateBadges(false, false);
    syncPaymentDetails();
    updateAuthHeading();
    $$('.toggle-pass').forEach(function (button) {
      var field = document.getElementById(button.dataset.togglePassword);
      var visible = field && field.type === 'text';
      button.textContent = visible ? (isArabic ? 'إخفاء' : 'Hide') : (isArabic ? 'إظهار' : 'Show');
    });
    if (state.currentProductId && refs.productModalBackdrop && refs.productModalBackdrop.classList.contains('open')) {
      renderModalProduct();
    }
    if (state.pendingCheckout) showAuthBanner(t('auth_banner'));
    var account = currentAccount();
    if (account) renderProfile();
    updateHeroStage(true);
    if (persist) saveLanguage();
  }

  /* ------------------------------------------------------------------------
     Scroll storytelling
     ------------------------------------------------------------------------ */

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateHeroStage(force) {
    if (!refs.heroTrack || !refs.stageLayers.length) return;
    var rect = refs.heroTrack.getBoundingClientRect();
    var distance = Math.max(1, rect.height - window.innerHeight);
    var progress = clamp(-rect.top / distance, 0, 1);
    var count = 6;
    var index = Math.min(count - 1, Math.floor(progress * count));
    if (index !== state.heroStage || force) {
      state.heroStage = index;
      refs.stageLayers.forEach(function (layer) {
        var stage = parseInt(layer.dataset.stage, 10);
        layer.classList.toggle('visible', stage <= index);
      });
      refs.heroChapterNodes.forEach(function (chapter, chapterIndex) {
        chapter.classList.toggle('active', chapterIndex === index);
      });
      refs.stageDots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
      var chapter = refs.heroChapterNodes[index];
      if (chapter && refs.stageCaptionTitle) {
        var heading = chapter.querySelector('h2');
        refs.stageCaptionTitle.textContent = heading ? heading.textContent : '';
      }
      if (refs.stageCounter) {
        refs.stageCounter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0');
      }
    }
    if (refs.stageProgressFill) refs.stageProgressFill.style.width = (progress * 100).toFixed(2) + '%';
  }

  function scrollToStage(index) {
    if (!refs.heroTrack) return;
    var trackTop = refs.heroTrack.getBoundingClientRect().top + window.pageYOffset;
    var distance = Math.max(1, refs.heroTrack.offsetHeight - window.innerHeight);
    var target = trackTop + distance * clamp((index + 0.5) / 6, 0.02, 0.98);
    window.scrollTo({ top: target, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function updateActiveNav() {
    if (!refs.navLinks.length) return;
    var threshold = 150;
    var activeId = '';
    ['showcase', 'stages', 'catalogue', 'materials', 'contact'].forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      var rect = section.getBoundingClientRect();
      if (rect.top <= threshold && rect.bottom > threshold) activeId = id;
    });
    if (!activeId) return;
    refs.navLinks.forEach(function (link) {
      link.classList.toggle('active', link.dataset.nav === activeId);
    });
  }

  function handleScroll() {
    var header = document.querySelector('.site-header');
    if (header) header.classList.toggle('is-scrolled', window.pageYOffset > 18);
    if (refs.backToTop) refs.backToTop.classList.toggle('show', window.pageYOffset > 640);
    updateHeroStage(false);
    updateActiveNav();
  }

  function initReveal() {
    var nodes = $$('.reveal');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (node) { node.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  /* ------------------------------------------------------------------------
     THE NALAM JOURNEY — reveal + horizontal wheel/touch scroll for stage frames
     ------------------------------------------------------------------------ */
  function initJourney() {
    var nodes = $$('.journey-reveal');
    if (!nodes.length) return;

    // Progressive enhancement: only start hidden when we can animate and IO is
    // available. Without JS (or under reduced motion) the stage stays visible.
    var canAnimate = !REDUCED_MOTION && ('IntersectionObserver' in window);
    if (!canAnimate) return;

    nodes.forEach(function (node) { node.classList.add('journey-hidden'); });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('journey-hidden');
        entry.target.classList.add('journey-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    nodes.forEach(function (node) { observer.observe(node); });

    // Horizontal stage slider. Translate vertical wheel scroll into left/right
    // sliding of the stages, and hand the vertical scroll back to the page once
    // we reach the first or last stage so the user is never stuck here.
    var carousel = $('#processCarousel');
    if (carousel) {
      var slides = carousel.querySelectorAll('.process-slide');
      if (slides.length) {
        var gap = parseFloat(getComputedStyle(carousel).gap) || 0;
        var slideWidth = slides[0].offsetWidth + gap;
        var index = 0;

        carousel.addEventListener('wheel', function (e) {
          // React only to mostly-vertical gestures; let horizontal wheel / trackpad
          // two-finger left-right drive the browser's native horizontal scroll.
          if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
          if (!e.deltaY) return;

          // Keep the stage index in sync with the live scroll position, so a stage
          // reached by dragging or keyboard can still be advanced/returned with the
          // wheel.
          index = Math.round(carousel.scrollLeft / slideWidth);

          var dir = e.deltaY > 0 ? 1 : -1;
          var nextIndex = index + dir;

          // Off an edge in the scroll direction -> let the page scroll vertically
          // so the user is never stuck here.
          if (nextIndex < 0 || nextIndex >= slides.length) {
            return;
          }

          e.preventDefault();
          index = nextIndex;
          // Jump to the next/prev stage as a whole slide. Because the target is
          // exactly a snap point, the mandatory scroll-snap can't slide it back to
          // the current stage (the bug caused by a small pixel delta fighting
          // scroll-behavior: smooth + scroll-snap-type: x mandatory).
          carousel.scrollTo({ left: index * slideWidth, behavior: 'smooth' });
        }, { passive: false });
      }
    }
  }

  function initScrollEffects() {
    var ticking = false;
    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        handleScroll();
      });
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    handleScroll();
  }

  function smoothScrollTo(hash) {
    if (!hash || hash === '#') return;
    if (hash === '#top' || hash === '#main') {
      window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      if (hash === '#main') {
        var main = document.getElementById('main');
        if (main) {
          main.setAttribute('tabindex', '-1');
          main.focus({ preventScroll: true });
        }
      }
      return;
    }
    var target = document.getElementById(hash.replace('#', ''));
    if (!target) return;
    var header = document.querySelector('.site-header');
    var offset = header ? header.offsetHeight + 16 : 20;
    var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', hash);
    }
  }

  /* ------------------------------------------------------------------------
     Input helpers
     ------------------------------------------------------------------------ */

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value).then(function () {
        showToast(t('copied'));
      }).catch(function () {
        showToast(t('copy_failed'));
      });
    }
    try {
      var area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', 'readonly');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      showToast(t('copied'));
    } catch (error) {
      showToast(t('copy_failed'));
    }
    return Promise.resolve();
  }

  function togglePassword(button) {
    var field = document.getElementById(button.dataset.togglePassword);
    if (!field) return;
    var visible = field.type === 'text';
    field.type = visible ? 'password' : 'text';
    button.textContent = visible ? (state.lang === 'ar' ? 'إظهار' : 'Show') : (state.lang === 'ar' ? 'إخفاء' : 'Hide');
    button.setAttribute('aria-label', visible ? 'Show password' : 'Hide password');
  }

  function updatePasswordMeter() {
    if (!refs.signUpPassword || !refs.passwordMeter) return;
    var value = refs.signUpPassword.value;
    var score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
    if (value.length >= 11) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    var width = score <= 1 ? '30%' : (score === 2 ? '58%' : (score === 3 ? '82%' : '100%'));
    refs.passwordMeter.style.width = value ? width : '0%';
    refs.passwordMeter.classList.toggle('medium', score >= 2);
    refs.passwordMeter.classList.toggle('strong', score >= 3);
  }

  /* ------------------------------------------------------------------------
     Element references and storm of small interactions
     ------------------------------------------------------------------------ */

  function captureRefs() {
    var ids = [
      'mobileDrawer', 'mobileDrawerBackdrop', 'mobileMenuBtn', 'mobileDrawerCloseBtn',
      'heroChapters', 'heroStageDots', 'stageCaptionTitle', 'stageCounter', 'stageProgressFill', 'roomStageFrame',
      'filterBar', 'catalogueGrid',
      'cartBackdrop', 'cartDrawer', 'cartHeadMeta', 'cartItemsSection', 'cartItemsCount', 'cartItems', 'cartEmptyState',
      'checkoutForm', 'checkoutName', 'checkoutPhone', 'checkoutGov', 'checkoutFloor', 'checkoutAccountNote',
      'paymentDetailsBox', 'paymentDetailValue', 'paymentDetailNote',
      'cartFooter', 'flatRateBadge', 'summaryItems', 'summaryDelivery', 'summarySurchargeRow', 'summarySurcharge', 'summaryTotal', 'deliveryPromiseNote',
      'checkoutSuccess', 'confirmOrderBtn',
      'wishlistBackdrop', 'wishlistDrawer', 'wishlistHeadMeta', 'wishlistItems', 'wishlistEmptyState',
      'productModalBackdrop', 'productModal', 'modalMain', 'modalMainImg', 'modalMainLabel', 'modalThumbs',
      'modalCategory', 'modalProductTitle', 'modalPrice', 'modalQty', 'modalAddToCart', 'modalWishlist',
      'modalDimensions', 'modalMaterial', 'modalHardware', 'modalFinish', 'modalCode',
      'authModalBackdrop', 'authForms', 'authTitle', 'authSubtitle', 'signInTab', 'signUpTab',
      'signInForm', 'signUpForm', 'authBanner', 'signInEmail', 'signInPassword',
      'signUpName', 'signUpPhone', 'signUpGov', 'signUpCity', 'signUpStreet', 'signUpBuilding', 'signUpFloor', 'signUpApartment', 'signUpEmail', 'signUpPassword', 'signUpConfirm', 'passwordMeter',
      'profilePanel', 'profileAvatar', 'profileName', 'profileEmail', 'profileOrdersCount', 'profileWishCount',
      'profileCartCount', 'profileOrdersList', 'signOutBtn',
      'signUpTerms', 'verifyPanel', 'verifyBanner', 'verifyForm', 'verifyCode', 'resendCodeBtn', 'verifyDemoCode',
      'termsModal', 'profileVerifiedBadge', 'hubProfileTab', 'hubOrdersTab', 'hubProfilePane', 'hubOrdersPane',
      'avatarUpload', 'avatarRemoveBtn', 'editProfileForm', 'editFirstName', 'editLastName', 'editPhone', 'editGov', 'editAddress', 'editBanner',
      'zoomModal', 'zoomModalImg', 'zoomClose', 'toast', 'backToTop',
      'contactForm', 'contactName', 'contactPhone', 'contactGov', 'contactInterest', 'contactMessage', 'contactSuccess',
      'footerYear',
      /* Account Hub Dashboard (account.html) */
      'accountHubGuest', 'accountHubMember',
      'hubAvatarPreview', 'hubAvatarInput', 'hubRemoveAvatarBtn',
      'hubDisplayName', 'hubDisplayEmail', 'hubVerifiedBadge', 'hubEmailVerifiedBadge',
      'hubStatCart', 'hubStatWish', 'hubStatOrders',
      'hubSignoutBtn', 'hubEditForm',
      'hubFullName', 'hubPhone', 'hubEmail',
      'hubGov', 'hubCity', 'hubStreet', 'hubBuilding', 'hubFloor', 'hubApartment',
      'hubSaveBtn'
    ];
    ids.forEach(function (id) {
      refs[id] = document.getElementById(id);
    });
    refs.heroTrack = document.getElementById('showcase');
    refs.stageDots = $$('[data-stage-dot]');
    refs.stageLayers = $$('.room-layer[data-stage]');
    refs.heroChapterNodes = $$('.hero-chapter');
    refs.navLinks = $$('[data-nav]');
    refs.langToggles = $$('[data-lang-toggle]');
  }

  function handleDocumentClick(event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var copyButton = target.closest('[data-copy-target]');
    if (copyButton) {
      var source = document.getElementById(copyButton.dataset.copyTarget);
      if (source) copyText(source.textContent.trim());
      return;
    }

    var langButton = target.closest('[data-lang-toggle]');
    if (langButton) {
      applyLanguage(state.lang === 'ar' ? 'en' : 'ar', true);
      return;
    }

    var filter = target.closest('[data-filter]');
    if (filter) {
      setFilter(filter.dataset.filter);
      return;
    }

    var cartInc = target.closest('[data-cart-inc]');
    if (cartInc) {
      var incEntry = state.cart.find(function (entry) { return entry.id === cartInc.dataset.cartInc; });
      if (incEntry) setCartQty(incEntry.id, incEntry.qty + 1);
      return;
    }
    var cartDec = target.closest('[data-cart-dec]');
    if (cartDec) {
      var decEntry = state.cart.find(function (entry) { return entry.id === cartDec.dataset.cartDec; });
      if (decEntry) setCartQty(decEntry.id, decEntry.qty - 1);
      return;
    }
    var cartRemove = target.closest('[data-cart-remove]');
    if (cartRemove) {
      removeCartItem(cartRemove.dataset.cartRemove);
      return;
    }

    var wishAdd = target.closest('[data-wishlist-add]');
    if (wishAdd) {
      addToCart(wishAdd.dataset.wishlistAdd, 1);
      return;
    }
    var wishRemove = target.closest('[data-wishlist-remove]');
    if (wishRemove) {
      toggleWishlist(wishRemove.dataset.wishlistRemove, null);
      return;
    }
    var wishToggle = target.closest('[data-wishlist-toggle]');
    if (wishToggle) {
      toggleWishlist(wishToggle.dataset.wishlistToggle, wishToggle);
      return;
    }

    var addButton = target.closest('[data-add-to-cart]');
    if (addButton) {
      addToCart(addButton.dataset.addToCart, 1);
      return;
    }

    var modalThumb = target.closest('[data-modal-thumb]');
    if (modalThumb) {
      var thumbIndex = parseInt(modalThumb.dataset.modalThumb, 10) || 0;
      state.modalImageIndex = thumbIndex;
      renderModalProduct();
      return;
    }

    var modalQtyButton = target.closest('[data-modal-qty]');
    if (modalQtyButton) {
      var delta = parseInt(modalQtyButton.dataset.modalQty, 10) || 0;
      state.modalQty = Math.max(1, Math.min(MAX_QTY, state.modalQty + delta));
      if (refs.modalQty) refs.modalQty.textContent = String(state.modalQty);
      return;
    }

    if (target.closest('#modalAddToCart') && state.currentProductId) {
      var quantity = state.modalQty;
      var modalProduct = state.currentProductId;
      closeProduct(false);
      addToCart(modalProduct, quantity);
      return;
    }

    if (target.closest('#modalWishlist') && state.currentProductId) {
      toggleWishlist(state.currentProductId, refs.modalWishlist);
      return;
    }

    if (target.closest('#modalMain') && refs.modalMainImg) {
      openZoom(refs.modalMainImg.src, refs.modalMainImg.alt);
      return;
    }

    var zoomSource = target.closest('[data-zoom-src]');
    if (zoomSource) {
      openZoom(zoomSource.dataset.zoomSrc, zoomSource.dataset.zoomAlt || '');
      return;
    }

    var openProductButton = target.closest('[data-open-product]');
    if (openProductButton) {
      openProduct(openProductButton.dataset.openProduct);
      return;
    }

    var authTab = target.closest('[data-auth-tab]');
    if (authTab) {
      switchAuthTab(authTab.dataset.authTab, true);
      return;
    }

    var hubTab = target.closest('[data-hub-tab]');
    if (hubTab) {
      switchHubTab(hubTab.dataset.hubTab);
      return;
    }

    var closed = false;
    if (target.closest('[data-close-cart]')) {
      closeCart(false);
      closed = true;
    }
    if (target.closest('[data-close-wishlist]')) {
      closeWishlist(false);
      closed = true;
    }
    if (target.closest('[data-close-auth]')) {
      closeAuth(false);
      closed = true;
    }
    if (target.closest('[data-close-product]')) {
      closeProduct(false);
      closed = true;
    }
    if (target.closest('[data-close-zoom]')) {
      closeZoom();
      closed = true;
    }
    if (target.closest('[data-close-terms]')) {
      closeTerms();
      closed = true;
    }

    var opensSomething = target.closest('[data-open-cart], [data-open-wishlist], [data-open-auth], [data-scroll-catalogue]');
    if (closed && !opensSomething) return;

    var openCartButton = target.closest('[data-open-cart]');
    if (openCartButton) {
      openCart();
      return;
    }
    var openWishlistButton = target.closest('[data-open-wishlist]');
    if (openWishlistButton) {
      openWishlist();
      return;
    }
    var openAuthButton = target.closest('[data-open-auth]');
    if (openAuthButton) {
      openAuth('signin');
      return;
    }
    var openTermsButton = target.closest('[data-open-terms]');
    if (openTermsButton) {
      openTerms();
      return;
    }
    var orderTrackButton = target.closest('[data-order-track]');
    if (orderTrackButton) {
      closeAuth(false);
      openCart();
      return;
    }

    var scrollCatalogue = target.closest('[data-scroll-catalogue]');
    if (scrollCatalogue) {
      window.setTimeout(function () {
        if (document.getElementById('catalogue')) smoothScrollTo('#catalogue');
        else window.location.href = 'index.html#catalogue';
      }, 220);
      return;
    }

    var anchor = target.closest('a[href^="#"]');
    if (anchor) {
      var hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      if (document.querySelector(hash)) {
        event.preventDefault();
        closeMobile(false);
        closeCart(false);
        closeWishlist(false);
        closeAuth(false);
        smoothScrollTo(hash);
      }
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (refs.zoomModal && refs.zoomModal.classList.contains('open')) {
        closeZoom();
      } else if (refs.productModalBackdrop && refs.productModalBackdrop.classList.contains('open')) {
        closeProduct();
      } else if (refs.termsModal && refs.termsModal.classList.contains('open')) {
        closeTerms();
      } else if (refs.authModalBackdrop && refs.authModalBackdrop.classList.contains('open')) {
        closeAuth();
      } else if (refs.wishlistDrawer && refs.wishlistDrawer.classList.contains('open')) {
        closeWishlist();
      } else if (refs.cartDrawer && refs.cartDrawer.classList.contains('open')) {
        closeCart();
      } else if (refs.mobileDrawer && refs.mobileDrawer.classList.contains('open')) {
        closeMobile();
      }
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      var card = event.target.closest && event.target.closest('[data-open-product]');
      if (card && card.getAttribute('role') === 'button') {
        event.preventDefault();
        openProduct(card.dataset.openProduct);
      }
    }
  }

  function handleInput(event) {
    var target = event.target;
    if (!target) return;
    if (target.id) clearFieldError(target.id);
    if (target.name === 'paymentMethod') clearFieldError('paymentMethod');
    if (target.id === 'signUpPassword') updatePasswordMeter();
  }

  function handleChange(event) {
    var target = event.target;
    if (!target) return;
    if (target.name === 'paymentMethod') {
      clearFieldError('paymentMethod');
      syncPaymentDetails();
    }
    if (target.id === 'checkoutFloor') {
      renderCart();
    }
    if (target.id === 'signUpTerms' && target.checked) {
      var termsField = target.closest('.terms-field');
      if (termsField) termsField.classList.remove('invalid');
    }
    if (target.id) clearFieldError(target.id);
  }

  function bindEvents() {
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);

    if (refs.contactForm) refs.contactForm.addEventListener('submit', handleContactSubmit);
    if (refs.checkoutForm) {
      refs.checkoutForm.addEventListener('submit', function (event) {
        event.preventDefault();
        handleConfirmOrder();
      });
    }
    if (refs.confirmOrderBtn) refs.confirmOrderBtn.addEventListener('click', handleConfirmOrder);
    if (refs.signInForm) refs.signInForm.addEventListener('submit', handleSignIn);
    if (refs.signUpForm) refs.signUpForm.addEventListener('submit', handleSignUp);
    if (refs.signOutBtn) refs.signOutBtn.addEventListener('click', handleSignOut);
    if (refs.verifyForm) refs.verifyForm.addEventListener('submit', handleVerify);
    if (refs.resendCodeBtn) refs.resendCodeBtn.addEventListener('click', resendCode);
    if (refs.avatarUpload) refs.avatarUpload.addEventListener('change', handleAvatarUpload);
    if (refs.avatarRemoveBtn) refs.avatarRemoveBtn.addEventListener('click', handleAvatarRemove);
    if (refs.editProfileForm) refs.editProfileForm.addEventListener('submit', handleEditProfile);
    if (refs.hubProfileTab) refs.hubProfileTab.addEventListener('click', function () { switchHubTab('profile'); });
    if (refs.hubOrdersTab) refs.hubOrdersTab.addEventListener('click', function () { switchHubTab('orders'); });

    if (refs.termsModal) {
      refs.termsModal.addEventListener('click', function (event) {
        if (event.target === refs.termsModal) closeTerms();
      });
    }

    $$('[data-toggle-password]').forEach(function (button) {
      button.addEventListener('click', function () { togglePassword(button); });
    });
    if (refs.signUpPassword) refs.signUpPassword.addEventListener('input', updatePasswordMeter);

    if (refs.mobileMenuBtn) refs.mobileMenuBtn.addEventListener('click', openMobile);
    if (refs.mobileDrawerCloseBtn) refs.mobileDrawerCloseBtn.addEventListener('click', function () { closeMobile(); });
    if (refs.mobileDrawerBackdrop) refs.mobileDrawerBackdrop.addEventListener('click', function () { closeMobile(); });

    if (refs.cartBackdrop) refs.cartBackdrop.addEventListener('click', function () { closeCart(); });
    if (refs.wishlistBackdrop) refs.wishlistBackdrop.addEventListener('click', function () { closeWishlist(); });
    if (refs.authModalBackdrop) {
      refs.authModalBackdrop.addEventListener('click', function (event) {
        if (event.target === refs.authModalBackdrop) closeAuth();
      });
    }
    document.addEventListener('click', function (event) {
      if (!event.target.closest('[data-account-wrap]')) {
        closeAccountDropdown();
      }
    });

$$('[data-account-nav]').forEach(function (item) {
      item.addEventListener('click', function () {
        var view = item.getAttribute('data-account-nav');
        closeAccountDropdown();

        if (view === 'hub') {
          window.location.href = 'account.html';
        } else if (view === 'orders') {
          window.location.href = 'payment.html';
        }
      });
    });

var logoutBtn = document.querySelector('[data-account-logout]');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        closeAccountDropdown();
        state.sessionId = null;
        writeText(STORE_KEYS.session, '');
        updateAccountLabel();
        renderProfile();
        showToast(t('signed_out') || 'Signed out');
      });
    }

    if (refs.productModalBackdrop) {
      refs.productModalBackdrop.addEventListener('click', function (event) {
        if (event.target === refs.productModalBackdrop) closeProduct();
      });
    }
    if (refs.zoomModal) {
      refs.zoomModal.addEventListener('click', function (event) {
        if (event.target === refs.zoomModal) closeZoom();
      });
    }
    if (refs.zoomClose) refs.zoomClose.addEventListener('click', closeZoom);
    if (refs.backToTop) refs.backToTop.addEventListener('click', function () { smoothScrollTo('#top'); });

    if (refs.heroStageDots) {
      refs.heroStageDots.addEventListener('click', function (event) {
        var dot = event.target.closest('[data-stage-dot]');
        if (dot) scrollToStage(parseInt(dot.dataset.stageDot, 10) || 0);
      });
    }
  }

  function readInitialState() {
    state.lang = readText(STORE_KEYS.lang, 'en') === 'ar' ? 'ar' : 'en';
    state.cart = normalizeCart(readJSON(STORE_KEYS.cart, []));
    state.wishlist = normalizeWishlist(readJSON(STORE_KEYS.wishlist, []));
    var storedAccounts = readJSON(STORE_KEYS.accounts, []);
    state.accounts = (Array.isArray(storedAccounts) ? storedAccounts : []).filter(function (account) {
      return account && account.email && account.passwordHash && account.passwordSalt;
    }).map(function (account) {
      return {
        id: account.id || ('acc_' + randomToken(8)),
        name: account.name || 'Nalam Customer',
        email: String(account.email).trim(),
        phone: account.phone || '',
        governorate: account.governorate || '',
        firstName: account.firstName || '',
        lastName: account.lastName || '',
        city: account.city || '',
        street: account.street || '',
        building: account.building || '',
        apartment: account.apartment || '',
        address: account.address || '',
        avatar: account.avatar || '',
        verified: !!account.verified,
        passwordSalt: account.passwordSalt,
        passwordHash: account.passwordHash,
        createdAt: account.createdAt || new Date().toISOString(),
        lastFloor: account.lastFloor != null ? account.lastFloor : null,
        orders: Array.isArray(account.orders) ? account.orders : []
      };
    });
    state.sessionId = readText(STORE_KEYS.session, '');
    if (!state.accounts.some(function (account) { return account.id === state.sessionId; })) {
      state.sessionId = '';
    }
  }

  function init() {
    readInitialState();
    captureRefs();
    EN_TITLE = document.title;
    var meta = document.querySelector('meta[name="description"]');
    EN_DESCRIPTION = (document.body.dataset.descriptionEn || (meta ? meta.getAttribute('content') : '')) || '';
    AR_TITLE = document.body.dataset.titleAr || AR.page_title;
    AR_DESCRIPTION = document.body.dataset.descriptionAr ||
      'نالام تصمم وتنفذ مطابخ ودريسينج روم وأثاثاً مخصصاً في القاهرة الجديدة بخامات معتمدة وتركيب احترافي وضمان 5 سنوات. توصيل ثابت 5,000 جنيه في القاهرة والجيزة.';
    $$('[data-i18n]').forEach(function (node) {
      node.dataset.i18nEn = node.innerHTML;
    });
    var year = String(new Date().getFullYear());
    if (refs.footerYear) refs.footerYear.textContent = year;

    bindEvents();
    switchAuthTab('signin', false);
    applyLanguage(state.lang, false);
    updateBadges(false, false);
    updateAccountLabel();
    initReveal();
    initJourney();
    initScrollEffects();
    prefillCheckout();
    updatePasswordMeter();
    if (currentAccount()) renderProfile();
    if (state.pendingCheckout) showAuthBanner(t('auth_banner'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ======================================================================
     Account Hub Dashboard — account.html specific logic
     ====================================================================== */

  /**
   * Sync the guest/member visibility and populate the hub when signed in.
   * Called on init and after any sign-in / sign-out event.
   */
  function syncAccountHubPage() {
    var guestEl  = document.getElementById('accountHubGuest');
    var memberEl = document.getElementById('accountHubMember');
    if (!guestEl && !memberEl) return; // Not on account.html

    var account = currentAccount();

    if (account) {
      if (guestEl) guestEl.hidden = true;
      if (memberEl) memberEl.hidden = false;
      populateAccountHub(account);
    } else {
      if (guestEl) guestEl.hidden = false;
      if (memberEl) memberEl.hidden = true;
    }
  }

  /** Fill all hub fields from the account record. */
  function populateAccountHub(account) {
    if (!account) return;

    /* Avatar */
    var avatarEl = document.getElementById('hubAvatarPreview');
    if (avatarEl) {
      if (account.avatar) {
        avatarEl.innerHTML = '<img src="' + esc(account.avatar) + '" alt="' + esc(account.name) + '" style="width:100%;height:100%;object-fit:cover;">';
      } else {
        var parts = (account.name || 'NL').trim().split(/\s+/);
        var initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
        avatarEl.textContent = initials;
      }
    }
    var removeBtn = document.getElementById('hubRemoveAvatarBtn');
    if (removeBtn) removeBtn.hidden = !account.avatar;

    /* Identity summary */
    var nameEl = document.getElementById('hubDisplayName');
    if (nameEl) nameEl.textContent = account.name || '';

    var emailEl = document.getElementById('hubDisplayEmail');
    if (emailEl) emailEl.textContent = account.email || '';

    var verifiedBadge = document.getElementById('hubVerifiedBadge');
    if (verifiedBadge) {
      verifiedBadge.textContent = account.verified ? t('profile_verified') : t('profile_unverified');
      verifiedBadge.classList.toggle('unverified', !account.verified);
    }

    var emailVerBadge = document.getElementById('hubEmailVerifiedBadge');
    if (emailVerBadge) {
      emailVerBadge.textContent = account.verified ? ('✓ ' + t('profile_verified')) : t('profile_unverified');
      emailVerBadge.classList.toggle('unverified', !account.verified);
    }

    /* Stats */
    var statCart   = document.getElementById('hubStatCart');
    var statWish   = document.getElementById('hubStatWish');
    var statOrders = document.getElementById('hubStatOrders');
    if (statCart)   statCart.textContent   = String(cartQuantity());
    if (statWish)   statWish.textContent   = String(state.wishlist.length);
    if (statOrders) statOrders.textContent = String(Array.isArray(account.orders) ? account.orders.length : 0);

    /* Header avatar pill sync */
    $$('[data-account-avatar]').forEach(function (avatarNode) {
      if (account.avatar) {
        var firstName = (account.name || '').trim().split(/\s+/)[0];
        avatarNode.innerHTML = '<img src="' + esc(account.avatar) + '" alt="' + esc(firstName) + '" style="width:100%;height:100%;object-fit:cover;">';
      } else {
        var parts2 = (account.name || 'N').trim().split(/\s+/);
        var init2 = (parts2[0][0] + (parts2[1] ? parts2[1][0] : '')).toUpperCase();
        avatarNode.textContent = init2;
      }
    });

    /* Form fields */
    var hubFullName = document.getElementById('hubFullName');
    if (hubFullName) hubFullName.value = account.name || '';

    var hubPhone = document.getElementById('hubPhone');
    if (hubPhone) hubPhone.value = account.phone || '';

    var hubEmail = document.getElementById('hubEmail');
    if (hubEmail) hubEmail.value = account.email || '';

    var hubGov = document.getElementById('hubGov');
    if (hubGov) hubGov.value = account.governorate || '';

    var hubCity = document.getElementById('hubCity');
    if (hubCity) hubCity.value = account.city || '';

    var hubStreet = document.getElementById('hubStreet');
    if (hubStreet) hubStreet.value = account.street || (account.address || '');

    var hubBuilding = document.getElementById('hubBuilding');
    if (hubBuilding) hubBuilding.value = account.building || '';

    var hubFloor = document.getElementById('hubFloor');
    if (hubFloor && account.lastFloor != null) hubFloor.value = String(account.lastFloor);

    var hubApartment = document.getElementById('hubApartment');
    if (hubApartment) hubApartment.value = account.apartment || '';
  }

  /**
   * Handle the hub avatar upload: compress → canvas → save → sync.
   */
  function handleHubAvatarUpload(event) {
    var input = event.target;
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    compressImage(file, 256, 0.85).then(function (dataUrl) {
      var account = currentAccount();
      if (!account) return;
      account.avatar = dataUrl;
      account.avatarUrl = dataUrl; // keep avatarUrl in sync for header pill
      saveAccounts();
      populateAccountHub(account);
      updateAccountLabel();
      showToast(t('avatar_saved'));
    }).catch(function () {
      showToast(t('avatar_failed'));
    });
    input.value = '';
  }

  /** Handle hub avatar removal. */
  function handleHubAvatarRemove() {
    var account = currentAccount();
    if (!account) return;
    account.avatar    = '';
    account.avatarUrl = '';
    saveAccounts();
    populateAccountHub(account);
    updateAccountLabel();
    showToast(t('avatar_removed'));
  }

  /** Hub sign-out button on account.html */
  function handleHubSignOut() {
    state.sessionId = '';
    state.pendingVerify = null;
    state.hubTab = 'profile';
    try { window.localStorage.removeItem(STORE_KEYS.session); } catch (e) { /* ignore */ }
    updateAccountLabel();
    syncAccountHubPage();
    showToast(t('signed_out'));
  }

  /** Validate & save hub profile form. */
  function handleHubSave(event) {
    event.preventDefault();
    var account = currentAccount();
    if (!account) return;

    /* Clear previous errors */
    ['hubFullName','hubPhone','hubGov','hubCity','hubStreet','hubBuilding','hubFloor','hubApartment'].forEach(function (id) {
      var errEl = document.getElementById('err-' + id);
      var inputEl = document.getElementById(id);
      if (errEl) errEl.textContent = '';
      if (inputEl) inputEl.classList.remove('invalid');
    });

    var fullName  = (document.getElementById('hubFullName')  || {value:''}).value.trim();
    var phone     = (document.getElementById('hubPhone')     || {value:''}).value.trim();
    var gov       = (document.getElementById('hubGov')       || {value:''}).value;
    var city      = (document.getElementById('hubCity')      || {value:''}).value.trim();
    var street    = (document.getElementById('hubStreet')    || {value:''}).value.trim();
    var building  = (document.getElementById('hubBuilding')  || {value:''}).value.trim();
    var floor     = (document.getElementById('hubFloor')     || {value:''}).value;
    var apartment = (document.getElementById('hubApartment') || {value:''}).value.trim();

    var valid = true;

    /* Validate full name */
    if (!isName(fullName)) {
      var errName = document.getElementById('err-hubFullName');
      var inpName = document.getElementById('hubFullName');
      if (errName) errName.textContent = t('err_name');
      if (inpName) inpName.classList.add('invalid');
      valid = false;
    }

    /* Validate phone (required) */
    if (!phone || !isEgyptianPhone(phone)) {
      var errPhone = document.getElementById('err-hubPhone');
      var inpPhone = document.getElementById('hubPhone');
      if (errPhone) errPhone.textContent = t('err_phone');
      if (inpPhone) inpPhone.classList.add('invalid');
      valid = false;
    }

    if (!valid) return;

    /* Persist to account */
    var nameParts  = fullName.split(/\s+/);
    account.name       = fullName;
    account.firstName  = nameParts[0] || '';
    account.lastName   = nameParts.slice(1).join(' ');
    account.phone      = normalizePhone(phone);
    account.governorate = gov;
    account.city       = city;
    account.street     = street;
    account.building   = building;
    account.apartment  = apartment;
    account.address    = [street, building, city].filter(Boolean).join(', ');
    if (floor) account.lastFloor = floor;

    saveAccounts();
    prefillCheckout();
    updateAccountLabel();
    populateAccountHub(account);

    /* Bilingual toast */
    var msg = state.lang === 'ar' ? 'تم تحديث بيانات الحساب' : 'Profile details updated';
    showToast(msg);
  }

  /** Wire up all hub-page events (called after DOM ready). */
  function initAccountHubPage() {
    var avatarInput   = document.getElementById('hubAvatarInput');
    var removeBtn     = document.getElementById('hubRemoveAvatarBtn');
    var signoutBtn    = document.getElementById('hubSignoutBtn');
    var editForm      = document.getElementById('hubEditForm');

    if (avatarInput)  avatarInput.addEventListener('change',  handleHubAvatarUpload);
    if (removeBtn)    removeBtn.addEventListener('click',     handleHubAvatarRemove);
    if (signoutBtn)   signoutBtn.addEventListener('click',    handleHubSignOut);
    if (editForm)     editForm.addEventListener('submit',     handleHubSave);

    /* Initial render */
    syncAccountHubPage();
  }

  /* Run hub init after the global init() completes */
  (function () {
    function runHubInit() {
      /* Only wire up if we're on the account page */
      if (!document.getElementById('accountHubGuest') && !document.getElementById('accountHubMember')) return;
      initAccountHubPage();
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runHubInit);
    } else {
      runHubInit();
    }
  }());

  /* ------------------------------------------------------------------------
     Payment Hub Page (payment.html)
     ------------------------------------------------------------------------ */

  function getPaymentStorageKey() {
    var account = currentAccount();
    return 'nalam_payment_hub_v1:' + (account && account.id ? account.id : 'guest');
  }

  function loadPaymentState() {
    var saved = readJSON(getPaymentStorageKey(), null);
    if (!saved || typeof saved !== 'object') {
      return {
        method: 'InstaPay',
        step: 1,
        ref: '',
        amount: '',
        messages: []
      };
    }
    return {
      method: saved.method === 'Mobile Wallet' ? 'Mobile Wallet' : 'InstaPay',
      step: Math.min(4, Math.max(1, Number(saved.step) || 1)),
      ref: typeof saved.ref === 'string' ? saved.ref : '',
      amount: saved.amount !== undefined && saved.amount !== null ? String(saved.amount) : '',
      messages: Array.isArray(saved.messages) ? saved.messages : []
    };
  }

  function savePaymentState(payState) {
    writeJSON(getPaymentStorageKey(), payState);
  }

  function formatChatTime(ts) {
    try {
      return new Date(ts || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  function initPaymentHubPage() {
    var instaPanel = document.getElementById('payHubInstaPanel');
    var walletPanel = document.getElementById('payHubWalletPanel');
    var transferForm = document.getElementById('payTransferForm');
    var refInput = document.getElementById('payTransferRef');
    var amountInput = document.getElementById('payTransferAmount');
    var statusText = document.getElementById('payStatusText');
    var progressFill = document.getElementById('payProgressFill');
    var chatLocked = document.getElementById('payChatLocked');
    var chatUnlocked = document.getElementById('payChatUnlocked');
    var chatMessages = document.getElementById('payChatMessages');
    var chatForm = document.getElementById('payChatForm');
    var chatSender = document.getElementById('payChatSender');
    var chatInput = document.getElementById('payChatInput');

    if (!instaPanel && !transferForm && !progressFill) return;

    var payState = loadPaymentState();

    var STEP_META = {
      1: { width: '25%', label: 'Step 1 of 4 — Awaiting Your Transfer' },
      2: { width: '33%', label: 'Step 2 of 4 — Transfer Sent' },
      3: { width: '66%', label: 'Step 3 of 4 — Admin Review' },
      4: { width: '100%', label: 'Step 4 of 4 — Payment Confirmed by Admin \u2713' }
    };

    function renderMethod(method) {
      payState.method = method === 'Mobile Wallet' ? 'Mobile Wallet' : 'InstaPay';
      $$('[data-pay-hub-btn]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-pay-hub-btn') === payState.method);
      });
      if (instaPanel) instaPanel.style.display = payState.method === 'InstaPay' ? '' : 'none';
      if (walletPanel) walletPanel.style.display = payState.method === 'Mobile Wallet' ? '' : 'none';
    }

    function renderChatMessages() {
      if (!chatMessages) return;
      chatMessages.innerHTML = '';
      payState.messages.forEach(function (msg) {
        var bubble = document.createElement('div');
        var role = msg.sender === 'admin' ? 'admin' : 'client';
        bubble.className = 'chat-bubble ' + role;

        var body = document.createElement('span');
        body.textContent = msg.text || '';
        bubble.appendChild(body);

        var meta = document.createElement('span');
        meta.className = 'chat-meta';
        var who = role === 'admin' ? 'Nalam Admin' : 'Client';
        meta.textContent = who + (msg.time ? ' \u2022 ' + msg.time : '');
        bubble.appendChild(meta);

        chatMessages.appendChild(bubble);
      });
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function renderProgress(step) {
      var clamped = Math.min(4, Math.max(1, Number(step) || 1));
      payState.step = clamped;
      var info = STEP_META[clamped];

      if (progressFill) progressFill.style.width = info.width;
      if (statusText) statusText.textContent = info.label;

      $$('[data-pay-step]').forEach(function (el) {
        var num = Number(el.getAttribute('data-pay-step'));
        el.classList.remove('current', 'completed', 'done');
        if (clamped === 4) {
          el.classList.add('completed');
        } else if (num < clamped) {
          el.classList.add('completed');
        } else if (num === clamped) {
          el.classList.add('current');
        }
      });

      var isConfirmed = clamped >= 4;
      if (chatLocked) chatLocked.style.display = isConfirmed ? 'none' : '';
      if (chatUnlocked) chatUnlocked.style.display = isConfirmed ? '' : 'none';

      if (isConfirmed && payState.messages.length === 0) {
        payState.messages.push({
          sender: 'admin',
          text: 'Payment confirmed! Welcome to Nalam Engineering follow-up. Share your preferred site measurement date, floor access notes, or finish preferences here.',
          time: formatChatTime(Date.now())
        });
        savePaymentState(payState);
      }

      if (isConfirmed) {
        renderChatMessages();
      }
    }

    /* Payment Method Toggle */
    $$('[data-pay-hub-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderMethod(btn.getAttribute('data-pay-hub-btn'));
        savePaymentState(payState);
      });
    });

    /* Copy Handle / Wallet Number */
    $$('[data-copy-text]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-text');
        if (text) copyText(text);
      });
    });

    /* Transfer Reference Form */
    if (refInput && payState.ref) refInput.value = payState.ref;
    if (amountInput && payState.amount) amountInput.value = payState.amount;

    if (transferForm) {
      transferForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var refVal = refInput ? refInput.value.trim() : '';
        var amountVal = amountInput ? amountInput.value.trim() : '';
        if (!refVal) {
          if (refInput) refInput.focus();
          showToast('Please enter your transfer reference or sender phone.');
          return;
        }
        payState.ref = refVal;
        payState.amount = amountVal;
        if (payState.step < 2) payState.step = 2;
        savePaymentState(payState);
        renderProgress(payState.step);
        showToast('Transfer reference submitted for admin review.');
      });
    }

    /* Admin Verification Buttons */
    $$('[data-admin-set-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextStep = Number(btn.getAttribute('data-admin-set-step'));
        if (!nextStep) return;
        renderProgress(nextStep);
        savePaymentState(payState);
        showToast(STEP_META[payState.step].label);
      });
    });

    /* Unlocked Follow-Up Chat */
    if (chatForm) {
      chatForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var text = chatInput ? chatInput.value.trim() : '';
        if (!text) return;
        var sender = chatSender && chatSender.value === 'admin' ? 'admin' : 'client';
        payState.messages.push({
          sender: sender,
          text: text,
          time: formatChatTime(Date.now())
        });
        savePaymentState(payState);
        renderChatMessages();
        if (chatInput) chatInput.value = '';
      });
    }

    renderMethod(payState.method);
    renderProgress(payState.step);
  }

  (function () {
    function runPaymentInit() {
      initPaymentHubPage();
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runPaymentInit);
    } else {
      runPaymentInit();
    }
  }());
})();





