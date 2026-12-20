// ===== بنك المحتوى المشترك: وضع التعلم + وضع المقابلة =====
// كل سؤال: [الوحدة، النوع (th نظري / pr عملي)، الصعوبة (1 أساسي / 2 تطبيقي / 3 تشخيصي متقدم)، السؤال، [الإجابة الصحيحة أولاً، خطأ، خطأ]، الشرح، (اختياري) نمط Beep]
// الإجابة الصحيحة تتكتب أولاً، والترتيب بيتخلط تلقائياً وقت العرض.
(function(){
var MODS=[
{id:"m1",title:"تركيب المازربورد والمكونات",lesson:"motherboard.html",study:[
 {h:"المكونات الأساسية",l:["المعالج (CPU): ينفذ التعليمات ويشغّل البرامج.","الرامات: ذاكرة مؤقتة سريعة، بتتمسح عند الإطفاء.","التخزين (SSD أو HDD): حفظ دائم للملفات، والـ SSD أسرع بكثير.","كارت الشاشة (GPU): معالجة الرسوميات، وبعض المعالجات فيها رسوميات مدمجة.","الباور (PSU): يوزّع الكهرباء على القطع.","المازربورد: اللوحة اللي بتربط كل ده ببعض."]},
 {h:"السوكت والمعالج",p:"كل معالج له سوكت معين (مثل AM4 وAM5 وLGA1700)، ولازم يطابق المازربورد بالظبط. المعالج ما بيتركب بالضغط: بتطابق علامة الزاوية (المثلث الصغير) وتنزله بخفة وتقفل الذراع. لو حسيت بمقاومة أو احتكاك، وقّف وراجع المحاذاة، لأن الدبابيس رقيقة وتتكسر بسهولة."},
 {h:"الرامات",l:["الأنواع (DDR4 وDDR5) غير متوافقة مع بعض، والفتحة (Notch) في مكان مختلف تمنع التركيب الغلط.","لتفعيل Dual Channel بتركّب رامتين في الشقوق اللي بيحددها دليل المازربورد، وغالباً بتكون متبادلة (مثل الشق 2 و4) مش متجاورة.","الرامة بتتثبت لحد ما تسمع كليك الأقفال على الجانبين."]},
 {h:"التخزين والكروت",l:["شق M.2 بيتثبت فيه الـ SSD بمسمار صغير في الآخر.","لازم تتأكد إن الشق يدعم نوع الـ SSD (NVMe أو SATA)، لأن بعض الشقوق بتدعم نوع واحد فقط.","كارت الشاشة بيتركب في أطول شق PCIe x16 لحد الكليك، وقد يحتاج كابل باور PCIe إضافي."]},
 {h:"الباور والتبريد",l:["كابل 24-pin للمازربورد.","كابل 4/8-pin (يسمى EPS) للمعالج.","كابلات PCIe لكارت الشاشة القوي.","المبرّد يحتاج طبقة رقيقة من المعجون الحراري تملأ الفراغات المجهرية بين المعالج وقاعدة المبرّد، ولازم تشيل الغشاء البلاستيكي من قاعدة المبرّد قبل التركيب، وتثبّته بإحكام متساوي."]},
 {h:"السلامة",l:["افصل الكهرباء قبل أي فتح للجهاز.","فرّغ الشحنات الساكنة (سوار أرضي أو لمس هيكل معدني).","امسك الكروت من الحواف ومن غير لمس الدوائر.","ما تركّبش أو تفكّ قطعة والجهاز شغال."]}
]},
{id:"m2",title:"أصوات الـ Beep ومرحلة POST",lesson:"beep.html",study:[
 {h:"ما هو POST؟",p:"POST اختصار Power-On Self-Test، وهو فحص ذاتي سريع للهاردوير (المعالج والرامات والفيديو وغيرهم) بيحصل أول ما تشغّل الجهاز وقبل تحميل النظام. لو الفحص نجح الجهاز يكمّل الإقلاع، ولو فشل بيدّيك إشارة عن المشكلة."},
 {h:"أصوات البيب",l:["الصوت بييجي من سماعة صغيرة (Speaker) على المازربورد.","الأنماط بتختلف حسب الشركة (AMI وAward وPhoenix) وحسب الموديل، فالمرجع الدقيق هو دليل المازربورد.","أمثلة شائعة (وقد تختلف): بيبة قصيرة واحدة غالباً تعني نجاح الفحص، وطويلة مع قصيرتين غالباً مشكلة في الفيديو، ومتواصلة أو متكررة غالباً الرامات أو الباور."]},
 {h:"المازربورد الحديثة",p:"كتير من المازربورد الحديثة مفيهاش سماعة داخلية أصلاً. بدل البيب فيها مؤشرات LED للتشخيص (CPU وDRAM وVGA وBOOT) أو شاشة صغيرة بتعرض كود (Q-Code). ممكن تركّب Speaker صغير رخيص لو المازربورد بتدعمه."},
 {h:"منهجية العزل (Minimal Configuration)",l:["شغّل الجهاز بأقل عدد قطع: مازربورد ومعالج ورامة واحدة وباور (وكارت الشاشة لو مفيش رسوميات مدمجة).","جرّب كل رامة لوحدها وكل شق لوحده.","افصل الأجهزة الطرفية غير الضرورية.","أضف القطع واحدة واحدة لحد ما العطل يظهر، فتعرف القطعة المسببة."]},
 {h:"بطارية CMOS وإعدادات BIOS",l:["بطارية CMOS (عادة CR2032) بتحفظ إعدادات BIOS والوقت.","ضعفها من أعراضه رجوع الوقت والتاريخ لغلط في كل مرة.","Clear CMOS بيرجّع الإعدادات الافتراضية بعد إعدادات خاطئة (زي Overclock فاشل)، ويتم بعد فصل الكهرباء بزر أو جمبر أو إخراج البطارية.","تحديث BIOS مش أول حل، لأن انقطاع الكهرباء أثناءه ممكن يعطّل المازربورد."]}
]},
{id:"m3",title:"تجميع جهاز بميزانية والتوافق",lesson:"build.html",study:[
 {h:"ابدأ بالاحتياج",p:"قبل ما تختار قطعة، حدد الاستخدام (مكتبي أو ألعاب أو مونتاج) والميزانية. الجهاز المكتبي ما يحتاجش كارت شاشة قوي، والمونتاج يحتاج معالج بأنوية أكتر ورامات وتخزين أكبر."},
 {h:"فحص التوافق",l:["السوكت: المعالج لازم يطابق المازربورد.","نوع الرامات: DDR4 أو DDR5 حسب المازربورد.","شق التخزين: M.2 NVMe أو SATA حسب ما المازربورد تدعم.","حجم الكيس (ATX أو mATX أو ITX) وطول الكارت وارتفاع المبرّد."]},
 {h:"حساب الباور",l:["اجمع الاستهلاك التقريبي للمعالج والكارت وباقي القطع.","زوّد هامش أمان حوالي 30% إلى 40% لأن الأحمال لحظياً بتعلى.","الجودة أهم من الرقم: ماركة موثوقة وحماية كاملة وشهادة كفاءة (مثل 80 PLUS).","تأكد إن عدد الكابلات والأطراف يكفي كارت الشاشة والمعالج."]},
 {h:"التوازن بين القطع",l:["ما تصرفش على قطعة وتسيب اللي حواليها ضعيفة.","الانتقال من HDD إلى SSD من أكتر الترقيات اللي بيحس بها المستخدم في السرعة العامة.","16GB رامات بداية مقبولة لأغلب الاستخدامات.","رامات DDR5 أو DDR4 السريعة لازم تفعّل لها XMP أو EXPO من BIOS عشان تشتغل بسرعتها المعلنة."]},
 {h:"الحرارة ومجاري الهواء",p:"الجهاز اللي بيفصل تحت الحمل غالباً سببه باور ضعيف أو حرارة مرتفعة. اتأكد من اتجاه المراوح ومجرى الهواء داخل الكيس وتثبيت المبرّد."}
]},
{id:"m4",title:"الأجهزة الطرفية والمنافذ",lesson:"peripherals.html",study:[
 {h:"منافذ الصورة",l:["HDMI: صورة وصوت رقميين.","DisplayPort: صورة وصوت رقميين وبيدعم ترددات عالية، وكابل HDMI ما بيركبش فيه.","VGA: منفذ قديم تناظري، صورة فقط بدون صوت.","التحويل بين رقمي (HDMI) وتناظري (VGA) يحتاج محوّل نشط، مش مجرد كابل."]},
 {h:"USB والصوت والشبكة",l:["USB-A و USB-C: USB-C هو شكل الموصل، وقد يدعم شحن أو إخراج صورة أو سرعات عالية، لكن ده يختلف من جهاز لجهاز.","منفذ الشبكة RJ45 أعرض من USB.","ألوان الصوت الشائعة: الأخضر لخرج السماعات، والوردي للمايك."]},
 {h:"الطابعات",l:["بتتوصل USB أو شبكة أو واي فاي، وكلها محتاجة تعريف (Driver) صحيح.","حالة Offline غالباً مشكلة توصيل أو تشغيل أو إعداد على الجهاز.","لو الطباعة عالقة في الطابور: إيقاف خدمة Print Spooler وتفريغ الطابور ثم تشغيلها.","خطوط بيضاء غالباً حبر قليل أو رأس مسدود، والحل Head Cleaning."]},
 {h:"أسلوب العزل بالتبديل",p:"لو الجهاز الطرفي مش شغال، بدّل منفذاً بمنفذ، وكابلاً بكابل، وجهازاً بجهاز. لو الكيبورد اشتغل في منفذ ومش في التاني، يبقى المنفذ هو العطل. وفي تركيب الشاشة، كابل الشاشة لازم يتوصل بمنفذ كارت الشاشة (لو فيه كارت منفصل) مش منفذ المازربورد."}
]},
{id:"m5",title:"تثبيت Windows",lesson:"windows-install.html",study:[
 {h:"قبل التثبيت",l:["نسخة احتياطية لملفات العميل وموافقته.","لو القرص مشفّر بـ BitLocker، لازم مفتاح الاسترداد (Recovery Key) يكون متاح قبل أي تعديل في BIOS أو الأقسام.","ملف ISO من موقع مايكروسوفت الرسمي، وفلاشة 8GB أو أكبر تتحول لفلاشة إقلاع.","تأكد من متطلبات الجهاز."]},
 {h:"متطلبات Windows 11",p:"من أهمها TPM 2.0 وإقلاع UEFI مع دعم Secure Boot، ورامات 4GB وتخزين 64GB على الأقل ومعالج مدعوم. الأجهزة اللي مش بتحقق ده بيظهر لها رسالة إن الجهاز غير مدعوم."},
 {h:"الإقلاع من الفلاشة",l:["مفتاح قائمة الإقلاع (Boot Menu) بيختلف حسب الشركة (مثل F12 أو Esc أو F8)، أو تغيّر ترتيب الإقلاع من BIOS.","وضع UEFI بيستخدم غالباً أقراص GPT، والوضع القديم (Legacy) بيستخدم MBR، وعدم التطابق بيظهر رسالة إن القسم لا يمكن التثبيت عليه."]},
 {h:"أثناء التثبيت",l:["Upgrade بيحتفظ بالملفات والبرامج والإعدادات، وCustom بيدّيك تحكم في الأقسام وبيعمل تثبيت نضيف.","اختيار القسم يتم بحذر: ما تلمسش قسم بيانات العميل.","لو ما ظهرتش أقراص، ممكن تحتاج تعريف تخزين (مثل Intel RST) أو إعداد وضع القرص في BIOS."]},
 {h:"بعد التثبيت",l:["لو الفلاشة لسه موصلة وظهرت رسالة إن نظام التشغيل مش موجود، شيل الفلاشة وتأكد إن الإقلاع من قرص النظام.","لو مفيش إنترنت: ثبّت تعريف كارت الشبكة (من جهاز تاني أو فلاشة).","Windows Update ثم تعريفات الجهاز من موقع الشركة الرسمي.","اختبر كل شيء وسلّم للعميل مع توثيق."]}
]},
{id:"m6",title:"إدارة النظام والمستخدمين",lesson:"system-admin.html",study:[
 {h:"الحسابات والصلاحيات",l:["Standard: مستخدم عادي، وAdministrator: صلاحيات كاملة.","مبدأ أقل الصلاحيات: المستخدم ياخد أقل صلاحيات تكفي عمله فقط.","UAC: ميزة بتطلب تأكيداً أو كلمة سر المسؤول عند العمليات الحساسة، ومتعطّلش.","الحساب المحلي مرتبط بالجهاز فقط، وحساب Microsoft مرتبط بالإنترنت ويسمح بالمزامنة."]},
 {h:"Task Manager",l:["اختصاره المباشر Ctrl+Shift+Esc.","تبويب Processes وPerformance لمعرفة مين بيستهلك المعالج والرامات والقرص.","Startup لتعطيل برامج بدء التشغيل غير الضرورية، وما تعطّلش مضاد الفيروسات والتعريفات الأساسية.","End task آخر حل للبرنامج المتجمد، وقبله انتظر ونبّه المستخدم لاحتمال ضياع الشغل غير المحفوظ."]},
 {h:"التشخيص والسجلات",l:["Event Viewer بيسجّل الأحداث والأخطاء، ومنه تبدأ لمعرفة سبب الشاشة الزرقاء أو الأعطال المفاجئة.","لو ملفات النظام مشتبه تلفها، أمر sfc /scannow من موجه أوامر بصلاحيات مسؤول يفحصها ويصلحها.","لو عملية بتستهلك القرص باستمرار، حدد هي إيه (تحديث أو فهرسة أو برنامج مشبوه) قبل إنهائها."]},
 {h:"الصلاحيات على الملفات",p:"لو الموظف شايف المجلد المشترك ومش قادر يفتحه، فالغالب إن صلاحيات المجلد (Share أو NTFS) مش مدياه إذن الوصول. التعديل بيتم من الجهة المسؤولة عن الصلاحيات، مش بإعطاء صلاحيات كاملة للجميع."},
 {h:"كلمة السر ومساحة القرص",l:["نسيان كلمة السر: تحقق من الهوية والتفويض أولاً، وإعادة التعيين من حساب مسؤول مصرّح بيه، مع تنبيه إن بعض البيانات المرتبطة بالحساب (كلمات سر محفوظة) ممكن تتأثر.","مساحة القرص: استخدم أدوات التخزين الرسمية (الملفات المؤقتة وسلة المحذوفات)، وراجع الملفات الكبيرة مع صاحبها قبل الحذف، وما تلمسش مجلدات النظام."]}
]},
{id:"m7",title:"أساسيات الشبكات",lesson:"network-lesson.html",study:[
 {h:"العناوين والأقنعة",l:["عنوان IP (النسخة 4) أربعة أرقام من 0 إلى 255، ويعرّف الجهاز على الشبكة.","قناع الشبكة (Subnet Mask) بيحدد جزء الشبكة من العنوان. مع القناع 255.255.255.0 (أو /24) الأجهزة اللي أول ثلاثة أرقام فيها متطابقة (مثل 192.168.1.x) تكون في نفس الشبكة وتتواصل مباشرة.","الأجهزة في شبكات مختلفة (مثل 192.168.1.x و192.168.2.x بنفس القناع) محتاجة راوتر عشان تتواصل.","النطاقات الخاصة الشائعة: 10.x.x.x و172.16 إلى 172.31 و192.168.x.x.","لو الجهاز ما حصلش على عنوان من DHCP ويظهر عنوان يبدأ بـ 169.254 فده عنوان تلقائي (APIPA) ومعناه إن الاتصال بخدمة DHCP فشل."]},
 {h:"DHCP وDNS والبوابة",l:["DHCP: يوزّع عناوين IP وباقي الإعدادات (القناع والبوابة وخوادم DNS) تلقائياً.","DNS: يترجم أسماء المواقع (مثل google.com) إلى عناوين IP.","البوابة الافتراضية (Default Gateway): عنوان الراوتر اللي الجهاز بيبعت له أي حزمة موجهة خارج شبكته المحلية.","تعارض IP: جهازين بنفس العنوان في نفس الشبكة، والحل إن الكل ياخد من DHCP أو العناوين الثابتة تكون فريدة."]},
 {h:"أجهزة الشبكة",l:["السويتش (Switch): يوصّل الأجهزة داخل نفس الشبكة المحلية.","الراوتر (Router): يوصّل بين شبكات مختلفة، مثل شبكتك المحلية والإنترنت، وغالباً بيعمل DHCP وNAT.","نقطة الوصول (Access Point): تقدم الواي فاي، وغالباً بتكون مدمجة في الراوتر.","الواي فاي 2.4GHz مداه أبعد لكن أبطأ وأكتر ازدحاماً، و5GHz أسرع لكن مداه أقل."]},
 {h:"أدوات الفحص في Windows",l:["ipconfig /all: عرض إعدادات الشبكة (IP والقناع والبوابة وDNS).","ipconfig /release ثم /renew: طلب عنوان جديد من DHCP، وipconfig /flushdns: مسح ذاكرة DNS المؤقتة.","ping: اختبار الوصول إلى عنوان وقياس الزمن.","tracert: عرض المسار والقفزات (Hops) حتى الوجهة، وقد لا ترد بعض الأجهزة على ICMP فلا تعتبر النتيجة قاطعة.","nslookup: اختبار ترجمة DNS."]},
 {h:"منهجية تشخيص مشكلة النت",l:["ابدأ من الأسفل: الكابل أو الواي فاي ولمبات الراوتر.","ipconfig: هل فيه IP صحيح (مش 169.254)؟","ping للبوابة: هل الجهاز يوصل للراوتر؟","ping لعنوان خارجي (مثل 8.8.8.8): هل فيه إنترنت؟","ping لاسم موقع: لو العنوان نجح والاسم فشل، فالمشكلة DNS.","اعزل: هل المشكلة في جهاز واحد أم كل الأجهزة؟ جهاز واحد غالباً مشكلة محلية، والكل غالباً الراوتر أو مزوّد الخدمة."]}
]}
];
var TR={m1:"hw",m2:"hw",m3:"hw",m4:"hw",m5:"os",m6:"os",m7:"net"};
MODS.forEach(function(m){m.track=m.track||TR[m.id]});

var Q=[
// ---------- m1 ----------
["m1","th",2,"مازربورد مخصص لمعالجات AM5. أي نوع رامات متوافق معه؟",["DDR5 فقط","DDR4 فقط","DDR4 أو DDR5 حسب الرغبة"],"منصة AM5 تدعم DDR5 فقط."],
["m1","th",3,"مازربورد فيه 4 شقوق رامات، وعندك رامتين. لتفعيل Dual Channel الأفضل:",["أركّبهم في الشقوق اللي بيحددها دليل المازربورد (غالباً متبادلة مثل 2 و4)","أركّبهم في أقرب شقين لبعض دائماً","أي شقين، مفيش فرق"],"الدليل بيحدد الشقوق، وغالباً بتكون متبادلة."],
["m1","th",2,"وظيفة المعجون الحراري بين المعالج والمبرّد:",["يملأ الفراغات المجهرية لتحسين نقل الحرارة","يلصق المبرّد في مكانه","يعزل المعالج كهربائياً"],"الأسطح مش مستوية تماماً، فالمعجون بيحسّن التوصيل الحراري."],
["m1","th",2,"كابل الـ EPS بصيغة 4/8-pin بيغذّي:",["المعالج","كارت الشاشة","الهارد"],"EPS هو كابل باور المعالج."],
["m1","pr",2,"وأنت بتقفل ذراع سوكت المعالج حسيت بمقاومة وصوت احتكاك. التصرف:",["أوقف وأرفع الذراع وأتأكد من محاذاة المعالج مع علامة الزاوية","أضغط أقوى لحد ما يقفل","أستخدم أداة لتثبيته بالقوة"],"القوة بتكسر الدبابيس، والمحاذاة هي الحل."],
["m1","pr",3,"جهاز مجمّع جديد: المراوح بتلف والـ LED شغال لكن مفيش صورة. من الاحتمالات الشائعة:",["الرامات مش مثبتة للآخر، أو كابل باور المعالج ناقص","نظام التشغيل مش متثبت","الشاشة محتاجة تحديث"],"الـ BIOS بيظهر حتى من غير نظام تشغيل، فالمشكلة هاردوير أو توصيلات."],
["m1","pr",2,"جهاز بيفصل بعد ثواني من التشغيل مع حرارة معالج مرتفعة جداً بعد تركيب مبرّد جديد. أقرب سبب:",["المبرّد مش متلامس كويس مع المعالج أو الغشاء البلاستيكي لسه على قاعدته","الرامات DDR4","كابل الشاشة"],"من أشهر أخطاء التركيب نسيان الغشاء البلاستيكي أو تثبيت ضعيف."],
["m1","pr",3,"ركّبت كارت شاشة وسمعت كليك التثبيت لكن الجهاز مش بيستخدمه. قبل ما تحكم إنه تالف:",["أتأكد من كابلات الباور الإضافية للكارت، وأجرب شق PCIe تاني لو متاح","أغيّر المعالج","أحدّث الويندوز فقط"],"الكارت القوي محتاج باور إضافي، وتجربة الشق بتعزل المشكلة."],
// ---------- m2 ----------
["m2","th",2,"أين تجد المعنى الدقيق لنمط بيبات معين؟",["في دليل المازربورد أو موقع الشركة المصنعة","هو نفس المعنى في كل الأجهزة","في إعدادات الويندوز"],"الأنماط بتختلف حسب الشركة والموديل."],
["m2","th",2,"POST معناها:",["فحص ذاتي أولي للهاردوير عند التشغيل","تحديث نظام التشغيل","برنامج لحماية الجهاز"],"POST بيتم قبل تحميل نظام التشغيل."],
["m2","th",3,"ليه ممكن جهاز حديث فيه عطل في الرامات من غير ما يطلع أي بيب؟",["لأن كتير من المازربورد الحديثة مفيهاش سماعة وبتستخدم LED أو كود تشخيص","لأن الرامات مبتنتجش أعطال","لأن البيب بيشتغل بس في الأجهزة القديمة جداً"],"بعض المازربورد بتعتمد على مؤشرات LED أو Q-Code."],
["m2","th",3,"معنى Minimal Configuration في التشخيص:",["تشغيل الجهاز بأقل قطع ممكنة لعزل العطل","تقليل إعدادات BIOS للحد الأدنى","استخدام أقل باور ممكن"],"بنعزل القطعة المسببة بإضافة القطع واحدة واحدة."],
["m2","pr",3,"الجهاز بيطلع بيبات رامات وعندك رامتين. أفضل أسلوب:",["بعد فصل الكهرباء أجرّب كل رامة لوحدها وفي كل شق لوحده لعزل التالف","أستبدل المازربورد فوراً","أحدّث BIOS قبل أي فحص"],"العزل بالتبديل بيحدد الرامة أو الشق المسبب."],
["m2","pr",2,"الجهاز بيرجع الوقت والتاريخ لغلط كل مرة بعد الفصل، وإعدادات BIOS بتضيع. السبب الأرجح:",["بطارية CMOS ضعيفة","كارت الشاشة","الكيبورد"],"البطارية بتحفظ إعدادات BIOS والوقت."],
["m2","pr",3,"بعد تعديل إعدادات BIOS الجهاز مبقاش يقلع. الحل المناسب:",["Clear CMOS بعد فصل الكهرباء (زر أو جمبر أو إخراج البطارية)","فورمات الهارد","تغيير المعالج"],"بيرجّع الإعدادات الافتراضية."],
["m2","pr",2,"جهاز جديد: المراوح بتلف ومفيش بيب ولا صورة. أول فحص منطقي:",["تثبيت الرامات وكابل باور المعالج وفحص مؤشرات التشخيص إن وجدت","استبدال المازربورد","تحميل تعريفات جديدة"],"أبدأ بالأسهل: التوصيلات والتثبيت."],
["m2","pr",2,"استمع لنمط الصوت عند التشغيل: (طويلة ثم قصيرتان). ما دلالته الشائعة؟",["مشكلة غالباً في كارت الشاشة/الفيديو حسب دليل اللوحة","نجاح POST بدون أي أخطاء","تلف في منفذ USB الأمامي"],"الأنماط تختلف حسب الشركة والموديل، لكن طويلة مع قصيرتين ترتبط غالباً بمسار العرض/الفيديو.",["long","short","short"]],
["m2","pr",3,"استمع لنمط الصوت عند التشغيل: (بيبات طويلة متواصلة). ما أول خطوة عزل منطقية؟",["فصل الكهرباء وتجربة كل رامة لوحدها وفي كل شق","تحديث BIOS مباشرة قبل الفحص","تغيير كابل HDMI فقط"],"البيبات الطويلة المتواصلة تشير غالباً للرامات، فالعزل بالتبديل هو الأفضل.",["long",50,"long",50,"long",50,"long",50,"long",50,"long"]],
["m2","pr",3,"استمع لنمط الصوت عند التشغيل: (بيبات قصيرة متكررة). ما أول خطوة فحص منطقية؟",["مراجعة كابلات الباور (24-pin وEPS) وتجربة باور آخر إن أمكن","تغيير كابل الشاشة فقط","مسح ذاكرة DNS"],"البيبات القصيرة المتكررة تشير غالباً لمصدر الطاقة أو توصيلاته.",["short",250,"short",250,"short",250,"short",250,"short",250,"short"]],
["m2","pr",1,"استمع لصوت التشغيل: (بيبة قصيرة واحدة). ماذا يعني غالباً؟",["إتمام الفحص الذاتي POST بنجاح في كثير من اللوحات","فشل كامل في المعالج وعدم إقلاع","تعطل بطارية CMOS نهائياً"],"بيبة قصيرة واحدة غالباً تشير لنجاح الفحص الأولي (مع الرجوع لدليل اللوحة للتأكيد).",["short"]],
// ---------- m3 ----------
["m3","th",2,"أي مجموعة متوافقة؟",["معالج AM5 + مازربورد AM5 + رامات DDR5","معالج AM4 + مازربورد AM5 + رامات DDR5","معالج AM5 + مازربورد AM5 + رامات DDR4"],"السوكت ونوع الرامات لازم يتطابقوا."],
["m3","th",3,"استهلاك جهاز تقديري 380W. أنسب باور:",["650W من ماركة موثوقة (هامش أمان)","450W لأنه أكبر من 380","1200W دائماً هو الأفضل"],"هامش 30% إلى 40% مع الجودة أفضل من الاقتراب من الحد."],
["m3","th",2,"عميل مكتبي بيشتغل على إكسيل وإيميل. أقل قطعة مبررة للميزانية:",["كارت شاشة قوي منفصل","SSD","رامات 16GB"],"الاستخدام المكتبي مش محتاج كارت قوي."],
["m3","th",3,"اشتريت SSD نوع NVMe بشكل M.2 والمازربورد فيه شق M.2 بيدعم SATA فقط. النتيجة غالباً:",["مش هيتعرّف أو مش هيشتغل لأن البروتوكول غير مدعوم","هيشتغل بسرعة أعلى","هيشتغل عادي بدون أي فرق"],"شكل M.2 مش كفاية، لازم البروتوكول يتطابق."],
["m3","pr",2,"مستخدم عادي بيشتكي من بطء عام وعنده HDD. أكتر ترقية محسوسة بميزانية قليلة:",["الانتقال إلى SSD","كارت شاشة أقوى","مبرّد معالج أكبر"],"SSD يحسّن الإقلاع وفتح البرامج بشكل واضح."],
["m3","pr",3,"رامات DDR5 شغالة بسرعة أقل بكثير من المكتوب على العلبة. السبب الشائع:",["لم يتم تفعيل XMP أو EXPO من BIOS","الرامات تالفة","الباور ضعيف"],"السرعة المعلنة غالباً بتحتاج تفعيل بروفايل."],
["m3","pr",2,"قبل شراء كارت شاشة طويل لكيس صغير:",["أقارن طول الكارت بالمساحة المسموحة في مواصفات الكيس","أشتريه وأشوف","أركّب الكارت بره الكيس"],"التوافق الفيزيائي جزء من التوافق."],
["m3","pr",3,"جهاز مجمّع بيشتغل عادي لكن بيفصل تحت حمل الألعاب. أقرب أسباب التجميع:",["باور ضعيف أو حرارة مرتفعة (تبريد أو مجرى هواء)","شاشة غير مناسبة","كيبورد غير متوافق"],"الحمل العالي بيكشف ضعف الباور والتبريد."],
// ---------- m4 ----------
["m4","th",2,"USB-C يعبّر عن:",["شكل الموصل، وقدراته (سرعة أو شحن أو صورة) تختلف من جهاز لجهاز","سرعة نقل ثابتة عالية","كابل شحن فقط"],"الشكل لا يحدد القدرات."],
["m4","th",3,"ليه توصيل HDMI بمنفذ VGA بيحتاج محوّل نشط وليس كابل بسيط؟",["لأن HDMI رقمي وVGA تناظري فلازم تحويل الإشارة","لأن VGA أسرع","لأن الكابلين نفس الإشارة"],"الإشارة بتتحول من رقمي لتناظري."],
["m4","th",2,"أي من هذه المنافذ ينقل الصورة فقط بدون صوت؟",["VGA","HDMI","DisplayPort"],"VGA صورة فقط."],
["m4","th",2,"في منافذ الصوت الشائعة، سماعات الأذن توصل في:",["الأخضر","الوردي","الأزرق فقط للمايك"],"الأخضر خرج السماعات، والوردي المايك."],
["m4","pr",3,"أضفنا كارت شاشة جديد والشاشة عليها No Signal وكابل الشاشة في منفذ المازربورد. أرجح تفسير:",["الشاشة لازم تتوصل بمنفذ كارت الشاشة","الكارت تالف مؤكد","الشاشة محتاجة فورمات"],"مع الكارت المنفصل، منافذ المازربورد غالباً مش بتكون الأساسية."],
["m4","pr",2,"طابعة شبكة مشتركة، ومستخدم واحد بس بيقول إنها Offline والباقي بيطبعوا. أقرب سبب:",["إعدادات أو درايفر أو منفذ الطابعة على جهازه هو","الطابعة نفسها بايظة","الراوتر مطفي"],"الباقي بيطبعوا، فالمشكلة محلية."],
["m4","pr",3,"طلبات طباعة عالقة في الطابور ومش بتتمسح. خطوة معروفة للحل:",["إيقاف خدمة Print Spooler وتفريغ الطابور ثم تشغيلها","فورمات للجهاز","تغيير الراوتر"],"الخدمة بتحتفظ بالطابور فبنوقفها ونفرّغه."],
["m4","pr",3,"كيبورد USB بيشتغل في منفذ ولا بيشتغل في المنفذ الأول. الاستنتاج:",["المنفذ الأول نفسه فيه مشكلة أو توصيل","الكيبورد تالف","الويندوز تالف"],"التبديل أثبت إن الجهاز سليم."],
// ---------- m5 ----------
["m5","th",3,"Windows 11 بيرفض التثبيت على جهاز. من أهم المتطلبات اللي لازم تفحصها:",["TPM 2.0 وإقلاع UEFI مع دعم Secure Boot","كارت شاشة منفصل","شاشة 4K"],"دي متطلبات أساسية لـ Windows 11."],
["m5","th",2,"العلاقة الشائعة بين نمط الإقلاع ونمط القرص:",["UEFI مع GPT، وLegacy BIOS مع MBR","UEFI مع MBR دائماً","Legacy مع GPT دائماً"],"عدم التطابق بيسبب رسائل رفض التثبيت."],
["m5","th",2,"الفرق الأساسي بين Upgrade وCustom:",["Upgrade يحتفظ بالملفات والبرامج، وCustom يتحكم في الأقسام ويعمل تثبيت نضيف","Upgrade أسرع ومفيهوش فرق","Custom بيحذف الجهاز دائماً"],"Custom هو خيار التثبيت النضيف."],
["m5","th",3,"ليه مفتاح استرداد BitLocker مهم قبل تعديلات BIOS أو الأقسام؟",["لأن التعديل ممكن يطلب المفتاح وبدونه البيانات تبقى غير متاحة","لأنه بيسرّع التثبيت","لأنه بيفعّل الويندوز"],"فقد المفتاح ممكن يعني فقد الوصول للبيانات."],
["m5","pr",3,"أثناء التثبيت ظهرت رسالة إن القسم المختار نمطه GPT وجهازك مقلع بالوضع القديم. الحل المنطقي:",["أقلع بوضع UEFI (لو مدعوم) أو أعيد تهيئة القرص بالنمط المناسب بعد نسخ احتياطي","أتجاهل الرسالة","أثبّت على قسم تاني من غير تفكير"],"لازم تطابق وضع الإقلاع مع نمط القرص."],
["m5","pr",3,"شاشة اختيار القسم فاضية ومفيش أقراص ظاهرة. سبب شائع:",["محتاج تعريف تخزين (مثل Intel RST) أو إعداد وضع القرص في BIOS","القرص دايماً تالف","الفلاشة صغيرة"],"التعريف أو الوضع بيمنع ظهور القرص."],
["m5","pr",2,"بعد التثبيت مفيش إنترنت ولا واي فاي. أول خطوة:",["ثبّت تعريف كارت الشبكة (من جهاز تاني أو فلاشة)","أعيد التثبيت من الأول","أغيّر الراوتر"],"التعريف الناقص هو الأكتر شيوعاً."],
["m5","pr",2,"بعد التثبيت ظهرت رسالة نظام التشغيل غير موجود والفلاشة لسه موصلة. التصرف:",["أشيل الفلاشة وأتأكد إن الإقلاع من قرص النظام","أعيد التثبيت فوراً","أمسح القرص"],"الإقلاع من الفلاشة بيسبب الرسالة."],
// ---------- m6 ----------
["m6","th",2,"طريقة تعطيل برامج بدء التشغيل غير الضرورية:",["Task Manager ثم Startup (أو من إعدادات التطبيقات)","حذف مجلد Windows","فصل الإنترنت"],"التعطيل من Startup بيسرّع الإقلاع."],
["m6","th",3,"مبدأ أقل الصلاحيات (Least Privilege):",["إعطاء المستخدم أقل صلاحيات تكفي لعمله فقط","إعطاء الجميع صلاحيات المسؤول","منع المستخدمين من فتح أي ملف"],"بيقلل الأخطاء والمخاطر الأمنية."],
["m6","th",3,"UAC في ويندوز:",["بيطلب تأكيداً أو بيانات مسؤول عند العمليات الحساسة","برنامج مضاد للفيروسات","أداة لتسريع الجهاز"],"ميزة أمان، متعطّلش."],
["m6","th",2,"الحساب المحلي مقابل حساب Microsoft:",["المحلي مرتبط بالجهاز فقط، وMicrosoft مرتبط بالإنترنت ويسمح بالمزامنة","هم نفس الشيء","المحلي دائماً أسرع"],"الفرق في الربط والمزامنة."],
["m6","pr",3,"شاشة زرقاء متكررة. من أين تبدأ لمعرفة السبب؟",["Event Viewer وكود الخطأ وآخر تغيير (تعريف أو تحديث)","أعمل فورمات فوراً","أغيّر الشاشة"],"السجلات وآخر تغيير هما أفضل بداية."],
["m6","pr",3,"أعطال غريبة في النظام ويُشتبه تلف ملفاته. أمر شائع للفحص والإصلاح:",["sfc /scannow من موجه أوامر بصلاحيات مسؤول","format c:","ipconfig /renew فقط"],"sfc يفحص ملفات النظام."],
["m6","pr",2,"موظف شايف مجلد مشترك لكن مش قادر يفتحه. أرجح سبب:",["صلاحيات المجلد لا تسمح له بالوصول","الراوتر بايظ","الرامات قليلة"],"المشكلة في الأذونات."],
["m6","pr",3,"عملية بتستهلك القرص 100% باستمرار. قبل ما تنهيها:",["أحدد هي إيه (تحديث أو فهرسة أو برنامج مشبوه) من Task Manager أو Resource Monitor","أنهي أي عملية فوراً","أعمل Restart للراوتر"],"التشخيص أولاً لتجنب تعطيل شيء مهم."],
// ---------- m7 ----------
["m7","th",2,"وظيفة DHCP في الشبكة:",["توزيع عناوين IP وباقي الإعدادات على الأجهزة تلقائياً","ترجمة أسماء المواقع إلى عناوين IP","تشفير الاتصال بالإنترنت"],"DHCP يوزّع الإعدادات تلقائياً، أما الترجمة فهي DNS."],
["m7","th",3,"جهاز A عنوانه 192.168.1.10 وجهاز B عنوانه 192.168.2.10، وقناع الشبكة لكل منهما 255.255.255.0. العلاقة بينهما:",["في شبكتين مختلفتين ويحتاجان راوتر للتواصل","في نفس الشبكة ويتواصلان مباشرة","لا يمكن أن يتواصلا أبداً"],"الرقم الثالث مختلف مع قناع /24، فهما شبكتان مختلفتان."],
["m7","th",2,"الفرق الأساسي بين السويتش والراوتر:",["السويتش يوصّل الأجهزة داخل نفس الشبكة، والراوتر يوصّل بين شبكات مختلفة","السويتش للواي فاي فقط والراوتر للكابلات فقط","هما جهاز واحد باسمين"],"الراوتر هو اللي بيربط الشبكة المحلية بالإنترنت."],
["m7","th",3,"البوابة الافتراضية (Default Gateway) هي:",["عنوان الراوتر اللي الجهاز يبعت له الحزم الموجهة خارج شبكته المحلية","عنوان الموقع اللي بتفتحه","رقم سرعة الإنترنت"],"أي وجهة خارج الشبكة المحلية تمر عبر البوابة."],
["m7","pr",2,"ipconfig يعرض عنواناً يبدأ بـ 169.254. المعنى والخطوة الأولى:",["الجهاز لم يحصل على عنوان من DHCP، فأفحص الكابل أو الواي فاي وتشغيل DHCP في الراوتر","الإنترنت سريع جداً","كارت الشبكة احترق بالتأكيد"],"169.254 عنوان تلقائي بيظهر عند فشل الوصول لـ DHCP."],
["m7","pr",3,"ping 8.8.8.8 بيرد، لكن ping google.com بيقول إنه مش لاقي المضيف. أرجح مشكلة:",["DNS (إعدادات أو خدمة ترجمة الأسماء)","كارت الشبكة تالف","الكابل مقطوع"],"الاتصال بالعنوان نجح، فالمشكلة في ترجمة الأسماء."],
["m7","pr",3,"جهاز واحد فقط: ping لعنوان الراوتر (الـ Gateway) بيفشل، وباقي الأجهزة تعمل بشكل طبيعي. أرجح مكان العطل:",["اتصال الجهاز نفسه بالشبكة (كابل أو واي فاي أو كارت الشبكة أو إعدادات IP)","مزوّد خدمة الإنترنت","موقع الويب الخارجي"],"باقي الأجهزة شغالة، فالعطل محلي في هذا الجهاز."],
["m7","pr",2,"الواي فاي ضعيف في ركن معين من المكتب فقط. تصرف مناسب:",["تحسين توزيع الإشارة: تغيير مكان الراوتر أو إضافة Access Point أو تغيير القناة","تغيير نظام تشغيل كل الأجهزة","عمل فورمات للراوتر فوراً"],"المشكلة في تغطية الإشارة، والحل بتحسين التوزيع."],
// ---------- توسعة بنك الأسئلة (3 مستويات + مشتتات متقاربة من نفس المجال) ----------
["m1","th",1,"أي شق على المازربورد مخصص عادةً لتركيب كارت الشاشة المنفصل؟",["PCIe x16","PCIe x1","M.2 Key-E"],"شق PCIe x16 هو الأطول والأعلى عرض نطاق ترددي لكروت الشاشة."],
["m1","pr",2,"بعد تركيب رامتين DDR4 في شقين متجاورين اشتغل الجهاز، لكن بدون Dual Channel. التصرف الصحيح؟",["نقل إحدى الرامتين حسب دليل المازربورد غالباً للشق 2 و4","تفعيل XMP فقط دون تغيير أماكن الرامات","رفع جهد الرامات من BIOS"],"تفعيل Dual Channel يتطلب تركيب الرامتين في قناتين مختلفتين حسب دليل المازربورد."],
["m1","pr",3,"لو ركّبت معالجاً على مازربورد بـ BIOS أقدم من إصدار دعم المعالج، ما العرض المتوقع؟",["المراوح تدور دون صورة أو إقلاع لأن الشريحة لا تتعرف على المعالج","يقلع الجهاز لكن الرامات تظهر بنصف السعة","يقلع النظام ثم يغلق عند فتح الألعاب فقط"],"عدم دعم إصدار BIOS للمعالج يمنع إتمام POST من البداية."],
["m2","th",1,"أي مؤشر LED على المازربورد يشير عادةً لفشل التعرف على كارت الشاشة أو خرج الصورة؟",["VGA","DRAM","BOOT"],"مؤشر VGA مخصص لمسار العرض وكارت الشاشة أثناء POST."],
["m2","pr",2,"بعد نقل كيس الجهاز من مكتب لآخر، لم تظهر صورة مع أن جميع المراوح تدور. أول اختبار عزل منطقي:",["إعادة تثبيت الرامات وكارت الشاشة ومراجعة كابل EPS","إجراء Clear CMOS وتحديث BIOS مباشرة","استبدال بطارية CMOS أولاً"],"النقل والاهتزاز غالباً يفكّان تثبيت الرامات أو الكارت أو الكابلات."],
["m2","pr",3,"عند تشغيل الجهاز بأقل قطع (Minimal Config) نجح الإقلاع، لكن بمجرد توصيل قرص SATA توقف POST. التفسير الأقرب:",["القرص أو كابل البيانات/الطاقة الخاص به يسبب قفلة أو خطأ تحكم","تعريف كارت الشاشة غير متوافق مع القرص","الرامات لا تدعم وضع Dual Channel"],"العزل التدريجي أثبت أن العطل محصور في القطعة المضافة أخيراً أو كابلها."],
["m7","th",1,"أي بروتوكول مسؤول عن تحويل اسم الموقع إلى عنوان IP؟",["DNS","DHCP","NAT"],"DNS يترجم الأسماء إلى عناوين IP، بينما DHCP يوزّع العناوين وNAT يترجم العناوين بين الشبكات."],
["m7","th",2,"جهاز عنوانه 192.168.10.25 بقناع 255.255.255.0 ويريد الوصول لجهاز 192.168.20.25. لمن يرسل الحزمة أولاً؟",["Default Gateway","DNS Server","DHCP Server"],"الاختلاف في الجزء الثالث مع قناع /24 يعني شبكة مختلفة، فتخرج الحزمة عبر البوابة الافتراضية."],
["m7","pr",3,"أمر ipconfig أظهر IP صحيحاً وقناعاً صحيحاً، لكن ping للبوابة ينجح وping لعنوان 8.8.8.8 يفشل بينما أجهزة أخرى تعمل بالإنترنت. السبب الأقرب:",["قاعدة جدار حماية/حظر أو مشكلة NAT على الراوتر لهذا العنوان","تلف كابل الشبكة أو منفذ RJ45 بالجهاز","عدم وصول الجهاز لخادم DHCP"],"نجاح ping للبوابة يثبت سلامة الطبقة الفيزيائية وIP المحلي، فالعطل في التوجيه أو الفلترة بعد البوابة."]
];

var SUPABASE_URL = "https://usmlabdizlxamijxnudr.supabase.co";
var SUPABASE_ANON_KEY = "sb_publishable_WX6ru32Za1xgRsPcWENjqA_CBgt92KV";

function shuffle(a){a=a.slice();for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=a[k];a[k]=a[j];a[j]=t}return a}
function qs(mid){return Q.filter(function(x){return x[0]===mid})}
function pickQuestions(mid, count, level){
  var pool = qs(mid);
  if (level && level !== "all") {
    var lv = parseInt(level, 10);
    var exact = pool.filter(function(x){ return x[2] === lv; });
    if (exact.length >= 1) pool = exact;
  }
  var histKey = "acad_q_hist_" + mid + "_" + (level || "all");
  var seen = [];
  try { seen = JSON.parse(localStorage.getItem(histKey) || "[]") || []; } catch (e) { seen = []; }

  var fresh = pool.filter(function(q){ return seen.indexOf(q[3]) === -1; });
  var chosenSource = fresh.length >= Math.min(count || pool.length, pool.length) ? fresh : pool;
  var picked = shuffle(chosenSource).slice(0, count || chosenSource.length);

  try {
    var nextSeen = picked.map(function(q){ return q[3]; });
    localStorage.setItem(histKey, JSON.stringify(nextSeen));
  } catch (e) {}
  return picked;
}
function mod(id){return MODS.filter(function(m){return m.id===id})[0]}
var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}},del:function(k){try{localStorage.removeItem(k)}catch(e){}}};
function jp(s,d){try{var v=JSON.parse(s);return v==null?d:v}catch(e){return d}}

var audioCtx = null;
function playBeepPattern(pattern){
  if (!Array.isArray(pattern) || !pattern.length) return;
  var Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") audioCtx.resume();

  var S_MS = 150, L_MS = 500, GAP_MS = 120;
  var t = audioCtx.currentTime + 0.05;

  pattern.forEach(function(item){
    var durMs = 0;
    var isBeep = false;

    if (item === "short" || item === S_MS) {
      durMs = S_MS;
      isBeep = true;
    } else if (item === "long" || item === L_MS) {
      durMs = L_MS;
      isBeep = true;
    } else if (typeof item === "number" && item > 0) {
      t += item / 1000;
      return;
    } else if (item === "pause") {
      t += 0.35;
      return;
    }

    if (isBeep) {
      var dur = durMs / 1000;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1000, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
      gain.gain.setValueAtTime(0.25, t + Math.max(0.02, dur - 0.02));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
      t += dur + (GAP_MS / 1000);
    }
  });
}

function merge(a,b){
  a=a||{};b=b||{};
  var out={done:{},read:{},tests:{},exams:{},interviews:[],name:b.name||a.name||""};
  ["done","read"].forEach(function(k){out[k]=Object.assign({},a[k]||{},b[k]||{})});
  [a.tests||{},b.tests||{}].forEach(function(src){Object.keys(src).forEach(function(id){
    var x=src[id],o=out.tests[id];
    if(!o){out.tests[id]=Object.assign({},x)}
    else{var win=(x.best||0)>=(o.best||0)?x:o;out.tests[id]=Object.assign({},o,x,{best:Math.max(o.best||0,x.best||0),passed:!!(o.passed||x.passed),th:win.th,pr:win.pr})}
  })});
  var seen={};(a.interviews||[]).concat(b.interviews||[]).forEach(function(r){if(r&&r.id&&!seen[r.id]){seen[r.id]=1;out.interviews.push(r)}});
  out.interviews.sort(function(p,q){return p.id-q.id});
  return out;
}

var sb=null;
function hasSupabase(){
  return !!(window.supabase && typeof window.supabase.createClient === "function" &&
    SUPABASE_URL && SUPABASE_URL.indexOf("YOUR_SUPABASE_URL") === -1 &&
    SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.indexOf("YOUR_SUPABASE_ANON_KEY") === -1);
}
function client(){
  if(!hasSupabase())return null;
  if(!sb)sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  return sb;
}

function normalizeRole(r){
  var v=(r||"student").toString().trim().toLowerCase();
  if(v==="manager"||v==="admin")return "manager";
  return "student";
}

function normalizeStatus(st){
  return (st||"pending").toString().trim().toLowerCase();
}

function statusBlockMessage(st){
  if(normalizeStatus(st)==="rejected")return "تم رفض طلب انضمامك من قِبل الإدارة.";
  return "حسابك قيد المراجعة، برجاء انتظار موافقة المدير قبل الدخول على المنصة.";
}

async function blockUnapprovedSession(st){
  var msg=statusBlockMessage(st);
  Auth.clear();
  if(hasSupabase()){
    try{await client().auth.signOut();}catch(e){}
  }
  var err=new Error(msg);
  err.code="ACCOUNT_NOT_APPROVED";
  err.status=normalizeStatus(st);
  throw err;
}

function cacheUserSession(user,profileRow){
  var email=(user&&user.email)||"";
  var role=normalizeRole(profileRow&&profileRow.role);
  var st=role==="manager"?"approved":normalizeStatus(profileRow&&profileRow.status);
  if(st!=="approved"){
    Auth.clear();
    return null;
  }
  var prof={
    username:email,
    email:email,
    id:user.id,
    name:(profileRow&&profileRow.full_name)||(user.user_metadata&&user.user_metadata.full_name)||email.split("@")[0]||"مستخدم",
    role:role,
    status:st
  };
  LS.set("acad_mode","supabase");
  LS.set("acad_session",email);
  LS.set("acad_profile",JSON.stringify(prof));
  var merged=merge(Store.get(),(profileRow&&profileRow.progress)||{});
  if(!merged.name)merged.name=prof.name;
  Store.save(merged);
  return prof;
}

async function fetchOrCreateProfile(user,fallbackName){
  var c=client();
  var res=await c.from("profiles").select("*").eq("id",user.id).maybeSingle();
  if(res.error)throw new Error(res.error.message);
  if(res.data)return res.data;
  var insertPayload={
    id:user.id,
    email:user.email||"",
    full_name:fallbackName||(user.user_metadata&&user.user_metadata.full_name)||"",
    role:"student",
    status:"pending",
    progress:{}
  };
  var ins=await c.from("profiles").insert(insertPayload).select("*").maybeSingle();
  if(ins.error)return insertPayload;
  return ins.data||insertPayload;
}

var Auth={
  serverMode:function(){return hasSupabase()||LS.get("acad_mode")==="server"||LS.get("acad_mode")==="supabase"},
  detect:function(){
    if(hasSupabase()){
      LS.set("acad_mode","supabase");
      var c=client();
      return c.auth.getSession().then(async function(s){
        var session=s&&s.data&&s.data.session;
        if(session&&session.user){
          try{
            var pRow=await fetchOrCreateProfile(session.user);
            var role=normalizeRole(pRow&&pRow.role);
            var st=role==="manager"?"approved":normalizeStatus(pRow&&pRow.status);
            if(st!=="approved"){
              Auth.clear();
              try{await c.auth.signOut();}catch(e){}
              return {provider:"supabase",invite:false,blockedStatus:st};
            }
            cacheUserSession(session.user,pRow);
          }catch(e){}
        }
        return {provider:"supabase",invite:false};
      }).catch(function(){return {provider:"supabase",invite:false}});
    }
    var ctrl=typeof AbortController!=="undefined"?new AbortController():null,t=ctrl?setTimeout(function(){ctrl.abort()},3000):null;
    return fetch("api/config",{cache:"no-store",signal:ctrl?ctrl.signal:undefined}).then(function(r){if(t)clearTimeout(t);return r.ok?r.json():null}).then(function(j){
      if(j&&j.server){LS.set("acad_mode","server");return j}LS.set("acad_mode","local");return null}).catch(function(){LS.set("acad_mode","local");return null});
  },
  clear:function(){
    var u=LS.get("acad_session");
    LS.del("acad_token");LS.del("acad_profile");LS.del("acad_session");
    if(u&&Auth.serverMode())LS.del("acad:u:"+u);
  },
  users:function(){return jp(LS.get("acad_users"),{})},
  saveUsers:function(u){LS.set("acad_users",JSON.stringify(u))},
  current:function(){return LS.get("acad_session")||""},
  profile:function(){
    if(hasSupabase()){
      var p=jp(LS.get("acad_profile"),null);
      if(!p||!p.email||!p.status)return null;
      var role=normalizeRole(p.role);
      var st=role==="manager"?"approved":normalizeStatus(p.status);
      if(st!=="approved"){
        Auth.clear();
        return null;
      }
      return Object.assign({},p,{role:role,status:st});
    }
    if(LS.get("acad_mode")==="server"){var sp=jp(LS.get("acad_profile"),null);return(sp&&LS.get("acad_token"))?sp:null}
    var u=Auth.users()[Auth.current()];return u?{username:Auth.current(),name:u.name,role:normalizeRole(u.role),status:u.status||"approved"}:null},
  require:function(){var p=Auth.profile();if(!p){location.replace("login.html");return null}return p},
  logout:function(){
    var go=function(){Auth.clear();location.replace("login.html")};
    if(hasSupabase()){client().auth.signOut().then(go,go);return}
    if(LS.get("acad_mode")==="server"){Auth.api("logout",{method:"POST",noRedirect:true}).then(go,go)}else go();
  },
  ok:function(){return hasSupabase()||LS.get("acad_mode")==="server"||!!(window.crypto&&crypto.subtle)},
  b64:function(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf)))},
  unb64:function(t){return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)})},
  hash:function(pw,salt){
    return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]).then(function(k){
      return crypto.subtle.deriveBits({name:"PBKDF2",salt:salt,iterations:150000,hash:"SHA-256"},k,256)}).then(Auth.b64)
  },
  validEmail:function(em){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)},
  register:function(email,name,pw){
    email=(email||"").trim().toLowerCase();name=(name||"").trim();
    if(!Auth.validEmail(email))return Promise.reject("اكتب بريد إلكتروني صحيح.");
    if(!name)return Promise.reject("اكتب اسمك الكامل.");
    if((pw||"").length<6)return Promise.reject("كلمة السر لازم تكون 6 أحرف على الأقل.");
    if(hasSupabase()){
      return client().auth.signUp({
        email:email,
        password:pw,
        options:{data:{full_name:name}}
      }).then(async function(res){
        if(res.error)throw new Error(res.error.message||"تعذر إنشاء الحساب.");
        if(res.data&&res.data.session&&res.data.user){
          var pRow=await fetchOrCreateProfile(res.data.user,name);
          var role=normalizeRole(pRow&&pRow.role);
          var st=role==="manager"?"approved":normalizeStatus(pRow&&pRow.status);
          if(st!=="approved"){
            Auth.clear();
            try{await client().auth.signOut();}catch(e){}
            return {role:role,status:st,needsConfirm:false,pendingApproval:true,message:statusBlockMessage(st)};
          }
          var prof=cacheUserSession(res.data.user,pRow);
          return {role:prof.role,status:prof.status,needsConfirm:false};
        }
        return {role:"student",status:"pending",needsConfirm:true};
      });
    }
    var us=Auth.users();if(us[email])return Promise.reject("البريد الإلكتروني ده مسجل بالفعل.");
    var salt=crypto.getRandomValues(new Uint8Array(16));
    return Auth.hash(pw,salt).then(function(h){
      var first=Object.keys(us).length===0;
      us[email]={name:name,role:first?"manager":"student",status:"approved",salt:Auth.b64(salt),hash:h,created:new Date().toISOString()};
      Auth.saveUsers(us);
      LS.set("acad_session",email);
      return {role:us[email].role,status:us[email].status,needsConfirm:false};
    });
  },
  login:function(email,pw){
    email=(email||"").trim().toLowerCase();
    if(!Auth.validEmail(email))return Promise.reject("اكتب بريد إلكتروني صحيح.");
    if(hasSupabase()){
      return client().auth.signInWithPassword({email:email,password:pw||""}).then(async function(res){
        if(res.error)return false;
        var pRow=await fetchOrCreateProfile(res.data.user);
        var role=normalizeRole(pRow&&pRow.role);
        var st=role==="manager"?"approved":normalizeStatus(pRow&&pRow.status);
        if(st!=="approved"){
          await blockUnapprovedSession(st);
        }
        cacheUserSession(res.data.user,pRow);
        return true;
      });
    }
    var u=Auth.users()[email];if(!u)return Promise.resolve(false);
    var stLocal=normalizeRole(u.role)==="manager"?"approved":normalizeStatus(u.status);
    if(stLocal!=="approved")return Promise.reject(statusBlockMessage(stLocal));
    return Auth.hash(pw||"",Auth.unb64(u.salt)).then(function(h){if(h!==u.hash)return false;LS.set("acad_session",email);return true});
  },
  setPassword:function(username,pw){
    if((pw||"").length<6)return Promise.reject("كلمة السر لازم تكون 6 أحرف على الأقل.");
    if(hasSupabase())return Promise.reject("تغيير كلمة سر مستخدم آخر من لوحة الإدارة يتطلب إعداد صلاحية إدارية على Supabase.");
    var us=Auth.users();if(!us[username])return Promise.reject("الحساب غير موجود.");
    var salt=crypto.getRandomValues(new Uint8Array(16));
    return Auth.hash(pw,salt).then(function(h){us[username].salt=Auth.b64(salt);us[username].hash=h;Auth.saveUsers(us)});
  },
  changePassword:function(oldp,newp){
    if((newp||"").length<6)return Promise.reject("كلمة السر لازم تكون 6 أحرف على الأقل.");
    if(hasSupabase()){
      return client().auth.updateUser({password:newp}).then(function(res){
        if(res.error)throw new Error(res.error.message||"تعذر تغيير كلمة السر.");
      });
    }
    var me=Auth.current();var us=Auth.users(),u=us[me];
    return Auth.hash(oldp||"",Auth.unb64(u.salt)).then(function(h){
      if(h!==u.hash)return Promise.reject("كلمة السر الحالية غير صحيحة.");
      var salt=crypto.getRandomValues(new Uint8Array(16));return Auth.hash(newp,salt).then(function(h2){u.salt=Auth.b64(salt);u.hash=h2;Auth.saveUsers(us)})});
  },
  dataOf:function(username){var m=jp(LS.get("acad:u:"+username),{});m.read=m.read||{};m.tests=m.tests||{};m.done=m.done||{};m.interviews=m.interviews||[];return m},
  admin:{
    list:function(){
      if(hasSupabase()){
        return client().from("profiles").select("*").then(function(res){
          if(res.error)throw new Error(res.error.message);
          return (res.data||[]).map(function(row){
            var d=merge({},row.progress||{});
            var role=normalizeRole(row.role);
            var st=role==="manager"?"approved":normalizeStatus(row.status);
            return {
              id:row.id,
              username:row.email||row.id,
              name:row.full_name||row.email||"مستخدم",
              role:role,
              status:st,
              data:d
            };
          });
        });
      }
      var us=Auth.users();return Promise.resolve(Object.keys(us).map(function(k){return {username:k,name:us[k].name,role:normalizeRole(us[k].role),status:us[k].status||"approved",data:Auth.dataOf(k)}}));
    },
    setStatus:function(u,nextStatus,id){
      var st=normalizeStatus(nextStatus);
      if(["pending","approved","rejected"].indexOf(st)===-1)return Promise.reject("حالة غير صالحة.");
      if(hasSupabase()){
        var q=client().from("profiles").update({status:st,updated_at:new Date().toISOString()});
        if(id)q=q.eq("id",id);
        else q=q.eq("email",u);
        return q.then(function(res){
          if(res.error)throw new Error(res.error.message);
        });
      }
      var us=Auth.users();if(us[u])us[u].status=st;Auth.saveUsers(us);return Promise.resolve();
    },
    remove:function(u){
      if(hasSupabase())return Promise.reject("حذف حساب من auth.users يتطلب صلاحية إدارية من لوحة Supabase.");
      var us=Auth.users();delete us[u];Auth.saveUsers(us);LS.del("acad:u:"+u);return Promise.resolve();
    },
    setRole:function(u,role){
      var cleanRole=normalizeRole(role);
      if(hasSupabase()){
        var patch={role:cleanRole,updated_at:new Date().toISOString()};
        if(cleanRole==="manager")patch.status="approved";
        return client().from("profiles").update(patch).eq("email",u).then(function(res){
          if(res.error)throw new Error(res.error.message);
        });
      }
      var us=Auth.users();if(us[u])us[u].role=cleanRole;Auth.saveUsers(us);return Promise.resolve();
    }
  }
};

var pushT=null;
var Store={
  key:function(){return "acad:u:"+Auth.current()},
  get:function(){var m=jp(LS.get(Store.key()),{});
    m.done=m.done||{};m.exams=m.exams||{};m.read=m.read||{};m.tests=m.tests||{};m.interviews=m.interviews||[];m.name=m.name||"";return m},
  save:function(m){LS.set(Store.key(),JSON.stringify(m))},
  update:function(fn){var m=Store.get();fn(m);Store.save(m);Store.schedulePush();return m},
  schedulePush:function(){if(!hasSupabase())return;clearTimeout(pushT);pushT=setTimeout(Store.push,600)},
  push:function(){
    if(!hasSupabase())return Promise.resolve();
    return client().auth.getSession().then(async function(s){
      var session=s&&s.data&&s.data.session;
      if(!session||!session.user)return;
      var cur=Store.get();
      var cachedProf=jp(LS.get("acad_profile"),null);
      var row={
        id:session.user.id,
        email:session.user.email||"",
        full_name:cur.name||(session.user.user_metadata&&session.user.user_metadata.full_name)||"",
        progress:cur,
        updated_at:new Date().toISOString()
      };
      if(cachedProf&&cachedProf.status)row.status=cachedProf.status;
      var res=await client().from("profiles").upsert(row,{onConflict:"id"}).select("*").maybeSingle();
      if(!res.error&&res.data){
        var merged=merge(cur,res.data.progress||{});
        if(res.data.full_name)merged.name=res.data.full_name;
        Store.save(merged);
        if(cachedProf&&res.data.status){
          cachedProf.status=res.data.status;
          LS.set("acad_profile",JSON.stringify(cachedProf));
        }
      }
    }).catch(function(){});
  },
  pull:function(){
    if(!hasSupabase())return Promise.resolve(false);
    return client().auth.getSession().then(async function(s){
      var session=s&&s.data&&s.data.session;
      if(!session||!session.user)return false;
      var pRow=await fetchOrCreateProfile(session.user);
      var role=normalizeRole(pRow&&pRow.role);
      var st=role==="manager"?"approved":normalizeStatus(pRow&&pRow.status);
      if(st!=="approved"){
        Auth.clear();
        try{await client().auth.signOut();}catch(e){}
        return false;
      }
      cacheUserSession(session.user,pRow);
      return true;
    }).catch(function(){return false});
  }
};

window.addEventListener("pagehide",function(){if(pushT){clearTimeout(pushT);pushT=null;Store.push()}});
window.BANK={MODS:MODS,Q:Q,shuffle:shuffle,qs:qs,pickQuestions:pickQuestions,mod:mod,playBeepPattern:playBeepPattern,Store:Store,Auth:Auth,merge:merge,SCEN:{},TICKETS:[],
  VERSION:"9.2-supabase",
  CHANGELOG:[
    {v:"9.2-supabase",items:["ربط الحسابات والملف الشخصي والتقدم سحابياً عبر Supabase","تسجيل الدخول بالبريد الإلكتروني ومزامنة التقدم عبر جميع الأجهزة"]},
    {v:"9.1",items:["وحدة البريد الإلكتروني وسيرفر الميل","وحدة السوفتوير والبرامج وأعطالها","محاكاة التذاكر الفنية (طابور من 6 تذاكر)"]},
    {v:"9",items:["وحدات التأسيس: الكمبيوتر من الصفر وخريطة ICDL وA+","صورة الأكاديمية والاسم","دعم الدخول الحقيقي بخادم (اختياري)"]}
  ]};
})();