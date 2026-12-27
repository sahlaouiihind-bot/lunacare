const form = document.getElementById("cycleForm");
const lastPeriodInput = document.getElementById("lastPeriod");
const cycleInput = document.getElementById("cycleInput");
const periodInput = document.getElementById("periodInput");

const daysLeftEl = document.getElementById("daysLeft");
const nextPeriodEl = document.getElementById("nextPeriod");
const cycleLengthEl = document.getElementById("cycleLength");
const periodLengthEl = document.getElementById("periodLength");
const ovulationEl = document.getElementById("ovulation");
const resultEl = document.getElementById("result");
const cycleMessageEl = document.getElementById("cycleMessage");

const STORAGE_KEY = "lunacare-data";

function dateOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function dayDifference(first, second) {
  const one = Date.UTC(first.getFullYear(), first.getMonth(), first.getDate());
  const two = Date.UTC(second.getFullYear(), second.getMonth(), second.getDate());
  return Math.round((two - one) / 86400000);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("ar-MA", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function calculateCycle(event) {
  if (event) event.preventDefault();

  const dateValue = lastPeriodInput.value;
  const cycleLength = Number(cycleInput.value);
  const periodLength = Number(periodInput.value);

  if (!dateValue) {
    resultEl.textContent = "عافاك دخلي تاريخ بداية آخر دورة.";
    return;
  }

  if (cycleLength < 21 || cycleLength > 45 || !Number.isInteger(cycleLength)) {
    resultEl.textContent = "طول الدورة خاصو يكون بين 21 و45 يوم.";
    return;
  }

  if (periodLength < 1 || periodLength > 10 || !Number.isInteger(periodLength)) {
    resultEl.textContent = "مدة الحيض خاصها تكون بين يوم و10 أيام.";
    return;
  }

  const lastPeriod = dateOnly(new Date(dateValue + "T00:00:00"));
  const today = dateOnly(new Date());

  if (Number.isNaN(lastPeriod.getTime())) {
    resultEl.textContent = "التاريخ اللي دخلتي غير صالح.";
    return;
  }

  if (lastPeriod > today) {
    resultEl.textContent = "تاريخ بداية الدورة ما يقدرش يكون فالمستقبل.";
    return;
  }

  const elapsedDays = dayDifference(lastPeriod, today);
  const cycleNumber = Math.floor(elapsedDays / cycleLength);
  const currentStart = addDays(lastPeriod, cycleNumber * cycleLength);
  const nextPeriod = addDays(currentStart, cycleLength);
  const daysLeft = dayDifference(today, nextPeriod);

  // تقدير تقريبي فقط: الإباضة غالباً قبل الدورة التالية بحوالي 14 يوماً.
  const ovulationDate = addDays(nextPeriod, -14);
  const fertileStart = addDays(ovulationDate, -5);
  const fertileEnd = addDays(ovulationDate, 1);

  const currentCycleDay = dayDifference(currentStart, today) + 1;

  let phaseMessage = "";
  if (currentCycleDay <= periodLength) {
    phaseMessage = "قد تكونين حالياً في مرحلة الحيض.";
  } else if (currentCycleDay < cycleLength - 14) {
    phaseMessage = "قد تكونين في المرحلة الجُريبية.";
  } else if (currentCycleDay <= cycleLength - 12) {
    phaseMessage = "قد تكونين قريبة من فترة الإباضة.";
  } else {
    phaseMessage = "قد تكونين في المرحلة الأصفرية.";
  }

  daysLeftEl.textContent = daysLeft === 0 ? "اليوم" : daysLeft + " يوم";
  nextPeriodEl.textContent = formatDate(nextPeriod);
  cycleLengthEl.textContent = cycleLength;
  periodLengthEl.textContent = periodLength;
  ovulationEl.textContent = formatDate(ovulationDate);

  cycleMessageEl.textContent = phaseMessage;

  resultEl.innerHTML = `
    <strong>🌸 النتائج ديالك</strong>
    <p>موعد الدورة القادمة المتوقع: <strong>${formatDate(nextPeriod)}</strong></p>
    <p>الإباضة المتوقعة تقريبياً: <strong>${formatDate(ovulationDate)}</strong></p>
    <p>نافذة الخصوبة المقدرة: من <strong>${formatDate(fertileStart)}</strong> إلى <strong>${formatDate(fertileEnd)}</strong></p>
    <p>${phaseMessage}</p>
    <small>هاد التواريخ تقديرية وقد تختلف من دورة لأخرى.</small>
  `;

  saveData({
    lastPeriod: dateValue,
    cycleLength,
    periodLength
  });
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("تعذر حفظ البيانات على هذا الجهاز.");
  }
}

function loadSavedData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved) return;

    lastPeriodInput.value = saved.lastPeriod || "";
    cycleInput.value = saved.cycleLength || 28;
    periodInput.value = saved.periodLength || 5;

    if (saved.lastPeriod) {
      calculateCycle();
    }
  } catch (error) {
    console.warn("تعذر تحميل البيانات المحفوظة.");
  }
}

form.addEventListener("submit", calculateCycle);


// محتوى دليل LunaCare
const guides = {
  food: {
    icon: "🥑",
    title: "التغذية الصحية",
    intro: "التغذية المتوازنة كتعاونك تحافظي على الطاقة ديالك وتدعمي صحة الجسم خلال الدورة.",
    sections: [
      {
        title: "🥬 أطعمة مفيدة",
        text: "حاولي تنوعي فالأكل ديالك، ومن الاختيارات المفيدة:",
        list: ["الخضر الورقية بحال السبانخ.", "الفواكه الطازجة.", "العدس والحمص والفاصوليا.", "البيض والسمك ومصادر البروتين.", "المكسرات والحبوب الكاملة."]
      },
      {
        title: "💧 شرب الماء",
        text: "شربي الماء بانتظام خلال النهار. المشروبات الدافئة بحال النعناع أو الزنجبيل ممكن تكون مريحة إلا كانت مناسبة ليك."
      },
      {
        title: "🍫 واش نقدر ناكل الحلوى؟",
        text: "طبعاً، ما كاين حتى داعي تحرمي راسك. حاولي غير يكون الأكل متوازن، ونقصي من أي حاجة كتلاحظي أنها كتزيد ليك الانزعاج."
      }
    ],
    note: "إلا كان عندك نقص فالحديد أو أعراض قوية، استاشري مختصة صحية باش تعرفي الاحتياجات الغذائية المناسبة ليك."
  },

  sport: {
    icon: "🧘‍♀️",
    title: "الراحة والرياضة",
    intro: "الحركة الخفيفة والراحة بجوج مهمين. اختاري النشاط اللي كيريح جسمك.",
    sections: [
      {
        title: "🚶‍♀️ أنشطة ممكن تعاونك",
        list: ["المشي الخفيف.", "تمارين التمدد.", "اليوغا اللطيفة.", "تمارين التنفس والاسترخاء."]
      },
      {
        title: "🌙 وقت الراحة",
        text: "إلا كنتي عيانة، خدي وقت للراحة ونعسي مزيان. ما تضغطيش على راسك باش تديري الرياضة."
      },
      {
        title: "💗 استمعي لجسمك",
        text: "إلا حسّيتي بألم أو دوخة أو تعب غير معتاد أثناء الرياضة، حبسي النشاط وارتاحي."
      }
    ],
    note: "ما كاينش تمرين واحد مناسب للجميع؛ اختاري الحركة حسب راحتك وحالتك."
  },

  hygiene: {
    icon: "🫧",
    title: "النظافة الشخصية",
    intro: "العناية اللطيفة والنظافة اليومية كتساعدك تحسي بالراحة والثقة.",
    sections: [
      {
        title: "🩷 تغيير الفوط الصحية",
        text: "بدلي الفوطة الصحية بانتظام، وكلما ولات عامرة أو حسّيتي بعدم الراحة. تبعي تعليمات المنتج."
      },
      {
        title: "🚿 النظافة اليومية",
        list: ["غسلي المنطقة الخارجية بالماء بلطف.", "نشفي المنطقة بلطف بعد الغسل.", "اختاري ملابس داخلية مريحة وقابلة للتهوية.", "غسلي يديك قبل وبعد تغيير المنتجات الصحية."]
      },
      {
        title: "⚠️ تجنبي",
        text: "تجنبي الغسول الداخلي والعطور والمنتجات المعطرة داخل المنطقة الحساسة، لأنها ممكن تسبب التهيج وتخل بالتوازن الطبيعي."
      }
    ],
    note: "إلا كان حكاك أو حريق أو رائحة قوية غير معتادة أو إفرازات غير طبيعية، استاشري مختصة صحية."
  },

  symptoms: {
    icon: "💗",
    title: "المزاج والأعراض",
    intro: "التغيرات الهرمونية ممكن تكون مرتبطة بتغييرات جسدية ونفسية، ولكن التجربة كتختلف من شخص لآخر.",
    sections: [
      {
        title: "🌸 أعراض ممكن تظهر",
        list: ["تقلصات وآلام أسفل البطن.", "انتفاخ أو ألم الثدي.", "صداع أو تعب.", "تغيرات فالمزاج.", "الرغبة فالأكل أو تغير الشهية."]
      },
      {
        title: "🌷 كيفاش تهتمي براسك؟",
        list: ["خدي قسط كافي من النوم.", "شربي الماء بانتظام.", "جربي كمادة دافئة على أسفل البطن.", "ديري نشاط خفيف إلا كان مريح ليك.", "هضري مع شخص كتثيقي فيه إلا كنتي متضايقة."]
      },
      {
        title: "📔 تتبعي الأعراض",
        text: "كتبي شنو حسيتي به وفاش بدا، باش تقدري تلاحظي واش كيتكرر كل شهر وتشاركي المعلومات مع الطبيبة عند الحاجة."
      }
    ],
    note: "الألم الشديد أو الأعراض اللي كتأثر على حياتك اليومية ما خاصهاش تتعتبر أمراً عادياً خاصك تتحمليه."
  },

  dos: {
    icon: "🌸",
    title: "شنو ندير وشنو نتجنب؟",
    intro: "شوية ديال العادات البسيطة تقدر تعاونك تدوزي أيام الدورة براحة أكثر.",
    sections: [
      {
        title: "✅ حاولي تديري",
        list: ["شربي الماء بانتظام.", "كولي وجبات متنوعة ومتوازنة.", "بدلي المنتجات الصحية بانتظام.", "ارتاحي ملي تحسي بالتعب.", "استعملي كمادة دافئة إلا كانت كتريحك.", "طلبي المساعدة إلا كان الألم قوي."]
      },
      {
        title: "🌿 حاولي تتجنبي",
        list: ["الإجهاد الزائد إلا كنتي عيانة.", "استعمال المنتجات المعطرة فالمنطقة الحساسة.", "تجاهل الألم الشديد أو النزيف غير المعتاد.", "اتباع حميات قاسية أو حرمان راسك من الأكل."]
      },
      {
        title: "💞 تذكري",
        text: "ما كايناش لائحة ممنوعات غذائية عامة كتطبق على جميع النساء أثناء الدورة. لاحظي شنو كيريح جسمك."
      }
    ],
    note: "كل جسم مختلف؛ خدي النصائح اللي مناسبة ليك واستاشري مختصة إلا احتجتي."
  },

  doctor: {
    icon: "🩺",
    title: "متى نزور الطبيبة؟",
    intro: "بعض التغييرات كتحتاج تقييم طبي، وما خاصكش تترددي تطلبي المساعدة.",
    sections: [
      {
        title: "🚨 طلبي المساعدة بسرعة إذا:",
        list: ["كان النزيف غزيراً بزاف، مثلاً كتتشبع فوطة صحية كل ساعة لعدة ساعات.", "كان ألم قوي جداً أو مفاجئ.", "حسيتي بدوخة شديدة أو إغماء أو ضعف كبير.", "كان احتمال الحمل مع ألم أو نزيف."]
      },
      {
        title: "📅 حددي موعداً طبياً إذا:",
        list: ["الدورة كتغيب لمدة طويلة بلا سبب معروف.", "الدورة ولات غير منتظمة بشكل جديد ومتكرر.", "النزيف كيدوم أكثر من المعتاد أو كيجي بين الدورات.", "الألم كيعطلك على الدراسة أو الخدمة أو النشاط اليومي.", "لاحظتي تغييرات مستمرة كتقلقك."]
      },
      {
        title: "💗 قبل الزيارة",
        text: "كتبي تواريخ بداية الدورة، المدة، كمية النزيف والأعراض اللي حسيتي بها. هاد المعلومات ممكن تعاون الطبيبة."
      }
    ],
    note: "هاد المعلومات للتوعية وما كتعوضش التشخيص الطبي. إذا كانت الأعراض خطيرة أو مفاجئة، توجهي للاستعجالات."
  }
};


// فتح صفحات الدليل
const guideOverlay = document.getElementById("guideOverlay");
const closeGuideButton = document.getElementById("closeGuide");
const backGuideButton = document.getElementById("backGuide");
const articleIcon = document.getElementById("articleIcon");
const articleTitle = document.getElementById("articleTitle");
const articleIntro = document.getElementById("articleIntro");
const articleContent = document.getElementById("articleContent");

function openGuide(key) {
  const guide = guides[key];
  if (!guide) return;

  articleIcon.textContent = guide.icon;
  articleTitle.textContent = guide.title;
  articleIntro.textContent = guide.intro;

  articleContent.innerHTML = guide.sections.map(section => {
    const listHTML = section.list
      ? `<ul>${section.list.map(item => `<li>${item}</li>`).join("")}</ul>`
      : "";

    const textHTML = section.text
      ? `<p>${section.text}</p>`
      : "";

    return `
      <section class="article-section">
        <h3>${section.title}</h3>
        ${textHTML}
        ${listHTML}
      </section>
    `;
  }).join("");

  const note = document.createElement("div");
  note.className = "article-note";
  note.textContent = guide.note;
  articleContent.appendChild(note);

  guideOverlay.classList.add("show");
  guideOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeGuideButton.focus();
}

function closeGuide() {
  guideOverlay.classList.remove("show");
  guideOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-guide]").forEach(button => {
  button.addEventListener("click", () => {
    openGuide(button.dataset.guide);
  });
});

closeGuideButton.addEventListener("click", closeGuide);
backGuideButton.addEventListener("click", closeGuide);

guideOverlay.addEventListener("click", event => {
  if (event.target === guideOverlay) {
    closeGuide();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && guideOverlay.classList.contains("show")) {
    closeGuide();
  }
});


// تشغيل الموقع وتحميل آخر بيانات محفوظة
loadSavedData();