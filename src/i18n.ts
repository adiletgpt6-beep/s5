import { LANGS, wedding, type Lang } from "./config";

// Порядок значений: ky, ru, kk, uz, tr, en.
const table = {
  title: ["Үйлөнүү тоюна чакыруу", "Приглашение на свадьбу", "Үйлену тойына шақыру", "To‘yga taklifnoma", "Düğün davetiyesi", "Wedding invitation"],
  coverLine: ["Үйлөнүү тоюбузга чакырабыз!", "Приглашаем вас на нашу свадьбу!", "Үйлену тойымызға шақырамыз!", "Nikoh to‘yimizga taklif qilamiz!", "Düğünümüze davet ediyoruz!", "You’re invited to our wedding!"],
  tap: ["Мөөрдү басыңыз", "Нажмите на печать", "Мөрді басыңыз", "Muhrni bosing", "Mühre dokunun", "Tap the seal"],
  skip: ["Өткөрүп жиберүү", "Пропустить", "Өткізіп жіберу", "O‘tkazib yuborish", "Atla", "Skip"],
  music: ["Музыка", "Музыка", "Әуен", "Musiqa", "Müzik", "Music"],
  language: ["Тил", "Язык", "Тіл", "Til", "Dil", "Language"],
  scroll: ["Ылдый жылдырыңыз", "Листайте вниз", "Төмен сырғытыңыз", "Pastga suring", "Aşağı kaydırın", "Scroll down"],
  hello: ["Урматтуу коноктор!", "Дорогие гости!", "Құрметті қонақтар!", "Aziz mehmonlar!", "Sevgili misafirlerimiz!", "Dear guests,"],
  invite: [
    "Жолдорубуз алтын күздө кошулду. Эми биз бир үй-бүлө болобуз. Ушул кубанычтуу күндү сиздер менен бөлүшкүбүз келет. Үйлөнүү тоюбузга чакырабыз!",
    "Наши дороги сошлись золотой осенью, и теперь мы становимся семьёй. Приглашаем вас на нашу свадьбу. Будем счастливы разделить этот день с вами!",
    "Жолдарымыз алтын күзде түйісті. Енді біз бір отбасы боламыз. Осы қуанышты күнді сіздермен бөліскіміз келеді. Үйлену тойымызға шақырамыз!",
    "Yo‘llarimiz oltin kuzda tutashdi. Endi biz bir oila bo‘lamiz. Bu quvonchli kunni siz bilan baham ko‘rmoqchimiz. To‘yimizga taklif etamiz!",
    "Yollarımız altın bir sonbaharda birleşti, şimdi aile oluyoruz. Düğünümüzde sizi de aramızda görmekten mutluluk duyarız!",
    "Our paths met one golden autumn, and now we are becoming a family. We would love to share our wedding day with you!",
  ],
  golden: ["Биздин алтын күзүбүз", "Наша золотая осень", "Біздің алтын күзіміз", "Bizning oltin kuzimiz", "Bizim altın sonbaharımız", "Our golden autumn"],
  guide: [
    "Мындан ары жолду мен көрсөтөм", "Дальше вас поведу я", "Әрі қарай жолды мен көрсетемін",
    "Bundan buyog‘iga yo‘lni men ko‘rsataman", "Buradan sonra size ben yol göstereceğim", "I’ll show you the way from here",
  ],
  left: ["Тойго чейин", "До нашей свадьбы", "Тойға дейін", "To‘ygacha", "Düğünümüze", "Until our wedding"],
  units: ["күн|саат|мүнөт|секунд", "дней|часов|минут|секунд", "күн|сағат|минут|секунд", "kun|soat|daqiqa|soniya", "gün|saat|dakika|saniye", "days|hours|minutes|seconds"],
  save: ["Календарга кошуу", "Добавить в календарь", "Күнтізбеге қосу", "Taqvimga qo‘shish", "Takvime ekle", "Add to calendar"],
  plan: ["Тойдун программасы", "Программа дня", "Той бағдарламасы", "To‘y dasturi", "Düğün programı", "The celebration"],
  events: [
    "Конокторду тосуу|Тойдун ачылышы|Майрамдык дасторкон|Каалоо-тилектер жана концерт|Той торту",
    "Сбор гостей|Начало торжества|Праздничный ужин|Поздравления и концерт|Свадебный торт",
    "Қонақтарды қарсы алу|Тойдың ашылуы|Мерекелік дастарқан|Құттықтаулар мен концерт|Той торты",
    "Mehmonlarni kutib olish|To‘y boshlanishi|Bayram dasturxoni|Tabriklar va konsert|To‘y torti",
    "Karşılama|Düğün başlangıcı|Akşam yemeği|Tebrikler ve konser|Düğün pastası",
    "Guests arrive|Celebration begins|Festive dinner|Good wishes and live music|Wedding cake",
  ],
  way: ["Тойго кеткен жол", "Дорога к празднику", "Тойға апарар жол", "To‘yga yo‘l", "Düğüne giden yol", "The way to the wedding"],
  hall: ["Тойкана", "Ресторан", "Тойхана", "To‘yxona", "Düğün salonu", "Banquet hall"],
  address: ["Бишкек, Малдыбаев көчөсү, 54/1", "Бишкек, ул. Малдыбаева, 54/1", "Бішкек, Малдыбаев көшесі, 54/1", "Bishkek, Maldibayev ko‘chasi, 54/1", "Bişkek, Maldıbayev Caddesi, 54/1", "54/1 Maldybaev St, Bishkek"],
  map: ["Картадан көрүү", "Открыть карту", "Картадан көру", "Xaritada ko‘rish", "Haritada aç", "Open map"],
  story: ["Биздин сүйүү дарагы", "Дерево нашей любви", "Махаббат ағашымыз", "Sevgimiz daraxti", "Aşkımızın ağacı", "The tree of our love"],
  grow: ["Жылдырыңыз — дарак өсөт", "Листайте, и дерево вырастет", "Сырғытыңыз — ағаш өседі", "Suring — daraxt o‘sadi", "Kaydırın, ağaç büyüsün", "Scroll to make it grow"],
  rsvp: ["Тойго келесизби?", "Вы придёте на свадьбу?", "Тойға келесіз бе?", "To‘yga kelasizmi?", "Düğünümüze gelecek misiniz?", "Will you join us?"],
  lead: ["Сураныч, жообуңузду {d} чейин билдириңиз.", "Пожалуйста, ответьте до {d}.", "Жауабыңызды {d} дейін хабарлауыңызды сұраймыз.", "Iltimos, javobingizni {d} gacha bildiring.", "Lütfen {d} tarihine kadar yanıtlayın.", "Please reply by {d}."],
  name: ["Атыңыз-жөнүңүз", "Ваше имя и фамилия", "Аты-жөніңіз", "Ism-familiyangiz", "Adınız ve soyadınız", "Your full name"],
  yes: ["Ооба, келем", "Да, приду", "Иә, келемін", "Ha, kelaman", "Evet, geleceğim", "Yes, I’ll be there"],
  no: ["Келе албайм", "Не смогу", "Келе алмаймын", "Kela olmayman", "Gelemeyeceğim", "I can’t make it"],
  count: ["Коноктордун саны", "Количество гостей", "Қонақтар саны", "Mehmonlar soni", "Kişi sayısı", "Number of guests"],
  wish: ["Каалооңуз (милдеттүү эмес)", "Пожелание (необязательно)", "Тілегіңіз (міндетті емес)", "Tilagingiz (ixtiyoriy)", "Dileğiniz (isteğe bağlı)", "Your wishes (optional)"],
  reason: ["Себеби (милдеттүү эмес)", "Причина (необязательно)", "Себебі (міндетті емес)", "Sababi (ixtiyoriy)", "Nedeni (isteğe bağlı)", "Reason (optional)"],
  send: ["Мөөр басып жөнөтүү", "Запечатать и отправить", "Мөр басып жіберу", "Muhrlab yuborish", "Mühürle ve gönder", "Seal and send"],
  needName: ["Атыңызды жазыңыз — жооп кимден экени билинсин.", "Впишите своё имя, чтобы было понятно, от кого ответ.", "Атыңызды жазыңыз — жауап кімнен екені белгілі болсын.", "Ismingizni yozing — javob kimdan ekani bilinsin.", "Yanıtın kimden geldiğini bilmemiz için adınızı yazın.", "Please enter your name so we know who is replying."],
  failed: ["Жооп сакталган жок. Кайра аракет кылыңыз.", "Ответ не сохранился. Попробуйте ещё раз.", "Жауап сақталмады. Қайта көріңіз.", "Javob saqlanmadi. Qayta urinib ko‘ring.", "Yanıt kaydedilemedi. Tekrar deneyin.", "We couldn’t save your reply. Please try again."],
  lost: ["Жеке чакыруу ачылган жок. Шилтемени текшериңиз.", "Не удалось открыть личное приглашение. Проверьте ссылку.", "Жеке шақыру ашылмады. Сілтемені тексеріңіз.", "Shaxsiy taklifnoma ochilmadi. Havolani tekshiring.", "Kişisel davetiye açılamadı. Bağlantıyı kontrol edin.", "We couldn’t open your personal invitation. Please check the link."],
  demo: ["Үлгү чакыруу: жооп эч кайда жөнөтүлбөйт.", "Это образец приглашения: ответ никуда не отправляется.", "Үлгі шақыру: жауап ешқайда жіберілмейді.", "Namuna taklifnoma: javob hech qayerga yuborilmaydi.", "Örnek davetiye: yanıt hiçbir yere gönderilmez.", "This is a sample invitation: replies are not sent anywhere."],
  thanks: ["Рахмат!", "Спасибо!", "Рақмет!", "Rahmat!", "Teşekkürler!", "Thank you!"],
  seeYou: ["Сиз менен көрүшкөнчө чыдамсыздана күтөбүз.", "С нетерпением ждём встречи с вами.", "Сізбен кездесуді асыға күтеміз.", "Siz bilan ko‘rishishni intiqlik bilan kutamiz.", "Sizinle buluşmayı sabırsızlıkla bekliyoruz.", "We can’t wait to see you."],
  sorry: ["Билдиргениңиз үчүн рахмат. Сизди сагынабыз.", "Спасибо, что сообщили. Нам будет вас не хватать.", "Хабарлағаныңызға рақмет. Сізді сағынамыз.", "Xabar berganingiz uchun rahmat. Sizni sog‘inamiz.", "Haber verdiğiniz için teşekkürler. Sizi özleyeceğiz.", "Thank you for letting us know. We’ll miss you."],
  edit: ["Жоопту өзгөртүү", "Изменить ответ", "Жауапты өзгерту", "Javobni o‘zgartirish", "Yanıtı değiştir", "Change reply"],
  love: ["Сүйүү менен", "С любовью", "Сүйіспеншілікпен", "Sevgi bilan", "Sevgiyle", "With love"],
  waiting: ["Сизди күтөбүз!", "Ждём вас!", "Сізді күтеміз!", "Sizni kutamiz!", "Sizi bekliyoruz!", "See you there!"],
  shake: ["Шарга тийип көрүңүз", "Коснитесь шара", "Шарға түртіп көріңіз", "Sharga tegib ko‘ring", "Küreye dokunun", "Tap the globe"],
  keep: ["Сторис үчүн открытка", "Открытка для сторис", "Сторис үшін ашықхат", "Storis uchun otkritka", "Hikâye için kart", "Get a story card"],
  share: ["Бөлүшүү", "Поделиться", "Бөлісу", "Ulashish", "Paylaş", "Share"],
  download: ["Сактоо", "Сохранить", "Сақтау", "Saqlash", "Kaydet", "Save"],
  close: ["Жабуу", "Закрыть", "Жабу", "Yopish", "Kapat", "Close"],
  wipe: ["Жалбырактарды сыйпаңыз", "Смахните листья", "Жапырақтарды сыпырыңыз", "Barglarni suring", "Yaprakları süpürün", "Brush the leaves away"],
  templates: ["Шаблондор", "Шаблоны", "Үлгілер", "Shablonlar", "Şablonlar", "Templates"],
  order: ["Буйрутма берүү", "Заказать", "Тапсырыс беру", "Buyurtma berish", "Sipariş ver", "Order"],
  wanted: [
    "Саламатсызбы! S5 «Клён жалбырагы» чакыруу шаблонуна буйрутма бергим келет.",
    "Здравствуйте! Хочу заказать шаблон приглашения S5 «Кленовый лист».",
    "Сәлеметсіз бе! S5 «Үйеңкі жапырағы» шақыру үлгісіне тапсырыс бергім келеді.",
    "Assalomu alaykum! S5 «Zarang bargi» taklifnoma shablonini buyurtma qilmoqchiman.",
    "Merhaba! S5 «Akçaağaç yaprağı» davetiye şablonunu sipariş etmek istiyorum.",
    "Hello! I’d like to order the S5 Maple Leaf invitation template.",
  ],
  quality: ["Сапат", "Качество", "Сапа", "Sifat", "Kalite", "Quality"],
  levels: ["Начар|Орточо|Жакшы", "Слабое|Среднее|Хорошее", "Нашар|Орташа|Жақсы", "Past|O‘rta|Yaxshi", "Düşük|Orta|İyi", "Low|Medium|Good"],
} satisfies Record<string, [string, string, string, string, string, string]>;

export type Key = keyof typeof table;
export const t = (lang: Lang, key: Key): string => table[key][LANGS.indexOf(lang)];
export const keys = Object.keys(table) as Key[];

/** История пары для дерева любви: год, заголовок, текст. */
export const tale: Record<Lang, [string, string, string][]> = {
  ky: [
    ["2021", "Кокустан түшкөн кадр", "Эмир күзгү клёндорду тартып жүргөн. Кадрга кызыл моюн орогуччан кыз кирип калды."],
    ["2022", "Жуучу мышык", "Парктагы мышык экөөнүн ортосуна келип жатып алды. Аны сылап отуруп, караңгы киргиче сүйлөшүштү."],
    ["2026", "Ошол эле клёндун түбүндө", "Эмир кызыл жалбыракка бир эле суроо жазды. Айжан окуп бүтө электе «ооба» деди."],
    ["2027", "Эми силер менен", "Дарагыбыздын эң жарык жалбырагы — сиздер менен өтө турган ушул күн."],
  ],
  ru: [
    ["2021", "Случайный кадр", "Илья снимал осенние клёны. В кадр случайно попала девушка в красном шарфе."],
    ["2022", "Кошка-сваха", "Кошка из парка улеглась ровно между ними. Пока её гладили, проговорили до темноты."],
    ["2026", "Под тем же клёном", "Илья написал на красном листе один вопрос. Алиса сказала «да», не дочитав."],
    ["2027", "А теперь с вами", "Самый яркий лист на нашем дереве — этот день, который мы проведём вместе с вами."],
  ],
  kk: [
    ["2021", "Кездейсоқ кадр", "Арлан күзгі үйеңкілерді түсіріп жүрген. Кадрға қызыл мойынорағышты қыз кіріп кетті."],
    ["2022", "Жаушы мысық", "Саябақтағы мысық екеуінің дәл ортасына жатып алды. Оны сипап отырып, қараңғы түскенше сөйлесті."],
    ["2026", "Сол үйеңкінің түбінде", "Арлан қызыл жапыраққа бір ғана сұрақ жазды. Дана оқып бітпей жатып «иә» деді."],
    ["2027", "Енді сіздермен", "Ағашымыздың ең жарық жапырағы — сіздермен бірге өтетін осы күн."],
  ],
  uz: [
    ["2021", "Tasodifiy surat", "Temur kuzgi zaranglarni suratga olayotgan edi. Kadrga qizil sharfli qiz tushib qoldi."],
    ["2022", "Sovchi mushuk", "Bog‘dagi mushuk ikkalasining o‘rtasiga yotib oldi. Uni silab, qorong‘i tushguncha suhbatlashishdi."],
    ["2026", "O‘sha zarang ostida", "Temur qizil bargga bitta savol yozdi. Kamola o‘qib tugatmasdan «ha» dedi."],
    ["2027", "Endi siz bilan", "Daraxtimizning eng yorqin bargi — siz bilan birga o‘tadigan shu kun."],
  ],
  tr: [
    ["2021", "Tesadüfi bir kare", "Baran sonbahar akçaağaçlarını çekiyordu. Kadraja kırmızı atkılı bir kız girdi."],
    ["2022", "Çöpçatan kedi", "Parktaki kedi tam ikisinin arasına uzandı. Onu severken hava kararana dek konuştular."],
    ["2026", "Aynı ağacın altında", "Baran kırmızı bir yaprağa tek bir soru yazdı. Selin okumayı bitirmeden “evet” dedi."],
    ["2027", "Şimdi sizinle", "Ağacımızın en parlak yaprağı, sizinle geçireceğimiz bu gün."],
  ],
  en: [
    ["2021", "An accidental photo", "Thomas was photographing autumn maples when a girl in a red scarf walked into the frame."],
    ["2022", "The matchmaker cat", "A cat in the park lay down right between them. They stroked it and talked until dark."],
    ["2026", "Under the same maple", "Thomas wrote one question on a red leaf. Emma said yes before she finished reading."],
    ["2027", "And now, with you", "The brightest leaf on our tree is this day, the one we’ll spend with you."],
  ],
};

const months: Record<Lang, string> = {
  ky: "январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь",
  ru: "января февраля марта апреля мая июня июля августа сентября октября ноября декабря",
  kk: "қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан",
  uz: "yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr",
  tr: "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık",
  en: "January February March April May June July August September October November December",
};
const days: Record<Lang, string> = {
  ky: "жекшемби дүйшөмбү шейшемби шаршемби бейшемби жума ишемби",
  ru: "воскресенье понедельник вторник среда четверг пятница суббота",
  kk: "жексенбі дүйсенбі сейсенбі сәрсенбі бейсенбі жұма сенбі",
  uz: "yakshanba dushanba seshanba chorshanba payshanba juma shanba",
  tr: "Pazar Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi",
  en: "Sunday Monday Tuesday Wednesday Thursday Friday Saturday",
};
/** Местная дата мероприятия, сдвинутая на days дней. */
export function local(shift = 0) {
  return new Date(+new Date(wedding.date) + wedding.offsetHours * 36e5 + shift * 864e5);
}
export function dayMonth(lang: Lang, d = local()) {
  const m = months[lang].split(" ")[d.getUTCMonth()], n = d.getUTCDate();
  if (lang === "ky") return `${n}-${m}`;
  if (lang === "uz") return `${n}-${m}`;
  return `${n} ${m}`;
}
export const weekday = (lang: Lang, d = local()) => days[lang].split(" ")[d.getUTCDay()];
/** Просим ответить за десять дней до свадьбы. */
export const deadline = (lang: Lang) => t(lang, "lead").replace("{d}", dayMonth(lang, local(-10)) + (lang === "ky" ? " күнүнө" : lang === "kk" ? " күніне" : ""));
