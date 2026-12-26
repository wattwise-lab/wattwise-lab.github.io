// Render after translation so the original policy text cannot be restored by a legacy pack.
const copy = {
  en: [
    'The calculators are free and require no account. We are applying for Google AdSense. See our privacy policy for advertising choices.',
    'Cloudflare Web Analytics counts page views without cookies. Some tools count actions such as exports, with language and entry source. These counts exclude calculation inputs. Email providers process messages sent to the contact address above.',
    'On eligible home pages, Google AdSense manages consent. Google and its partners may receive your IP address, page URL and browser information. When ads run, they may use cookies or similar identifiers to measure ads and personalize them based on visits here and on other sites.',
    'In the EEA, UK and Switzerland, choose consent, refusal or individual options in the Google message. To change or withdraw consent, reopen privacy and cookie settings on the home page. You can also block cookies in your browser. Calculators work if you decline.',
    'How Google uses data',
    'Personalized ad settings',
  ],
  'zh-CN': [
    '计算器免费，无需注册。我们正在申请加入 Google AdSense，广告相关选择见隐私政策。',
    'Cloudflare Web Analytics 不使用 Cookie 统计页面浏览量。部分工具还会统计导出等操作次数、界面语言和入口来源，不包含计算输入。发往上方联系地址的邮件由邮件服务商处理。',
    '在符合条件的首页，Google AdSense 负责征求同意。Google 和合作伙伴可能接收 IP 地址、页面网址和浏览器信息。投放广告时，他们可能使用 Cookie 或类似标识符衡量广告效果，并根据你在本站及其他网站的访问记录展示个性化广告。',
    '在欧洲经济区、英国和瑞士，你可以在 Google 提示中同意、拒绝或逐项管理。要更改或撤回同意，可从首页的隐私和 Cookie 设置重新打开提示。你也可以在浏览器中阻止 Cookie。拒绝不影响计算器使用。',
    'Google 如何使用数据',
    '个性化广告设置',
  ],
  hi: [
    'कैलकुलेटर मुफ़्त हैं और खाते की ज़रूरत नहीं है। हमने Google AdSense के लिए आवेदन की प्रक्रिया शुरू की है। विज्ञापन के विकल्प गोपनीयता नीति में हैं।',
    'Cloudflare Web Analytics बिना कुकी के पेज व्यू गिनता है। कुछ टूल निर्यात जैसी कार्रवाइयाँ, भाषा और आने का स्रोत दर्ज करते हैं। गणना के इनपुट इनमें शामिल नहीं हैं। ईमेल प्रदाता आपके संदेश संसाधित करते हैं।',
    'चुनिंदा होम पेज पर Google AdSense सहमति माँगता है। Google और उसके साझेदार आपका आईपी पता, पेज का यूआरएल और ब्राउज़र की जानकारी पा सकते हैं। विज्ञापन चलने पर वे कुकी या ऐसे ही पहचानकर्ताओं से असर माप सकते हैं और इस या अन्य साइट पर आपकी विज़िट के आधार पर विज्ञापन दिखा सकते हैं।',
    'ईईए, ब्रिटेन और स्विट्ज़रलैंड में Google के संदेश में स्वीकार करें, मना करें या विकल्प चुनें। सहमति बदलने या वापस लेने के लिए होम पेज की गोपनीयता और कुकी सेटिंग खोलें। ब्राउज़र में कुकी रोक सकते हैं। इनकार करने पर भी गणना कर सकते हैं।',
    'Google डेटा कैसे इस्तेमाल करता है',
    'व्यक्तिगत विज्ञापन सेटिंग',
  ],
  es: [
    'Las calculadoras son gratuitas y no requieren cuenta. Estamos solicitando acceso a Google AdSense. Consulta las opciones de anuncios en la política de privacidad.',
    'Cloudflare Web Analytics cuenta las páginas vistas sin cookies. Algunas herramientas registran acciones como exportaciones, idioma y origen de la visita, sin los valores introducidos. Los proveedores de correo procesan tus mensajes.',
    'En determinadas páginas de inicio, Google AdSense gestiona el consentimiento. Google y sus socios pueden recibir la dirección IP, la URL y datos del navegador. Al mostrar anuncios pueden usar cookies u otros identificadores para medirlos y personalizarlos según tus visitas a este y otros sitios.',
    'En el EEE, el Reino Unido y Suiza puedes aceptar, rechazar o gestionar opciones en el aviso de Google. Para cambiar o retirar tu consentimiento, abre los ajustes de privacidad y cookies en el inicio. Puedes bloquear cookies en el navegador. Las calculadoras funcionan aunque rechaces.',
    'Cómo usa Google los datos',
    'Ajustes de anuncios personalizados',
  ],
  ar: [
    'الحاسبات مجانية ولا تحتاج إلى حساب. نعمل على طلب الانضمام إلى Google AdSense. تجد خيارات الإعلانات في سياسة الخصوصية.',
    'تحصي Cloudflare Web Analytics مشاهدات الصفحات بلا ملفات تعريف ارتباط. تسجل بعض الأدوات عدد عمليات مثل التصدير واللغة ومصدر الزيارة دون مدخلات الحساب. يعالج مزودو البريد رسائلك.',
    'تدير Google AdSense الموافقة في صفحات رئيسية محددة. قد تتلقى Google وشركاؤها عنوان IP ورابط الصفحة وبيانات المتصفح. عند عرض الإعلانات قد تُستخدم ملفات تعريف الارتباط أو معرّفات مماثلة لقياس الأداء وتخصيص الإعلانات وفق زياراتك لهذا الموقع ومواقع أخرى.',
    'في المنطقة الاقتصادية الأوروبية والمملكة المتحدة وسويسرا يمكنك الموافقة أو الرفض أو إدارة الخيارات في رسالة Google. لتغيير الموافقة أو سحبها افتح إعدادات الخصوصية وملفات تعريف الارتباط في الصفحة الرئيسية. يمكنك حظرها في المتصفح. تعمل الحاسبات حتى إذا رفضت.',
    'كيف تستخدم Google البيانات',
    'إعدادات الإعلانات المخصصة',
  ],
  fr: [
    'Les calculatrices sont gratuites et accessibles sans compte. Notre demande Google AdSense est en cours. La politique de confidentialité présente vos choix publicitaires.',
    'Cloudflare Web Analytics compte les pages vues sans cookies. Certains outils comptent les actions comme les exports, avec la langue et la provenance, sans les données saisies. Les services de messagerie traitent vos courriels.',
    'Sur certaines pages d’accueil, Google AdSense recueille votre consentement. Google et ses partenaires peuvent recevoir votre adresse IP, l’URL et des informations sur votre navigateur. Lors de la diffusion, ils peuvent utiliser des cookies ou identifiants similaires pour mesurer et personnaliser les annonces selon vos visites ici et sur d’autres sites.',
    'Dans l’EEE, au Royaume-Uni et en Suisse, vous pouvez accepter, refuser ou gérer vos choix dans le message Google. Pour les modifier ou retirer votre accord, ouvrez les paramètres de confidentialité et de cookies sur l’accueil. Vous pouvez bloquer les cookies dans le navigateur. Les calculatrices restent accessibles en cas de refus.',
    'Utilisation des données par Google',
    'Paramètres des annonces personnalisées',
  ],
  bn: [
    'ক্যালকুলেটর বিনামূল্যে ব্যবহার করা যায়, অ্যাকাউন্ট লাগে না। আমরা Google AdSense-এর জন্য আবেদন করছি। বিজ্ঞাপনের বিকল্প গোপনীয়তা নীতিতে আছে।',
    'Cloudflare Web Analytics কুকি ছাড়াই পৃষ্ঠা দেখার সংখ্যা গোনে। কিছু টুল রপ্তানির মতো কাজের সংখ্যা, ভাষা ও ভিজিটের উৎস নথিভুক্ত করে। হিসাবের ইনপুট এতে থাকে না। ইমেল সেবাদাতারা আপনার বার্তা প্রক্রিয়া করে।',
    'নির্বাচিত হোম পৃষ্ঠায় Google AdSense সম্মতি চায়। Google ও তার সহযোগীরা আপনার আইপি ঠিকানা, পৃষ্ঠার ইউআরএল ও ব্রাউজারের তথ্য পেতে পারে। বিজ্ঞাপন চালু হলে তারা কুকি বা অনুরূপ শনাক্তকারী দিয়ে ফলাফল মাপতে এবং এই ও অন্যান্য সাইটে আপনার ভিজিট অনুযায়ী বিজ্ঞাপন দেখাতে পারে।',
    'ইইএ, যুক্তরাজ্য ও সুইজারল্যান্ডে Google-এর বার্তায় সম্মতি দিন, প্রত্যাখ্যান করুন বা বিকল্প বাছুন। সম্মতি বদলাতে বা প্রত্যাহার করতে হোম পৃষ্ঠার গোপনীয়তা ও কুকি সেটিংস খুলুন। ব্রাউজারে কুকি আটকাতেও পারেন। সম্মতি না দিলেও হিসাব করা যায়।',
    'Google কীভাবে ডেটা ব্যবহার করে',
    'ব্যক্তিগত বিজ্ঞাপনের সেটিংস',
  ],
  pt: [
    'As calculadoras são gratuitas e dispensam cadastro. Estamos solicitando acesso ao Google AdSense. Veja as opções de anúncios na política de privacidade.',
    'O Cloudflare Web Analytics conta visualizações sem cookies. Algumas ferramentas registram ações como exportações, idioma e origem da visita, sem os valores digitados. Os provedores de e-mail processam suas mensagens.',
    'Em determinadas páginas iniciais, o Google AdSense gerencia o consentimento. O Google e seus parceiros podem receber seu endereço IP, a URL e dados do navegador. Ao exibir anúncios, podem usar cookies ou identificadores semelhantes para medir resultados e personalizar anúncios conforme suas visitas a este e a outros sites.',
    'No EEE, Reino Unido e Suíça, você pode aceitar, recusar ou gerenciar opções na mensagem do Google. Para alterar ou retirar o consentimento, abra as configurações de privacidade e cookies na página inicial. Você pode bloquear cookies no navegador. As calculadoras funcionam mesmo se você recusar.',
    'Como o Google usa dados',
    'Configurações de anúncios personalizados',
  ],
  id: [
    'Kalkulator gratis tanpa akun. Kami sedang mengajukan permohonan Google AdSense. Pilihan iklan dijelaskan di kebijakan privasi.',
    'Cloudflare Web Analytics menghitung tayangan halaman tanpa cookie. Beberapa alat mencatat jumlah tindakan seperti ekspor, bahasa dan asal kunjungan tanpa nilai masukan. Penyedia email memproses pesan Anda.',
    'Di beranda tertentu, Google AdSense mengelola persetujuan. Google dan mitranya dapat menerima alamat IP, URL halaman dan informasi peramban. Saat iklan ditampilkan, cookie atau pengenal serupa dapat digunakan untuk mengukur kinerja dan menyesuaikan iklan berdasarkan kunjungan ke situs ini dan situs lain.',
    'Di EEA, Inggris Raya dan Swiss, Anda dapat menyetujui, menolak atau mengelola pilihan pada pesan Google. Buka pengaturan privasi dan cookie di beranda untuk mengubah atau menarik persetujuan. Anda juga dapat memblokir cookie di peramban. Kalkulator tetap berfungsi jika Anda menolak.',
    'Cara Google menggunakan data',
    'Setelan iklan yang dipersonalisasi',
  ],
  ur: [
    'کیلکولیٹر مفت ہیں اور اکاؤنٹ کی ضرورت نہیں۔ ہم Google AdSense کے لیے درخواست دے رہے ہیں۔ اشتہارات کے اختیارات رازداری کی پالیسی میں ہیں۔',
    'Cloudflare Web Analytics کوکیز کے بغیر صفحات کے مشاہدات گنتا ہے۔ بعض ٹولز برآمد جیسے کاموں کی تعداد، زبان اور آمد کا ذریعہ درج کرتے ہیں، حساب کے اعداد شامل نہیں ہوتے۔ ای میل فراہم کنندگان آپ کے پیغامات پر کارروائی کرتے ہیں۔',
    'منتخب ابتدائی صفحات پر Google AdSense رضامندی طلب کرتا ہے۔ Google اور اس کے شراکت داروں کو آپ کا آئی پی پتہ، صفحے کا یو آر ایل اور براؤزر کی معلومات مل سکتی ہیں۔ اشتہارات چلنے پر کوکیز یا ملتے جلتے شناختی ذرائع سے کارکردگی جانچی جا سکتی ہے اور یہاں اور دوسری سائٹس کے دوروں کے مطابق اشتہارات دکھائے جا سکتے ہیں۔',
    'یورپی اقتصادی علاقے، برطانیہ اور سوئٹزرلینڈ میں Google کے پیغام میں اجازت دیں، انکار کریں یا اختیارات منتخب کریں۔ رضامندی بدلنے یا واپس لینے کے لیے ابتدائی صفحے پر رازداری اور کوکیز کی ترتیبات کھولیں۔ براؤزر میں بھی کوکیز روک سکتے ہیں۔ انکار کے بعد بھی حساب لگا سکتے ہیں۔',
    'Google ڈیٹا کیسے استعمال کرتا ہے',
    'ذاتی اشتہارات کی ترتیبات',
  ],
  ru: [
    'Калькуляторы бесплатны и доступны без регистрации. Мы подаём заявку в Google AdSense. Настройки рекламы описаны в политике конфиденциальности.',
    'Cloudflare Web Analytics подсчитывает просмотры без файлов cookie. Некоторые инструменты учитывают действия, например экспорт, язык и источник перехода. Введённые значения в статистику не попадают. Почтовые службы обрабатывают ваши письма.',
    'На некоторых главных страницах Google AdSense запрашивает согласие. Google и партнёры могут получать IP-адрес, URL страницы и сведения о браузере. При показе рекламы они могут использовать cookie и подобные идентификаторы для оценки эффективности и подбора объявлений с учётом посещений этого и других сайтов.',
    'В ЕЭЗ, Великобритании и Швейцарии в сообщении Google можно согласиться, отказаться или выбрать параметры. Чтобы изменить или отозвать согласие, откройте настройки конфиденциальности и cookie на главной странице. Cookie можно заблокировать в браузере. При отказе калькуляторы продолжат работать.',
    'Как Google использует данные',
    'Настройки персонализированной рекламы',
  ],
  de: [
    'Die Rechner sind kostenlos und ohne Konto nutzbar. Wir beantragen die Teilnahme an Google AdSense. Die Datenschutzerklärung erläutert Ihre Werbeoptionen.',
    'Cloudflare Web Analytics zählt Seitenaufrufe ohne Cookies. Einige Werkzeuge zählen Aktionen wie Exporte und erfassen Sprache und Zugriffsquelle. Eingabewerte sind davon ausgenommen. Mailanbieter verarbeiten Ihre Nachrichten.',
    'Auf ausgewählten Startseiten holt Google AdSense Ihre Einwilligung ein. Google und Partner können IP-Adresse, Seiten-URL und Browserdaten erhalten. Bei der Anzeigenschaltung können Cookies oder ähnliche Kennungen zur Erfolgsmessung und zur Personalisierung anhand Ihrer Besuche auf dieser und anderen Websites dienen.',
    'Im EWR, in Großbritannien und in der Schweiz können Sie im Google-Dialog zustimmen, ablehnen oder Optionen verwalten. Zum Ändern oder Widerrufen öffnen Sie auf der Startseite die Datenschutz- und Cookie-Einstellungen. Sie können Cookies im Browser blockieren. Die Rechner funktionieren auch bei Ablehnung.',
    'Datennutzung durch Google',
    'Einstellungen für personalisierte Werbung',
  ],
  ja: [
    '計算機は無料で、アカウントは不要です。現在 Google AdSense に申請中です。広告に関する選択肢はプライバシーポリシーをご覧ください。',
    'Cloudflare Web Analytics は Cookie を使わずにページの閲覧数を集計します。一部のツールでは、エクスポートなどの操作回数、言語、流入元も記録します。計算の入力値は含みません。お問い合わせのメールはメール事業者が処理します。',
    '対象のホームページでは Google AdSense が同意を求めます。Google とパートナーは IP アドレス、ページの URL、ブラウザ情報を受け取る場合があります。広告配信時には Cookie などの識別子を使って効果を測定し、当サイトや他のサイトへの訪問履歴に応じて広告を表示する場合があります。',
    '欧州経済領域、英国、スイスでは、Google のメッセージで同意、拒否、個別設定を選べます。変更や撤回はホームページのプライバシーと Cookie の設定から行えます。ブラウザで Cookie をブロックすることもできます。拒否しても計算機を利用できます。',
    'Google のデータ利用方法',
    'パーソナライズド広告の設定',
  ],
  mr: [
    'कॅल्क्युलेटर मोफत आहेत आणि खाते लागत नाही. आम्ही Google AdSense साठी अर्ज करत आहोत. जाहिरातींचे पर्याय गोपनीयता धोरणात आहेत.',
    'Cloudflare Web Analytics कुकी न वापरता पृष्ठदृश्ये मोजते. काही साधने निर्यातीसारख्या कृतींची संख्या, भाषा आणि भेटीचा स्रोत नोंदवतात. गणनेसाठी दिलेली मूल्ये यात नसतात. ईमेल सेवा तुमचे संदेश हाताळतात.',
    'निवडक मुख्यपृष्ठांवर Google AdSense संमती मागते. Google व त्याच्या भागीदारांना आयपी पत्ता, पृष्ठाची URL आणि ब्राउझरची माहिती मिळू शकते. जाहिराती दाखवताना कुकी किंवा तत्सम ओळखचिन्हांनी त्यांचा परिणाम मोजता येतो आणि या व इतर साइटवरील भेटींनुसार त्या वैयक्तिक करता येतात.',
    'ईईए, ब्रिटन आणि स्वित्झर्लंडमध्ये Google च्या संदेशात संमती द्या, नकार द्या किंवा पर्याय निवडा. संमती बदलण्यासाठी किंवा मागे घेण्यासाठी मुख्यपृष्ठावरील गोपनीयता व कुकी सेटिंग्ज उघडा. ब्राउझरमध्ये कुकी थांबवू शकता. नकार दिला तरी गणना करता येते.',
    'Google डेटा कसा वापरते',
    'वैयक्तिक जाहिरात सेटिंग्ज',
  ],
  vi: [
    'Các máy tính đều miễn phí và không cần tài khoản. Chúng tôi đang đăng ký Google AdSense. Xem lựa chọn quảng cáo trong chính sách quyền riêng tư.',
    'Cloudflare Web Analytics đếm lượt xem trang mà không dùng cookie. Một số công cụ ghi số lần thao tác như xuất tệp, ngôn ngữ và nguồn truy cập, không kèm giá trị nhập. Nhà cung cấp email xử lý thư của bạn.',
    'Trên một số trang chủ, Google AdSense quản lý sự đồng ý. Google và đối tác có thể nhận địa chỉ IP, URL trang và dữ liệu trình duyệt. Khi phân phối quảng cáo, họ có thể dùng cookie hoặc mã tương tự để đo hiệu quả và cá nhân hóa dựa trên lượt truy cập trang này và các trang khác.',
    'Tại EEA, Vương quốc Anh và Thụy Sĩ, bạn có thể đồng ý, từ chối hoặc quản lý tùy chọn trong thông báo của Google. Để thay đổi hoặc rút lại sự đồng ý, hãy mở cài đặt quyền riêng tư và cookie ở trang chủ. Bạn có thể chặn cookie trong trình duyệt. Máy tính vẫn hoạt động nếu bạn từ chối.',
    'Cách Google sử dụng dữ liệu',
    'Cài đặt quảng cáo cá nhân hóa',
  ],
  te: [
    'కాలిక్యులేటర్లు ఉచితం. ఖాతా అవసరం లేదు. మేము Google AdSense కోసం దరఖాస్తు చేస్తున్నాము. ప్రకటనల ఎంపికలు గోప్యతా విధానంలో ఉన్నాయి.',
    'Cloudflare Web Analytics కుకీలు లేకుండా పేజీ వీక్షణలను లెక్కిస్తుంది. కొన్ని సాధనాలు ఎగుమతి వంటి చర్యల సంఖ్య, భాష, సందర్శన మూలాన్ని నమోదు చేస్తాయి. లెక్కల కోసం ఇచ్చిన విలువలు ఇందులో ఉండవు. ఈమెయిల్ సేవలు మీ సందేశాలను ప్రాసెస్ చేస్తాయి.',
    'ఎంచుకున్న హోమ్ పేజీలలో Google AdSense సమ్మతి అడుగుతుంది. Google, దాని భాగస్వాములు మీ ఐపీ చిరునామా, పేజీ URL, బ్రౌజర్ వివరాలు పొందవచ్చు. ప్రకటనలు చూపినప్పుడు కుకీలు లేదా ఇలాంటి గుర్తింపులతో వాటి ఫలితాలను కొలిచి ఈ సైట్, ఇతర సైట్ల సందర్శనల ఆధారంగా వాటిని వ్యక్తిగతీకరించవచ్చు.',
    'ఈఈఏ, యూకే, స్విట్జర్లాండ్‌లో Google సందేశంలో అంగీకరించవచ్చు, తిరస్కరించవచ్చు లేదా ఎంపికలను నిర్వహించవచ్చు. సమ్మతిని మార్చడానికి లేదా వెనక్కి తీసుకోవడానికి హోమ్ పేజీలో గోప్యత, కుకీ సెట్టింగ్‌లు తెరవండి. బ్రౌజర్‌లో కుకీలను ఆపవచ్చు. తిరస్కరించినా లెక్కలు చేయవచ్చు.',
    'Google డేటాను ఎలా ఉపయోగిస్తుంది',
    'వ్యక్తిగత ప్రకటన సెట్టింగ్‌లు',
  ],
  tr: [
    'Hesap makineleri ücretsizdir ve hesap gerektirmez. Google AdSense için başvuruyoruz. Reklam seçeneklerini gizlilik politikasında bulabilirsiniz.',
    'Cloudflare Web Analytics çerez kullanmadan sayfa görüntülemelerini sayar. Bazı araçlar dışa aktarma gibi işlemlerin sayısını, dili ve ziyaret kaynağını kaydeder. Girilen değerler kaydedilmez. E-posta sağlayıcıları mesajlarınızı işler.',
    'Belirli ana sayfalarda Google AdSense onay ister. Google ve iş ortakları IP adresinizi, sayfa URL’sini ve tarayıcı bilgilerini alabilir. Reklam gösterildiğinde performansı ölçmek ve bu siteyle diğer sitelere ziyaretlerinize göre reklamları kişiselleştirmek için çerezler veya benzer tanımlayıcılar kullanabilirler.',
    'AEA, Birleşik Krallık ve İsviçre’de Google mesajından kabul edebilir, reddedebilir veya seçenekleri yönetebilirsiniz. Onayı değiştirmek veya geri çekmek için ana sayfadaki gizlilik ve çerez ayarlarını açın. Tarayıcıda çerezleri engelleyebilirsiniz. Reddetseniz de hesap makineleri çalışır.',
    'Google verileri nasıl kullanır',
    'Kişiselleştirilmiş reklam ayarları',
  ],
  ha: [
    'Ana amfani da kalkuleta kyauta ba tare da asusu ba. Muna neman shiga Google AdSense. Ba a saka lambar talla a shafukan Hausa.',
    'Cloudflare Web Analytics na ƙirga kallon shafi ba tare da kukis ba. Wasu kayan aiki suna ƙirga ayyuka kamar fitar da fayil, harshe da inda aka fito, ba tare da lambobin lissafi ba. Masu ba da sabis na imel suna sarrafa saƙonninka.',
    'A wasu shafukan farko na wasu harsuna, Google AdSense na neman izini. Google da abokan hulɗarsa na iya samun adireshin IP, URL da bayanin burauza. Idan ana talla, za su iya amfani da kukis ko alamomi makamantansu don auna tasiri da zaɓar talla bisa ziyara a nan da wasu shafuka.',
    'A yankin tattalin arzikin Turai, Birtaniya da Switzerland za ka iya yarda, ƙi ko zaɓar saituna a saƙon Google. Don sauya ko janye izini, buɗe saitunan sirri da kukis a shafin farko da ya nuna saƙon. Kana iya hana kukis a burauza. Ƙin yarda ba ya hana lissafi.',
    'Yadda Google ke amfani da bayanai',
    'Saitunan talla na musamman',
  ],
  sw: [
    'Vikokotoo ni vya bure na havihitaji akaunti. Tunaomba kujiunga na Google AdSense. Kurasa za Kiswahili hazina msimbo wa matangazo.',
    'Cloudflare Web Analytics huhesabu mitazamo ya kurasa bila vidakuzi. Baadhi ya zana hurekodi idadi ya vitendo kama kuhamisha faili, lugha na chanzo cha ziara bila namba ulizoingiza. Watoa huduma za barua pepe huchakata ujumbe wako.',
    'Katika baadhi ya kurasa za mwanzo za lugha nyingine, Google AdSense huomba idhini. Google na washirika wake wanaweza kupokea anwani ya IP, URL na maelezo ya kivinjari. Matangazo yakionyeshwa, wanaweza kutumia vidakuzi au vitambulishi sawa kupima matokeo na kulenga matangazo kulingana na ziara hapa na kwingineko.',
    'Katika EEA, Uingereza na Uswisi unaweza kukubali, kukataa au kudhibiti chaguo katika ujumbe wa Google. Badili au ondoa idhini kupitia mipangilio ya faragha na vidakuzi kwenye ukurasa wa mwanzo ulioonyesha ujumbe. Unaweza kuzuia vidakuzi kwenye kivinjari. Ukikataa bado unaweza kukokotoa.',
    'Jinsi Google inavyotumia data',
    'Mipangilio ya matangazo maalumu',
  ],
  pcm: [
    'You fit use di calculators free without account. We dey apply for Google AdSense. We no put advert code for Nigerian Pidgin pages.',
    'Cloudflare Web Analytics dey count page views without cookies. Some tools dey count actions like file export, language and where visitors come from. Dem no include di numbers wey you enter. Email providers dey handle your messages.',
    'For some home pages wey dey other languages, Google AdSense dey ask for permission. Google and im partners fit get your IP address, page URL and browser details. When adverts start, dem fit use cookies or similar IDs to measure results and choose adverts based on visits here and for other sites.',
    'For EEA, UK and Switzerland, you fit agree, refuse or choose options for di Google message. To change or withdraw permission, open privacy and cookie settings for di home page wey show di message. You fit block cookies for your browser. Di calculators go still work if you refuse.',
    'How Google dey use data',
    'Personal advert settings',
  ],
};

export function applyPublisherCopy($, file) {
  if (!/(?:^|\/)(?:about|privacy)\.html$/.test(file)) return;
  const locale = $('html').attr('lang');
  const [funding, analytics, ads, choices, data, settings] = copy[locale];
  const about = file.endsWith('about.html');
  const target = about ? 'The current calculators' : 'Behavioral analytics';
  const paragraph = $('main article p[data-cm-pair^="' + target + '"]');
  if (paragraph.length !== 1) throw new Error('Missing disclosure in ' + file);
  const section = paragraph
    .parent()
    .attr('data-cm-publisher-policy', '')
    .attr('data-cm-no-translate', '');
  paragraph.removeAttr('data-cm-pair').text(about ? funding : analytics);
  if (about) return;
  for (const line of [ads, choices]) section.append($('<p>').text(line));
  const links = $('<p>');
  links.append(
    $('<a href="https://policies.google.com/technologies/partner-sites" rel="noreferrer">').text(
      data,
    ),
  );
  links.append(' · ');
  links.append($('<a href="https://adssettings.google.com/" rel="noreferrer">').text(settings));
  section.append(links);
}
