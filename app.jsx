const { useState, useMemo } = React;

const CHANNEL_URL = 'https://www.youtube.com/@Khareg_AlNass';

const QUESTIONS = [
  {
    q: 'عندما ينتقدك شخص أمام الآخرين بنبرة حادة، ما رد فعلك الأول؟',
    axis: 'composure',
    options: [
      { label: 'أرد فوراً بنفس الحدة لأدافع عن نفسي', scores: { composure: 5, reading: 10, boundaries: 15, persuasion: 5 } },
      { label: 'أصمت 3 ثوانٍ وأنظر في عينيه بهدوء قبل الرد', scores: { composure: 25, reading: 20, boundaries: 20, persuasion: 20 } },
      { label: 'أبتسم بمجاملة وأحاول إنهاء الموقف بسرعة', scores: { composure: 15, reading: 10, boundaries: 5, persuasion: 10 } },
    ],
  },
  {
    q: 'شخص في محيط عملك يبتعد عنك رغم أنك تساعده دائماً، كيف تتعامل؟',
    axis: 'boundaries',
    options: [
      { label: 'أضاعف مساعدتي له ليشعر بالامتنان', scores: { composure: 10, reading: 5, boundaries: 0, persuasion: 5 } },
      { label: 'أتوقف عن العطاء المجاني وأطلب منه استشارة أو معروفاً صغيراً (تأثير فرانكلين)', scores: { composure: 20, reading: 25, boundaries: 25, persuasion: 25 } },
      { label: 'أقاطعه تماماً وأواجهه بجحوده', scores: { composure: 5, reading: 10, boundaries: 15, persuasion: 5 } },
    ],
  },
  {
    q: 'في مفاوضة مهمة على سعر أو راتب، عرض الطرف الآخر رقماً أقل مما تستحق ثم سكت:',
    axis: 'persuasion',
    options: [
      { label: 'أملأ الصمت بسرعة وأشرح له لماذا أحتاج الرقم الأعلى', scores: { composure: 10, reading: 10, boundaries: 10, persuasion: 5 } },
      { label: 'أستخدم الصمت الاستراتيجي مع إيماءة هادئة وأسأله: "كيف نصل لنقطة عادلة؟"', scores: { composure: 25, reading: 20, boundaries: 20, persuasion: 25 } },
      { label: 'أقبل بالعرض خوفاً من خسارة الفرصة', scores: { composure: 10, reading: 5, boundaries: 0, persuasion: 0 } },
    ],
  },
  {
    q: 'عندما يحقق مشروعك نجاحاً كبيراً ويمدحك الجميع، ما الصوت الداخلي في عقلك؟',
    axis: 'composure',
    options: [
      { label: 'أخشى أن يكتشفوا أنني لست بهذه الكفاءة (متلازمة المحتال)', scores: { composure: 5, reading: 15, boundaries: 10, persuasion: 10 } },
      { label: 'أراجع أسباب النجاح بموضوعية وأخطط للخطوة التالية', scores: { composure: 25, reading: 20, boundaries: 20, persuasion: 20 } },
      { label: 'أقلل من جهدي وأقول "كان مجرد حظ"', scores: { composure: 10, reading: 10, boundaries: 5, persuasion: 5 } },
    ],
  },
  {
    q: 'أثناء حديثك مع شخص، لاحظت أنه يكرر لمس رقبته أو يبعد قدميه عن اتجاهك:',
    axis: 'reading',
    options: [
      { label: 'لا أنتبه لهذه التفاصيل وأكمل كلامي بنفس السرعة', scores: { composure: 10, reading: 0, boundaries: 10, persuasion: 5 } },
      { label: 'أقرأها كإشارة توتر أو رغبة في الانسحاب فأغيّر نبرتي وأفتح له مساحة للكلام', scores: { composure: 20, reading: 25, boundaries: 15, persuasion: 25 } },
      { label: 'أضغط عليه أكثر لأحصل على إجابة', scores: { composure: 5, reading: 10, boundaries: 10, persuasion: 0 } },
    ],
  },
  {
    q: 'كيف تتعامل مع شخص يطلب منك خدمة تستهلك وقتك في وقت مزدحم؟',
    axis: 'boundaries',
    options: [
      { label: 'أوافق وأضغط على نفسي حتى لا يغضب', scores: { composure: 10, reading: 10, boundaries: 0, persuasion: 5 } },
      { label: 'أعتذر بلباقة مع تقديم بديل محدد بوقتي المتاح', scores: { composure: 20, reading: 15, boundaries: 25, persuasion: 20 } },
      { label: 'أتهرب ولا أرد على رسائله', scores: { composure: 5, reading: 5, boundaries: 10, persuasion: 0 } },
    ],
  },
];

const SCENARIOS = [
  {
    id: 's1',
    title: 'خصم عنيد في العمل يقلل من أفكارك أمام المدير',
    videoRef: 'تأثير بنجامين فرانكلين — الإقناع الصامت',
    choices: [
      { text: 'تهاجم أفكاره في الاجتماع القادم لتثبت تفوقك', win: false, analysis: 'المواجهة العلنية ترفع دفاعية الخصم وتجعلك تبدو انفعالياً أمام الإدارة.' },
      { text: 'تطلب منه بعد الاجتماع رأيه في جزئية صغيرة يبرع فيها ثم تشكره بصدق', win: true, analysis: 'ضربة معلم! «التنافر المعرفي» يجبر عقله على تبرير مساعدته لك بالاحترام والمودة بدل العداء.' },
      { text: 'تشتكي للمدير مباشرة من أسلوبه', win: false, analysis: 'الشكوى المباشرة قد تظهرك ضعيفاً وتصنع صراعاً شخصياً لا ينتهي.' },
    ],
  },
  {
    id: 's2',
    title: 'عميل أو مدير يضغط عليك لتقليل السعر أو قبول شروط غير عادلة',
    videoRef: 'رقعة الشطرنج — فن التفاوض الصامت',
    choices: [
      { text: 'تبرر تكلفتك بسرعة وبانفعال', win: false, analysis: 'كثرة التبرير في التفاوض علامة ضعف تُفقدك هيبة القيمة التي تقدمها.' },
      { text: 'تصمت 4 ثوانٍ وتقول بهدوء: "الجودة التي تطلبها لها ثمنها — ما الجزء الذي تفضل تعديله ليناسب ميزانيتك؟"', win: true, analysis: 'الصمت ينقل الضغط النفسي للطرف الآخر، والسؤال يحوّله من مهاجم إلى شريك في الحل.' },
      { text: 'توافق فوراً على خصم 30% لتنهي النقاش', win: false, analysis: 'الاستسلام السريع يزرع شكاً في قيمة خدمتك ويجعله يطلب تنازلات أكبر لاحقاً.' },
    ],
  },
  {
    id: 's3',
    title: 'قبل عرض مهم، تشعر فجأة أنك «مزيف» وقد تنكشف أمام الجميع',
    videoRef: 'متلازمة المحتال — الفخ الذي يسقط فيه الأذكياء',
    choices: [
      { text: 'تلغي أو تؤجل العرض حتى تشعر بالكمال', win: false, analysis: 'الانتظار للكمال يغذي متلازمة المحتال ويسرق منك الفرص الحقيقية.' },
      { text: 'تفصل «الشعور» عن «الحقائق»: تكتب 3 إنجازات مثبتة بالأرقام وتدخل بتركيز على مساعدة الحضور لا إبهارهم', win: true, analysis: 'تحويل التركيز من «تقييم ذاتك» إلى «تقديم قيمة للآخر» يطفئ القلق فوراً.' },
      { text: 'تبالغ في استعراض معلومات معقدة لتبدو ذكياً', win: false, analysis: 'التعقيد المتصنع يخلق مسافة مع الجمهور ويزيد توترك الداخلي.' },
    ],
  },
];

function MindLogo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 pulse-soft">
      <defs>
        <linearGradient id="khGold" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2DC9B" />
          <stop offset="55%" stopColor="#D8B86C" />
          <stop offset="100%" stopColor="#A6832E" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="14" fill="#060B18" stroke="url(#khGold)" strokeWidth="2" />
      <path d="M24 11C17.9 11 13 15.6 13 21.3C13 24.8 14.9 27.9 17.8 29.7V34H30.2V29.7C33.1 27.9 35 24.8 35 21.3C35 15.6 30.1 11 24 11Z" stroke="url(#khGold)" strokeWidth="2" />
      <path d="M20 37H28" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="21" r="3" fill="#38BDF8" />
      <path d="M24 14V18M24 24V28M17 21H21M27 21H31" stroke="url(#khGold)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function analyzeSituation(input) {
  const q = (input || '').trim();
  if (!q) return null;
  if (q.includes('تجاهل') || q.includes('مدير') || q.includes('شغل') || q.includes('عدو') || q.includes('يكره')) {
    return {
      mindRead: 'الطرف الآخر إما يشعر بتهديد غير معلن لمكانته، أو يختبر ثباتك الانفعالي ليرى إن كنت ستفقد هدوءك.',
      move: 'استخدم «الاستثمار المعكوس» (تأثير فرانكلين): لا تلاحقه بالود، بل اطلب منه استشارة مهنية دقيقة لمدة دقيقتين ثم اشكره باحترافية.',
      trap: 'تجنب الشكوى أو المواجهة الانفعالية؛ فالعقل البشري يميل لمن يمنحه شعوراً بالأهمية لا لمن يجادله.',
    };
  }
  if (q.includes('استغلال') || q.includes('صاحب') || q.includes('فلوس') || q.includes('عطاء') || q.includes('سلف')) {
    return {
      mindRead: 'اعتياد الطرف الآخر على عطائك بلا حدود حوّل فضلك في عقله إلى «حق مكتسب»، وربما يشعر بضيق غير واعٍ من دَينه المعنوي لك.',
      move: 'ضع حداً واضحاً بصوت هادئ وبجملة واحدة: «أقدّر علاقتنا، لكن التزاماتي الحالية لا تسمح لي بهذا الآن».',
      trap: 'لا تقدم 5 أعذار ومبررات؛ كثرة التبرير تفتح باب الجدال وتجعل الحدود تبدو قابلة للتفاوض.',
    };
  }
  if (q.includes('توتر') || q.includes('خوف') || q.includes('مقابلة') || q.includes('تردد') || q.includes('ثقة')) {
    return {
      mindRead: 'عقلك يضخّم احتمالات الرفض لأنه يركز على «صورتك» بدلاً من «المهمة»، وهو نمط كلاسيكي لمتلازمة المحتال.',
      move: 'طبّق قاعدة الـ 3 ثوانٍ: تنفس ببطء، اخفض سرعة كلامك 15%، وابدأ بسؤال ذكي للطرف الآخر لتنتقل من موقع «المُختبَر» إلى موقع «المُحاوِر».',
      trap: 'لا تحاول إخفاء توترك بالكلام السريع؛ البطء الواثق هو أقوى إشارة للقيادة في لغة الجسد.',
    };
  }
  return {
    mindRead: 'كل موقف اجتماعي أو مهني محكوم بدافعيْن: الحاجة للأمان أو الحاجة للتقدير. الطرف الآخر يتصرف غالباً لحماية إحدى هاتين الحاجتين.',
    move: 'راقب نبرة صوته ولغة جسده لـ 10 ثوانٍ، اعكس مشاعره بكلمة هادئة («أتفهم أن هذا مهم بالنسبة لك»)، ثم اطرح خيارين واضحين.',
    trap: 'لا تحاول الفوز بالجدال اللفظي؛ الفائز الحقيقي هو من يدير اتجاه الحوار بهدوء.',
  };
}

function App() {
  const [tab, setTab] = useState('test');
  const [step, setStep] = useState(0);
  const [totals, setTotals] = useState({ composure: 0, reading: 0, boundaries: 0, persuasion: 0 });
  const [doneTest, setDoneTest] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState(null);
  const [query, setQuery] = useState('');
  const [advice, setAdvice] = useState(null);
  const [showSupport, setShowSupport] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);

  const pickAnswer = (opt) => {
    const next = {
      composure: totals.composure + opt.scores.composure,
      reading: totals.reading + opt.scores.reading,
      boundaries: totals.boundaries + opt.scores.boundaries,
      persuasion: totals.persuasion + opt.scores.persuasion,
    };
    setTotals(next);
    if (step + 1 >= QUESTIONS.length) setDoneTest(true);
    else setStep(step + 1);
  };

  const resetTest = () => {
    setStep(0);
    setTotals({ composure: 0, reading: 0, boundaries: 0, persuasion: 0 });
    setDoneTest(false);
    setCopied(false);
  };

  const archetype = useMemo(() => {
    const sum = totals.composure + totals.reading + totals.boundaries + totals.persuasion;
    if (sum >= 380) return { title: '♟️ لاعب الشطرنج الصامت', flaw: 'قد تبدو أحياناً غامضاً أو شديد الحذر مع المقربين.', tip: 'شارك مشاعرك الصادقة مع دائرتك القريبة لتوازن بين الذكاء الاستراتيجي والدفء.' };
    if (totals.boundaries < 60) return { title: '🤍 المُنقذ المفرط العطاء', flaw: 'تمنح أكثر مما يجب فتفقد تقدير بعض الأشخاص وتُستنزف.', tip: 'طبّق قاعدة «المعروف المتبادل» ولا تشرح اعتذارك بأكثر من جملة.' };
    if (totals.reading >= 85) return { title: '🧠 قارئ النوايا التحليلي', flaw: 'أحياناً تحلل المواقف أكثر من اللازم فتتأخر في المبادرة.', tip: 'حول قراءتك السريعة إلى خطوة عملية خلال أول 5 دقائق.' };
    return { title: '✨ العقل المتوازن الواعد', flaw: 'تحتاج لتثبيت الصمت الاستراتيجي في لحظات الضغط.', tip: 'تدرّب على الصمت 3 ثوانٍ قبل كل قرار مهم.' };
  }, [totals]);

  const copyForYouTube = () => {
    const txt = `نتيجتي في مختبر خارج النص (مُحلل العقول): ${archetype.title} 🧠♟️`;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    setCopied(true);
  };

  const runAdvisor = (text) => {
    const q = text || query;
    if (!q.trim()) return;
    setQuery(q);
    setAdvice(analyzeSituation(q));
  };

  const curScen = SCENARIOS[scenarioIdx];

  return (
    <div className="min-h-screen pb-14">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-kh-bg/90 backdrop-blur-xl border-b border-kh-gold/25">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MindLogo size={42} />
            <div>
              <div className="font-black text-lg text-kh-goldSoft leading-none">مُختبر خارج النص</div>
              <div className="text-[11px] text-sky-300/80 mt-1">نعيد قراءة المشهد من زاوية أخرى</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSupport(true)}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-kh-gold/15 border border-kh-gold/30 text-kh-goldSoft text-xs font-bold transition flex items-center gap-1.5"
            >
              <span>☕</span>
              <span className="hidden sm:inline">ادعم القناة</span>
            </button>
            <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl gold-grad text-black font-black text-xs shadow-lg">
              ▶ قناة خارج النص
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 bg-black/30">
          <div className="max-w-5xl mx-auto px-4 flex gap-2 py-2 overflow-x-auto">
            {[
              { id: 'test', label: '🧠 مقياس العقل الاستراتيجي' },
              { id: 'sim', label: '♟️ مُحاكي المواقف الصعبة' },
              { id: 'ai', label: '✦ المستشار النفسي التفاعلي' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border transition ${
                  tab === t.id ? 'gold-grad text-black border-kh-goldSoft shadow-md' : 'text-stone-300 border-white/10 hover:border-kh-gold/40'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* TAB 1: STRATEGIC MIND TEST */}
        {tab === 'test' && (
          <div className="mind-card rounded-3xl p-6 md:p-8 space-y-6">
            {!doneTest ? (
              <>
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-kh-goldSoft">السؤال {step + 1} من {QUESTIONS.length}</span>
                  <span className="text-sky-400">{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full gold-grad transition-all duration-300" style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
                </div>
                <h1 className="text-xl md:text-2xl font-black leading-relaxed">{QUESTIONS[step].q}</h1>
                <div className="space-y-3">
                  {QUESTIONS[step].options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => pickAnswer(opt)}
                      className="w-full text-start p-4 rounded-2xl bg-white/[0.04] hover:bg-kh-gold/15 border border-white/10 hover:border-kh-gold/60 text-sm font-bold transition"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-extrabold">نتيجة التحليل النفسي</span>
                  <h2 className="text-2xl md:text-3xl font-black text-kh-goldSoft">{archetype.title}</h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { key: 'composure', label: 'الهدوء الاستراتيجي', clr: 'bg-sky-400' },
                    { key: 'reading', label: 'قراءة النوايا ولغة الجسد', clr: 'bg-amber-400' },
                    { key: 'boundaries', label: 'الحدود النفسية', clr: 'bg-emerald-400' },
                    { key: 'persuasion', label: 'الإقناع الصامت', clr: 'bg-purple-400' },
                  ].map((ax) => {
                    const pct = Math.min(100, Math.round((totals[ax.key] / 120) * 100));
                    return (
                      <div key={ax.key} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
                        <div className="flex justify-between font-bold"><span>{ax.label}</span><span className="text-kh-goldSoft">{pct}%</span></div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className={`h-full ${ax.clr}`} style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                    <strong className="text-rose-300 block mb-1">أكبر ثغرة نفسية قد تقع فيها:</strong>
                    {archetype.flaw}
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                    <strong className="text-emerald-300 block mb-1">النقلة العملية المطلوبة الآن:</strong>
                    {archetype.tip}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button onClick={copyForYouTube} className="flex-1 py-3 rounded-xl gold-grad text-black font-black text-xs">
                    {copied ? '✓ تم نسخ نتيجتك — الصقها في تعليقات الفيديو!' : '📋 انسخ نتيجتك لتعليقات يوتيوب'}
                  </button>
                  <button onClick={resetTest} className="px-5 py-3 rounded-xl bg-white/10 text-xs font-bold">إعادة الاختبار</button>
                </div>

                {/* Digital Guide Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-l from-amber-950/40 to-slate-900/60 border border-kh-gold/40 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs space-y-1 max-w-md">
                    <div className="font-black text-sm text-kh-goldSoft">📘 دليل «خارج النص»: 15 قاعدة في الإقناع الصامت (PDF)</div>
                    <div className="text-stone-300">احصل على الدليل الكامل لتطبيق الحيل النفسية في العمل والعلاقات — 99 ج.م فقط (عبر محفظة WE Pay: <span dir="ltr" className="text-kh-goldSoft font-bold">01558802777</span>).</div>
                  </div>
                  <a href="https://wa.me/201558802777?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%D8%8C%20%D8%A3%D8%B1%D8%BA%D8%A8%20%D9%81%D9%8A%20%D8%B4%D8%B1%D8%A7%D8%A1%20%D8%AF%D9%84%D9%8A%D9%84%20%D8%AE%D8%A7%D8%B1%D8%AC%20%D8%A7%D9%84%D9%86%D8%B5%20(PDF)" target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-xl gold-grad text-black font-black text-xs">
                    اطلب الدليل الآن
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SCENARIO SIMULATOR */}
        {tab === 'sim' && (
          <div className="mind-card rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap gap-2">
              {SCENARIOS.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => { setScenarioIdx(idx); setPickedChoice(null); }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${scenarioIdx === idx ? 'gold-grad text-black' : 'bg-white/5 text-stone-300'}`}
                >
                  موقف #{idx + 1}
                </button>
              ))}
            </div>
            <div>
              <div className="text-xs text-sky-400 font-bold mb-1">♟️ {curScen.videoRef}</div>
              <h2 className="text-xl font-black">{curScen.title}</h2>
            </div>
            <div className="space-y-3">
              {curScen.choices.map((c, idx) => {
                const active = pickedChoice === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setPickedChoice(idx)}
                    className={`w-full text-start p-4 rounded-2xl border text-sm font-bold transition ${
                      active
                        ? c.win ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-white/5 border-white/10 hover:border-kh-gold/50'
                    }`}
                  >
                    {c.text}
                  </button>
                );
              })}
            </div>
            {pickedChoice !== null && (
              <div className="p-4 rounded-2xl bg-black/40 border border-kh-gold/40 text-xs leading-relaxed">
                <strong className="text-kh-goldSoft block mb-1">التحليل النفسي لاختيارك:</strong>
                {curScen.choices[pickedChoice].analysis}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INTERACTIVE PSYCHOLOGICAL ADVISOR */}
        {tab === 'ai' && (
          <div className="mind-card rounded-3xl p-6 md:p-8 space-y-5">
            <h2 className="text-xl font-black text-kh-goldSoft">✦ المستشار النفسي التفاعلي (خارج النص)</h2>
            <p className="text-xs text-stone-400">اكتب أي موقف يواجهك في العمل أو العلاقات، وهحللك نفسية الطرف الآخر والنقلة الأذكى:</p>
            <div className="flex flex-wrap gap-2">
              {['مديري في الشغل بيتجاهلني', 'صاحبي بيستغل عطائي', 'متوتر قبل مقابلة مهمة'].map((chip) => (
                <button key={chip} onClick={() => runAdvisor(chip)} className="px-3 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold">
                  {chip}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="اكتب موقفك هنا..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm outline-none focus:border-kh-gold"
              />
              <button onClick={() => runAdvisor()} className="px-6 py-3 rounded-xl gold-grad text-black font-black text-xs">
                حلّل الموقف
              </button>
            </div>
            {advice && (
              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/30 text-xs leading-relaxed">
                  <strong className="text-sky-300 block mb-1">1. قراءة عقل الطرف الآخر:</strong>
                  {advice.mindRead}
                </div>
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 text-xs leading-relaxed">
                  <strong className="text-emerald-300 block mb-1">2. النقلة الاستراتيجية الأذكى:</strong>
                  {advice.move}
                </div>
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/30 text-xs leading-relaxed">
                  <strong className="text-rose-300 block mb-1">3. فخ نفسي تجنبه:</strong>
                  {advice.trap}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Light Optional Channel Support Modal */}
      {showSupport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowSupport(false)}>
          <div className="mind-card rounded-3xl p-6 max-w-md w-full space-y-4 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-kh-goldSoft">☕ دعم استمرار قناة «خارج النص»</span>
              <button onClick={() => setShowSupport(false)} className="text-stone-400 hover:text-white text-sm font-bold">✕</button>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              محتوى وأدوات <strong>خارج النص</strong> مجانية للجميع وستبقى مجانية. إذا أفادك هذا المختبر وتحب المساهمة في استمرار وتطوير الحلقات (اختياري تماماً):
            </p>
            <div className="p-4 rounded-2xl bg-white/5 border border-kh-gold/30 space-y-2">
              <div className="text-[11px] text-stone-400 font-bold">محفظة WE Pay (وي باي)</div>
              <div dir="ltr" className="text-lg font-black text-kh-goldSoft tracking-wider">01558802777</div>
              <button
                onClick={() => {
                  if (navigator.clipboard) navigator.clipboard.writeText('01558802777').catch(() => {});
                  setCopiedWallet(true);
                  setTimeout(() => setCopiedWallet(false), 2500);
                }}
                className="px-4 py-1.5 rounded-xl gold-grad text-black font-black text-xs"
              >
                {copiedWallet ? '✓ تم نسخ الرقم' : 'نسخ رقم المحفظة'}
              </button>
            </div>
            <div className="text-[11px] text-stone-400 pt-1">
              أو ادعمنا مجاناً بالاشتراك في القناة ومشاركة الحلقة مع أصدقائك ❤️
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
