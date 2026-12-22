// Smart Salary 2026 — Universal Kazakhstan Payroll & Budget Engine

const CONFIG = {
    MRP_2026: 4325,
    MZP_2026: 85000,
    TAX_DEDUCTION: 30 * 4325,       // Базовый вычет 30 МРП = 129 750 ₸
    OPV_RATE: 0.10,                 // ОПВ 10%
    OPV_MAX_MZP: 50,                // Предел дохода для ОПВ: 50 МЗП
    VOSMS_RATE: 0.02,               // ВОСМС 2%
    VOSMS_MAX_MZP: 20,              // Предел дохода для ВОСМС (2026): 20 МЗП
    IPN_RATE: 0.10,                 // ИПН 10%
    UNION_FEE_RATE: 0.01,           // Профсоюзный взнос 1% (опционально)
    SICK_LEAVE_MAX_MRP: 25,         // Лимит больничного по ст. 133 ТК РК: 25 МРП/мес
    AVG_WORK_DAYS_2026: 20.58       // Среднемесячное число раб. дней в 2026 г. (5-дневка)
};

// Официальный баланс рабочего времени РК на 2026 год (40-часовая 5-дневная неделя)
const NORMS_2026 = [152, 160, 144, 176, 136, 176, 176, 168, 176, 168, 168, 176];

const TRANSLATIONS = {
    ru: {
        app_title: "Smart Salary",
        app_subtitle: "Универсальный калькулятор зарплаты и личного бюджета",
        preloader_subtitle: "Финансовые расчеты высокой точности",
        tab_dashboard: "Обзор",
        tab_calc: "Калькулятор",
        tab_details: "Детализация",
        tab_expenses: "Расходы",
        welcome_title: "Универсальный расчет зарплаты (2026)",
        welcome_desc: "Рассчитайте чистую зарплату на руки для любой компании в Казахстане. Выберите формат работы (офис или вахта), введите оклад и свои часы — система учтет налоги 2026 года и поможет спланировать бюджет.",
        card_work_mode: "Формат работы",
        mode_office: "Офис",
        mode_shift: "Вахта",
        mode_office_hint: "Стандартный режим: введите норму и фактически отработанные часы за месяц.",
        mode_shift_hint: "Вахтовый режим: введите отработанные часы, ночные, праздничные, часы в пути и суточные.",
        card_main_params: "Основные параметры",
        label_salary: "Оклад (Gross, ₸)",
        label_month: "Месяц 2026",
        label_bonus_percent: "Премия (%)",
        label_alimony: "Алименты (удержание)",
        alimony_none: "Нет",
        alimony_1: "25% (1 ребенок)",
        alimony_2: "33.3% (2 детей)",
        alimony_3: "50% (3+ детей)",
        label_tax_deduction: "Базовый налоговый вычет (30 МРП)",
        sub_tax_deduction: "129 750 ₸ — применяется по основному месту работы",
        label_joint: "Доплата за совмещение",
        sub_joint: "Настраиваемый процент от оклада",
        label_joint_percent: "Процент доплаты (%)",
        label_joint_period: "Совмещение с",
        label_joint_period_end: "Совмещение по",
        joint_period_hint: "* Необязательно. Если даты не указаны — доплата считается за весь месяц",
        label_vacation: "Отпускные",
        sub_vacation: "Расчет отпускных в месяце начала отпуска",
        label_vac_start: "Начало отпуска",
        label_vac_end: "Конец отпуска",
        label_avg_daily_wage: "Средний дневной заработок (₸)",
        label_resort_allowance: "Пособие на оздоровление (₸)",
        sub_avg_daily_wage: "Если оставить средний заработок пустым — используется оценка от оклада (оклад / 20.58 раб. дней)",
        label_sick: "Больничный",
        sub_sick: "Пособие по временной нетрудоспособности (ТК РК)",
        label_sick_start: "Больничный с",
        label_sick_end: "Больничный по",
        label_sick_custom: "Сумма пособия (₸, необязательно)",
        sick_custom_hint: "Если не указывать — рассчитывается по закону РК (предел 25 МРП = 108 125 ₸/мес)",
        label_union: "Профсоюзный взнос (1%)",
        sub_union: "Удержание 1% от начисленного дохода (если вы состоите в профсоюзе)",
        card_tabel: "Отработанные часы",
        label_norm: "Норма часов в месяц (ч)",
        label_total: "Отработано часов (ч)",
        label_holiday: "Праздничные / выходные (ч)",
        label_night: "Ночные часы (ч)",
        label_overtime: "Сверхурочные (ч)",
        label_training: "Обучение / командировка (ч)",
        shift_extra_title: "Параметры вахты",
        label_road: "Часы в пути (ч)",
        label_shift_days: "Дней на вахте",
        label_shift_rate: "Вахтовая надбавка / суточные (₸/день)",
        extra_amounts_title: "Дополнительные суммы",
        label_other_gross: "Прочие начисления (Gross, ₸)",
        label_other_deduct: "Прочие удержания (Net, ₸)",
        summary_net: "Зарплата на руки (Net)",
        summary_gross: "Всего начислено (Gross)",
        summary_tax: "Налоги и удержания",
        card_gross: "Начисления",
        card_taxes_alimony: "Налоги и удержания",
        dash_projection: "Прогноз дохода (2026)",
        dash_net_12: "Чистый доход за 12 месяцев",
        dash_avg_month_label: "Средний доход в месяц (Net)",
        dash_year_taxes_prefix: "Налоги за год",
        label_expenses_annual: "Расходы (Год)",
        label_free_annual: "Свободно",
        dash_liabilities: "Обязательства",
        dash_potential: "Потенциал",
        dash_chart_title: "Динамика зарплаты",
        month_short_jan: "Янв",
        month_short_jun: "Июн",
        month_short_dec: "Дек",
        months: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
        row_basic: "Основная оплата",
        row_holiday: "Праздничные / выходные (1.5×)",
        row_night: "Ночные (+50%)",
        row_overtime: "Сверхурочные (1.5×)",
        row_training: "Обучение / командировка",
        row_bonus: "Премия",
        row_road: "Часы в пути",
        row_shift: "Вахтовая надбавка / суточные",
        row_joint: "Доплата за совмещение",
        row_vacation_pay: "Отпускные",
        row_resort: "Пособие на оздоровление",
        row_sick: "Пособие по больничному",
        row_other_gross: "Прочие начисления",
        row_total_gross: "Итого начислено (Gross)",
        row_total_net: "К выдаче на руки (Net)",
        tax_opv: "ОПВ (10%)",
        tax_vosms: "ВОСМС (2%)",
        tax_ipn: "ИПН (10%)",
        tax_union: "Профсоюзный взнос (1%)",
        tax_alimony: "Алименты",
        tax_other_deduct: "Прочие удержания",
        formula_hours_unit: "ч",
        formula_days_unit: "дн.",
        formula_work_days: "раб. дн.",
        formula_rate_unit: "₸/ч",
        formula_manual: "Ручной ввод",
        formula_cap_opv: "Лимит 50 МЗП",
        formula_cap_vosms: "Лимит 20 МЗП",
        formula_sick_cap: "Лимит 25 МРП по ТК РК",
        tab_expenses_title: "Добавить расход / кредит",
        label_exp_name: "Название",
        placeholder_exp: "Напр. Кредит на авто",
        label_category: "Категория",
        cat_credits: "Кредиты",
        cat_utilities: "Комуслуги",
        cat_education: "Обучение",
        cat_shopping: "Шопинг",
        cat_entertainment: "Развлечения",
        cat_events: "Мероприятия",
        cat_food: "Продукты",
        cat_other: "Прочее",
        label_exp_amount: "Сумма платежа (₸)",
        label_exp_type: "Тип расхода",
        exp_type_reg: "Регулярный (Всегда)",
        exp_type_credit: "Кредит (Срок)",
        exp_type_once: "Разовый (В этом месяце)",
        label_exp_term: "Срок (мес.)",
        btn_add_exp: "+ Добавить в список",
        card_your_expenses: "Ваши обязательства",
        label_free_balance: "Свободный остаток (ЗП - Расходы)",
        label_total_expenses: "Общая сумма расходов:",
        label_can_save: "Статус бюджета:",
        free_pct_label: "Свободно",
        legend_income: "Доход",
        legend_expenses: "Расходы",
        budget_critical: "ВНИМАНИЕ: ПЕРЕРАСХОД",
        budget_normal: "В ПРЕДЕЛАХ НОРМЫ",
        exp_empty: "Список пока пуст...",
        exp_group_credit: "💳 Кредиты и займы",
        exp_group_reg: "🔄 Регулярные расходы",
        exp_group_once: "📅 В этом месяце (Разовые)",
        exp_pri_mandatory: "Обязательный",
        exp_pri_optional: "Дополнительный",
        exp_type_credit_label: "Кредит",
        exp_type_reg_label: "Ежемесячный",
        exp_type_once_label: "Разовый",
        exp_remains: "Осталось",
        exp_month_unit: "мес.",
        exp_active_always: "Активен всегда",
        savings_critical_title: "🚨 Критическая нагрузка",
        savings_critical_desc: "Ваши расходы превысили 85% дохода, но у вас нет необязательных трат для сокращения. Рекомендуется пересмотреть бюджет.",
        savings_warning_title: "Внимание: Перерасход!",
        savings_warning_desc: "Ваши расходы составляют {ratio}% от дохода. Рекомендуем сократить {count} доп. трат. Это позволит освободить {amount}.",
        footer_mrp: "МРП 2026",
        footer_mzp: "МЗП 2026",
        footer_deduction: "Вычет (30 МРП)",
        donate_title: "Угостить разработчика чаем ☕",
        donate_sub: "Отсканируйте QR в приложении банка",
        donate_banner_btn: "Поддержать"
    },
    kk: {
        app_title: "Smart Salary",
        app_subtitle: "Жалақы мен жеке бюджетті есептеудің әмбебап құралы",
        preloader_subtitle: "Жоғары дәлдіктегі қаржылық есептеулер",
        tab_dashboard: "Шолу",
        tab_calc: "Есептегіш",
        tab_details: "Толығырақ",
        tab_expenses: "Шығындар",
        welcome_title: "Әмбебап жалақы есептегіші (2026)",
        welcome_desc: "Қазақстандағы кез келген компания үшін қолға тиетін таза жалақыны есептеңіз. Жұмыс форматын (офис немесе вахта) таңдап, жалақы мен сағаттарыңызды енгізіңіз — жүйе 2026 жылғы салықтарды есептеп, бюджетті жоспарлауға көмектеседі.",
        card_work_mode: "Жұмыс форматы",
        mode_office: "Офис",
        mode_shift: "Вахта",
        mode_office_hint: "Стандартты режим: айлық норма мен нақты жұмыс істеген сағаттарыңызды енгізіңіз.",
        mode_shift_hint: "Вахталық режим: жұмыс сағаттарын, түнгі, мерекелік, жолдағы сағаттарды және тәуліктік төлемді енгізіңіз.",
        card_main_params: "Негізгі параметрлер",
        label_salary: "Жалақы (Gross, ₸)",
        label_month: "2026 жылдың айы",
        label_bonus_percent: "Сыйлықақы (%)",
        label_alimony: "Алимент (ұстап қалу)",
        alimony_none: "Жоқ",
        alimony_1: "25% (1 бала)",
        alimony_2: "33.3% (2 бала)",
        alimony_3: "50% (3+ бала)",
        label_tax_deduction: "Базалық салықтық шегерім (30 АЕК)",
        sub_tax_deduction: "129 750 ₸ — негізгі жұмыс орны бойынша қолданылады",
        label_joint: "Қоса атқару үшін үстеме",
        sub_joint: "Жалақыдан пайызбен есептеледі",
        label_joint_percent: "Үстеме пайызы (%)",
        label_joint_period: "Қоса атқару басы",
        label_joint_period_end: "Қоса атқару соңы",
        joint_period_hint: "* Міндетті емес. Күндер көрсетілмесе — толық айға есептеледі",
        label_vacation: "Демалыс ақысы",
        sub_vacation: "Демалыс басталған айда есептеледі",
        label_vac_start: "Демалыс басы",
        label_vac_end: "Демалыс соңы",
        label_avg_daily_wage: "Орташа күндік жалақы (₸)",
        label_resort_allowance: "Сауықтыру жәрдемақысы (₸)",
        sub_avg_daily_wage: "Орташа жалақы бос қалса — оклад бойынша бағаланады (оклад / 20.58 жұмыс күні)",
        label_sick: "Ауру демалысы",
        sub_sick: "Уақытша еңбекке жарамсыздық жәрдемақысы (ҚР ЕК)",
        label_sick_start: "Ауру демалысы басы",
        label_sick_end: "Ауру демалысы соңы",
        label_sick_custom: "Жәрдемақы сомасы (₸, міндетті емес)",
        sick_custom_hint: "Көрсетілмесе — ҚР заңы бойынша есептеледі (шек 25 АЕК = 108 125 ₸/ай)",
        label_union: "Кәсіподақ жарнасы (1%)",
        sub_union: "Есептелген табыстан 1% ұстап қалу (кәсіподақ мүшесі болсаңыз)",
        card_tabel: "Жұмыс істелген сағаттар",
        label_norm: "Айлық сағат нормасы (сағ)",
        label_total: "Жұмыс істелген сағат (сағ)",
        label_holiday: "Мереке / демалыс күндері (сағ)",
        label_night: "Түнгі сағаттар (сағ)",
        label_overtime: "Үстеме жұмыс сағаттары (сағ)",
        label_training: "Оқу / іссапар (сағ)",
        shift_extra_title: "Вахта параметрлері",
        label_road: "Жолдағы сағаттар (сағ)",
        label_shift_days: "Вахтадағы күндер",
        label_shift_rate: "Вахталық үстеме / тәуліктік (₸/күн)",
        extra_amounts_title: "Қосымша сомалар",
        label_other_gross: "Басқа есептеулер (Gross, ₸)",
        label_other_deduct: "Басқа ұстап қалулар (Net, ₸)",
        summary_net: "Қолға тиетін жалақы (Net)",
        summary_gross: "Барлығы есептелді (Gross)",
        summary_tax: "Салықтар мен ұстап қалулар",
        card_gross: "Есептеулер",
        card_taxes_alimony: "Салықтар мен ұстап қалулар",
        dash_projection: "Табыс болжамы (2026)",
        dash_net_12: "12 айдағы таза табыс",
        dash_avg_month_label: "Айлық орташа табыс (Net)",
        dash_year_taxes_prefix: "Жылдық салықтар",
        label_expenses_annual: "Шығындар (Жыл)",
        label_free_annual: "Бос",
        dash_liabilities: "Міндеттемелер",
        dash_potential: "Әлеует",
        dash_chart_title: "Жалақы динамикасы",
        month_short_jan: "Қаң",
        month_short_jun: "Мау",
        month_short_dec: "Жел",
        months: ["Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым", "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан"],
        row_basic: "Негізгі төлем",
        row_holiday: "Мереке / демалыс күндері (1.5×)",
        row_night: "Түнгі сағаттар (+50%)",
        row_overtime: "Үстеме жұмыс (1.5×)",
        row_training: "Оқу / іссапар",
        row_bonus: "Сыйлықақы",
        row_road: "Жолдағы сағаттар",
        row_shift: "Вахталық үстеме / тәуліктік",
        row_joint: "Қоса атқару үстемесі",
        row_vacation_pay: "Демалыс ақысы",
        row_resort: "Сауықтыру жәрдемақысы",
        row_sick: "Ауру демалысы жәрдемақысы",
        row_other_gross: "Басқа есептеулер",
        row_total_gross: "Барлығы есептелді (Gross)",
        row_total_net: "Қолға беріледі (Net)",
        tax_opv: "БЖЗҚ / ОПВ (10%)",
        tax_vosms: "МӘМС / ВОСМС (2%)",
        tax_ipn: "ЖТС / ИПН (10%)",
        tax_union: "Кәсіподақ жарнасы (1%)",
        tax_alimony: "Алимент",
        tax_other_deduct: "Басқа ұстап қалулар",
        formula_hours_unit: "сағ",
        formula_days_unit: "күн",
        formula_work_days: "жұм. күн",
        formula_rate_unit: "₸/сағ",
        formula_manual: "Қолмен енгізу",
        formula_cap_opv: "Шек 50 ЕТЖ",
        formula_cap_vosms: "Шек 20 ЕТЖ",
        formula_sick_cap: "ҚР ЕК бойынша шек 25 АЕК",
        tab_expenses_title: "Шығынды / Кредитті қосу",
        label_exp_name: "Атауы",
        placeholder_exp: "Мысалы: Көлік кредиті",
        label_category: "Санат",
        cat_credits: "Кредиттер",
        cat_utilities: "Комқызметтер",
        cat_education: "Оқу",
        cat_shopping: "Шопинг",
        cat_entertainment: "Ойын-сауық",
        cat_events: "Іс-шаралар",
        cat_food: "Азық-түлік",
        cat_other: "Басқа",
        label_exp_amount: "Төлем сомасы (₸)",
        label_exp_type: "Шығын түрі",
        exp_type_reg: "Тұрақты (Әрқашан)",
        exp_type_credit: "Кредит (Мерзім)",
        exp_type_once: "Бір реттік (Осы айда)",
        label_exp_term: "Мерзімі (ай)",
        btn_add_exp: "+ Тізімге қосу",
        card_your_expenses: "Сіздің міндеттемелеріңіз",
        label_free_balance: "Бос қалдық (Жалақы - Шығыстар)",
        label_total_expenses: "Шығыстардың жалпы сомасы:",
        label_can_save: "Бюджет күйі:",
        free_pct_label: "Бос",
        legend_income: "Табыс",
        legend_expenses: "Шығындар",
        budget_critical: "НАЗАР АУДАРЫҢЫЗ: АРТЫҚ ШЫҒЫН",
        budget_normal: "ҚАЛЫПТЫ ШЕКТЕ",
        exp_empty: "Тізім бос...",
        exp_group_credit: "💳 Кредиттер мен қарыздар",
        exp_group_reg: "🔄 Тұрақты шығындар",
        exp_group_once: "📅 Осы айда (Бір реттік)",
        exp_pri_mandatory: "Міндетті",
        exp_pri_optional: "Қосымша",
        exp_type_credit_label: "Кредит",
        exp_type_reg_label: "Ай сайын",
        exp_type_once_label: "Бір реттік",
        exp_remains: "Қалды",
        exp_month_unit: "ай",
        exp_active_always: "Әрқашан белсенді",
        savings_critical_title: "🚨 Критикалық жүктеме",
        savings_critical_desc: "Шығындарыңыз табыстың 85%-ынан асты, бірақ қысқартуға болатын міндетті емес шығындар жоқ. Бюджетті қайта қарау ұсынылады.",
        savings_warning_title: "Назар аударыңыз: Артық шығын!",
        savings_warning_desc: "Шығындарыңыз табыстың {ratio}% құрайды. {count} қосымша шығынды қысқартуды ұсынамыз. Бұл {amount} босатуға мүмкіндік береді.",
        footer_mrp: "АЕК 2026",
        footer_mzp: "ЕТЖ 2026",
        footer_deduction: "Шегерім (30 АЕК)",
        donate_title: "Әзірлеушіге шай сыйлау ☕",
        donate_sub: "Банк қосымшасында QR-ды сканерлеңіз",
        donate_banner_btn: "Қолдау көрсету"
    }
};

function safeJsonParse(raw, fallback) {
    if (!raw) return fallback;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return fallback;
    }
}

let currentState = {
    lang: localStorage.getItem('selected_lang') || 'ru',
    workMode: localStorage.getItem('workMode') === 'shift' ? 'shift' : 'office',
    salary: parseFloat(localStorage.getItem('salary')) || 500000,
    bonusPercent: parseFloat(localStorage.getItem('bonusPercent')) || 0,
    taxDeduction: localStorage.getItem('taxDeduction') !== 'false',
    alimony: parseFloat(localStorage.getItem('alimony')) || 0,
    joint: localStorage.getItem('joint') === 'true',
    jointPercent: parseFloat(localStorage.getItem('jointPercent')) || 30,
    shiftRate: parseFloat(localStorage.getItem('shiftRate')) || 0,
    unionFeeByMonth: safeJsonParse(localStorage.getItem('unionFeeByMonth'), {}),
    monthlyInputs: safeJsonParse(localStorage.getItem('smart_salary_monthly_inputs'), { office: {}, shift: {} }),
    expenses: safeJsonParse(localStorage.getItem('shiftcalc_expenses'), []),
    selectedMonth: new Date().getMonth(),
    lastNet: 0
};

if (!currentState.monthlyInputs.office) currentState.monthlyInputs.office = {};
if (!currentState.monthlyInputs.shift) currentState.monthlyInputs.shift = {};

function savePersistentState() {
    localStorage.setItem('selected_lang', currentState.lang);
    localStorage.setItem('workMode', currentState.workMode);
    localStorage.setItem('salary', currentState.salary);
    localStorage.setItem('bonusPercent', currentState.bonusPercent);
    localStorage.setItem('taxDeduction', currentState.taxDeduction);
    localStorage.setItem('alimony', currentState.alimony);
    localStorage.setItem('joint', currentState.joint);
    localStorage.setItem('jointPercent', currentState.jointPercent);
    localStorage.setItem('shiftRate', currentState.shiftRate);
    localStorage.setItem('unionFeeByMonth', JSON.stringify(currentState.unionFeeByMonth));
    localStorage.setItem('smart_salary_monthly_inputs', JSON.stringify(currentState.monthlyInputs));
}

function t(key) {
    const dict = TRANSLATIONS[currentState.lang] || TRANSLATIONS.ru;
    return dict[key] !== undefined ? dict[key] : key;
}

function changeLanguage(lang) {
    currentState.lang = lang;
    localStorage.setItem('selected_lang', lang);
    updateLangButtons();
    updateUIStrings();
    renderMonthDropdown();
    updateWorkModeUI();
    renderExpenses();
    calculate();
}

function updateLangButtons() {
    document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`lang-${currentState.lang}`);
    if (activeBtn) activeBtn.classList.add('active');
}

function updateUIStrings() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.innerText = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.placeholder = t(key);
    });
}

function renderMonthDropdown() {
    const monthSelect = document.getElementById('month');
    if (!monthSelect) return;
    const months = TRANSLATIONS[currentState.lang].months;
    monthSelect.innerHTML = months
        .map((m, i) => `<option value="${i}" ${i === currentState.selectedMonth ? 'selected' : ''}>${m}</option>`)
        .join('');
}

document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('loading');

    loadExpenses();
    initApp();
    updateLangButtons();
    updateUIStrings();
    renderMonthDropdown();
    updateWorkModeUI();
    loadMonthFieldsToUI();
    _calculate();
});

function initApp() {
    const salaryEl = document.getElementById('base-salary');
    if (salaryEl) salaryEl.value = currentState.salary;

    const bonusEl = document.getElementById('bonus-percent');
    if (bonusEl) bonusEl.value = currentState.bonusPercent || '';

    const taxDedEl = document.getElementById('tax-deduction-toggle');
    if (taxDedEl) taxDedEl.checked = currentState.taxDeduction;

    const alimonyEl = document.getElementById('alimony-percent');
    if (alimonyEl) alimonyEl.value = currentState.alimony;

    const jointEl = document.getElementById('joint-role');
    if (jointEl) {
        jointEl.checked = currentState.joint;
        const jointDetails = document.getElementById('joint-details');
        if (jointDetails) jointDetails.style.display = currentState.joint ? 'block' : 'none';
    }

    const jointPctEl = document.getElementById('joint-percent');
    if (jointPctEl) jointPctEl.value = currentState.jointPercent;

    const shiftRateEl = document.getElementById('input-shift-rate');
    if (shiftRateEl) shiftRateEl.value = currentState.shiftRate || '';

    initDonateBanner();

    // Preloader timeline
    if (typeof gsap !== 'undefined') {
        const tl = gsap.timeline({ onComplete: hidePreloader });
        tl.to(".preloader-logo", {
            scale: 1,
            opacity: 1,
            duration: 0.7,
            ease: "back.out(1.7)"
        })
        .to(".preloader-title span", {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.04,
            ease: "power3.out"
        }, "-=0.35")
        .to(".preloader-subtitle", {
            opacity: 1,
            y: 0,
            duration: 0.5
        }, "-=0.25")
        .to(".preloader-progress", {
            width: "100%",
            duration: 0.9,
            ease: "power2.inOut"
        }, "-=0.65");
    } else {
        hidePreloader();
    }
}

function hidePreloader() {
    const preloader = document.getElementById('preloader');
    const workspace = document.getElementById('workspace');

    const reveal = () => {
        if (preloader) preloader.style.display = 'none';
        document.body.classList.remove('loading');
        if (workspace) {
            workspace.style.display = 'block';
            workspace.style.opacity = '1';
            if (typeof gsap !== 'undefined') {
                requestAnimationFrame(() => {
                    gsap.from(".gsap-reveal", {
                        y: 16,
                        opacity: 0,
                        duration: 0.6,
                        stagger: 0.04,
                        ease: "power2.out",
                        clearProps: "all"
                    });
                });
            }
            _calculate();
        }
    };

    if (!preloader) {
        reveal();
        return;
    }

    preloader.classList.add('fade-out');
    if (typeof gsap !== 'undefined') {
        gsap.to(".preloader-content", {
            scale: 1.04,
            opacity: 0,
            duration: 0.35,
            ease: "power2.in"
        });
    }
    setTimeout(reveal, 450);
}

function setWorkMode(mode) {
    if (mode !== 'office' && mode !== 'shift') return;
    currentState.workMode = mode;
    savePersistentState();
    updateWorkModeUI();
    loadMonthFieldsToUI();
    _calculate();
}

function updateWorkModeUI() {
    const officeBtn = document.getElementById('mode-office');
    const shiftBtn = document.getElementById('mode-shift');
    const shiftFields = document.getElementById('shift-only-fields');
    const modeHint = document.getElementById('work-mode-hint');

    const isShift = currentState.workMode === 'shift';

    if (officeBtn) officeBtn.classList.toggle('active', !isShift);
    if (shiftBtn) shiftBtn.classList.toggle('active', isShift);
    if (shiftFields) shiftFields.style.display = isShift ? 'block' : 'none';
    if (modeHint) {
        modeHint.setAttribute('data-i18n', isShift ? 'mode_shift_hint' : 'mode_office_hint');
        modeHint.innerText = t(isShift ? 'mode_shift_hint' : 'mode_office_hint');
    }
}

function getDefaultMonthHours(mode, monthIdx) {
    const defaultNorm = NORMS_2026[monthIdx] || 168;
    return {
        norm: defaultNorm,
        total: defaultNorm,
        holiday: 0,
        night: 0,
        overtime: 0,
        training: 0,
        road: 0,
        shiftDays: 0,
        otherGross: 0,
        otherDeduct: 0
    };
}

function getMonthHours(mode, monthIdx, fallbackToCurrent = false) {
    const bucket = currentState.monthlyInputs[mode] || {};
    if (bucket[monthIdx]) {
        return { ...getDefaultMonthHours(mode, monthIdx), ...bucket[monthIdx] };
    }
    if (fallbackToCurrent && mode === 'shift' && bucket[currentState.selectedMonth]) {
        const cur = bucket[currentState.selectedMonth];
        return {
            ...getDefaultMonthHours(mode, monthIdx),
            total: cur.total !== undefined ? cur.total : NORMS_2026[monthIdx],
            night: cur.night || 0,
            road: cur.road || 0,
            shiftDays: cur.shiftDays || 0
        };
    }
    return getDefaultMonthHours(mode, monthIdx);
}

function loadMonthFieldsToUI() {
    const m = currentState.selectedMonth;
    const mode = currentState.workMode;
    const saved = (currentState.monthlyInputs[mode] || {})[m];
    const defaults = getDefaultMonthHours(mode, m);

    const setVal = (id, val, emptyIfZero = false) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (emptyIfZero && (!val || val === 0)) {
            el.value = '';
        } else {
            el.value = val;
        }
    };

    setVal('input-norm', saved && saved.norm !== undefined ? saved.norm : defaults.norm);
    // В офисе по умолчанию норма часов; на вахте — сохранённые часы или норма (клиент вводит свои)
    setVal('input-total', saved && saved.total !== undefined ? saved.total : defaults.total);
    setVal('input-holiday', saved ? saved.holiday : 0, true);
    setVal('input-night', saved ? saved.night : 0, true);
    setVal('input-overtime', saved ? saved.overtime : 0, true);
    setVal('input-training', saved ? saved.training : 0, true);
    setVal('input-road', saved ? saved.road : 0, true);
    setVal('input-shift-days', saved ? saved.shiftDays : 0, true);
    setVal('input-shift-rate', currentState.shiftRate, true);
    setVal('input-other-gross', saved ? saved.otherGross : 0, true);
    setVal('input-other-deduct', saved ? saved.otherDeduct : 0, true);

    const unionCB = document.getElementById('union-fee-toggle');
    if (unionCB) {
        unionCB.checked = getUnionStateForMonth(m);
    }
}

function onMonthChange() {
    const monthEl = document.getElementById('month');
    if (!monthEl) return;
    currentState.selectedMonth = parseInt(monthEl.value, 10) || 0;
    loadMonthFieldsToUI();
    renderExpenses();
    _calculate();
}

function onHoursInput() {
    const mode = currentState.workMode;
    const m = currentState.selectedMonth;

    const numVal = (id, fallback = 0) => {
        const el = document.getElementById(id);
        if (!el || el.value === '') return fallback;
        const n = parseFloat(el.value);
        return isNaN(n) ? fallback : Math.max(0, n);
    };

    if (!currentState.monthlyInputs[mode]) currentState.monthlyInputs[mode] = {};
    currentState.monthlyInputs[mode][m] = {
        norm: Math.max(1, numVal('input-norm', NORMS_2026[m])),
        total: numVal('input-total', 0),
        holiday: numVal('input-holiday', 0),
        night: numVal('input-night', 0),
        overtime: numVal('input-overtime', 0),
        training: numVal('input-training', 0),
        road: numVal('input-road', 0),
        shiftDays: numVal('input-shift-days', 0),
        otherGross: numVal('input-other-gross', 0),
        otherDeduct: numVal('input-other-deduct', 0)
    };

    currentState.shiftRate = numVal('input-shift-rate', 0);
    savePersistentState();
    calculate();
}

function getUnionStateForMonth(monthIdx) {
    let val = false; // По умолчанию профсоюз отключен (универсально)
    for (let i = 0; i <= monthIdx; i++) {
        if (currentState.unionFeeByMonth[i] !== undefined) {
            val = currentState.unionFeeByMonth[i];
        }
    }
    return val;
}

function handleUnionToggle() {
    const isChecked = !!document.getElementById('union-fee-toggle')?.checked;
    const currentMonth = currentState.selectedMonth;
    for (let i = currentMonth; i < 12; i++) {
        currentState.unionFeeByMonth[i] = isChecked;
    }
    savePersistentState();
    calculate();
}

function toggleSection(checkboxId, boxId) {
    const cb = document.getElementById(checkboxId);
    const details = document.getElementById(boxId);
    if (!cb || !details) return;

    if (cb.checked) {
        details.style.display = 'block';
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(details, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.35, ease: "power2.out" });
        }
    } else {
        if (typeof gsap !== 'undefined') {
            gsap.to(details, {
                height: 0,
                opacity: 0,
                duration: 0.25,
                ease: "power2.in",
                onComplete: () => { details.style.display = 'none'; }
            });
        } else {
            details.style.display = 'none';
        }
    }
    calculate();
}

function toggleDonateModal(show) {
    const overlay = document.getElementById('donate-modal-overlay');
    if (!overlay) return;
    overlay.classList.toggle('open', !!show);
}

function dismissDonateBanner() {
    const banner = document.getElementById('donate-banner');
    if (banner) banner.classList.add('hidden');
    localStorage.setItem('donateBannerDismissed', 'true');
}

function initDonateBanner() {
    if (localStorage.getItem('donateBannerDismissed') === 'true') {
        const banner = document.getElementById('donate-banner');
        if (banner) banner.classList.add('hidden');
    }
}

function countWeekdaysInclusive(startDate, endDate) {
    if (isNaN(startDate) || isNaN(endDate) || endDate < startDate) return 0;
    let count = 0;
    const cur = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
    while (cur <= end) {
        const day = cur.getDay();
        if (day !== 0 && day !== 6) count++;
        cur.setDate(cur.getDate() + 1);
    }
    return count;
}

function parseLocalDate(str) {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

function computeMonthPayroll(monthIdx, hoursData, options) {
    const salary = Math.max(0, options.salary || 0);
    const norm = Math.max(1, hoursData.norm || NORMS_2026[monthIdx] || 168);
    const R = salary / norm;

    const totalHours = Math.max(0, hoursData.total || 0);
    const holidayHours = Math.max(0, hoursData.holiday || 0);
    const nightHours = Math.max(0, hoursData.night || 0);
    const overtimeHours = Math.max(0, hoursData.overtime || 0);
    const trainingHours = Math.max(0, hoursData.training || 0);

    // Основная оплата и праздничные (по ТК РК ст. 109 — не ниже 1.5×)
    const workHoursClean = Math.max(0, totalHours - holidayHours);
    const basicPay = workHoursClean * R;
    const holidayBase = holidayHours * R;
    const holidayExtra = holidayHours * R * 0.5;
    const holidayTotal = holidayBase + holidayExtra;

    // Ночные (+50% по ТК РК ст. 110)
    const nightPay = nightHours * R * 0.5;

    // Сверхурочные (1.5× по ТК РК ст. 108)
    const overtimePay = overtimeHours * R * 1.5;

    // Обучение / командировка
    const trainingPay = trainingHours * R;

    // Премия (% задаёт пользователь, по умолчанию 0%)
    const bonusPercent = Math.max(0, options.bonusPercent || 0);
    const bonusBase = basicPay + holidayBase + nightPay;
    const bonusPay = bonusPercent > 0 ? bonusBase * (bonusPercent / 100) : 0;

    // Вахтовые выплаты (только в режиме "Вахта")
    const isShift = options.workMode === 'shift';
    const roadHours = isShift ? Math.max(0, hoursData.road || 0) : 0;
    const roadPay = roadHours * R;
    const shiftDays = isShift ? Math.max(0, hoursData.shiftDays || 0) : 0;
    const shiftRate = isShift ? Math.max(0, options.shiftRate || 0) : 0;
    const shiftAllowance = shiftDays * shiftRate;

    // Совмещение (настраиваемый процент и опциональный период)
    let jointPay = 0;
    let jointFormula = '';
    if (options.joint && options.jointPercent > 0) {
        let ratio = 1;
        const monthStart = new Date(2026, monthIdx, 1);
        const monthEnd = new Date(2026, monthIdx + 1, 0);
        const daysInMonth = monthEnd.getDate();

        if (options.jointStart && options.jointEnd && options.jointEnd >= options.jointStart) {
            const overlapStart = options.jointStart > monthStart ? options.jointStart : monthStart;
            const overlapEnd = options.jointEnd < monthEnd ? options.jointEnd : monthEnd;
            if (overlapEnd >= overlapStart) {
                const overlapDays = Math.round((overlapEnd - overlapStart) / 86400000) + 1;
                ratio = overlapDays / daysInMonth;
                jointFormula = `${overlapDays}/${daysInMonth} ${t('formula_days_unit')} × ${options.jointPercent}%`;
            } else {
                ratio = 0;
            }
        } else {
            jointFormula = `${totalHours}${t('formula_hours_unit')} × ${Math.round(R).toLocaleString('ru-RU')} × ${options.jointPercent}%`;
        }
        jointPay = totalHours * R * ratio * (options.jointPercent / 100);
    }

    // Средний дневной заработок (для отпуска и больничного)
    const autoAvgDaily = salary > 0 ? (salary / CONFIG.AVG_WORK_DAYS_2026) : 0;
    const avgDailyWage = options.avgDailyWage > 0 ? options.avgDailyWage : autoAvgDaily;

    // Отпускные (начисляются в месяце начала отпуска)
    let vacationPay = 0;
    let vacationWorkDays = 0;
    let resortAllowance = 0;
    if (options.vacation && options.vacStart && options.vacEnd && options.vacEnd >= options.vacStart) {
        if (options.vacStart.getMonth() === monthIdx) {
            vacationWorkDays = countWeekdaysInclusive(options.vacStart, options.vacEnd);
            vacationPay = avgDailyWage * vacationWorkDays;
            resortAllowance = Math.max(0, options.resortAllowance || 0);
        }
    }

    // Больничный (ст. 133 ТК РК: средний дневной × рабочие дни, лимит 25 МРП/мес, либо ручная сумма)
    let sickPay = 0;
    let sickFormula = '';
    if (options.sick && options.sickStart && options.sickEnd && options.sickEnd >= options.sickStart) {
        const monthStart = new Date(2026, monthIdx, 1);
        const monthEnd = new Date(2026, monthIdx + 1, 0);
        if (options.sickStart <= monthEnd && options.sickEnd >= monthStart) {
            if (options.sickCustomAmount > 0) {
                sickPay = options.sickCustomAmount;
                sickFormula = t('formula_manual');
            } else {
                const overlapStart = options.sickStart > monthStart ? options.sickStart : monthStart;
                const overlapEnd = options.sickEnd < monthEnd ? options.sickEnd : monthEnd;
                const sickDays = countWeekdaysInclusive(overlapStart, overlapEnd);
                const maxLegalSick = CONFIG.SICK_LEAVE_MAX_MRP * CONFIG.MRP_2026;
                const rawSick = avgDailyWage * sickDays;
                sickPay = Math.min(rawSick, maxLegalSick);
                sickFormula = rawSick > maxLegalSick
                    ? `${t('formula_sick_cap')} (25 × ${CONFIG.MRP_2026})`
                    : `${sickDays} ${t('formula_work_days')} × ${Math.round(avgDailyWage).toLocaleString('ru-RU')} ₸`;
            }
        }
    }

    const otherGross = Math.max(0, hoursData.otherGross || 0);
    const otherDeduct = Math.max(0, hoursData.otherDeduct || 0);

    const totalGross =
        basicPay + holidayTotal + nightPay + overtimePay + trainingPay +
        bonusPay + roadPay + shiftAllowance + jointPay +
        vacationPay + resortAllowance + sickPay + otherGross;

    // НАЛОГИ РК 2026
    const opvCapIncome = CONFIG.OPV_MAX_MZP * CONFIG.MZP_2026;
    const vosmsCapIncome = CONFIG.VOSMS_MAX_MZP * CONFIG.MZP_2026;

    const opvBase = Math.min(totalGross, opvCapIncome);
    const opv = Math.round(opvBase * CONFIG.OPV_RATE);

    const vosmsBase = Math.min(totalGross, vosmsCapIncome);
    const vosms = Math.round(vosmsBase * CONFIG.VOSMS_RATE);

    const appliedDeduction = options.taxDeduction ? CONFIG.TAX_DEDUCTION : 0;
    const taxableIncome = Math.max(0, totalGross - opv - vosms - appliedDeduction);
    const ipn = Math.round(taxableIncome * CONFIG.IPN_RATE);

    const unionFee = options.unionFee ? Math.round(totalGross * CONFIG.UNION_FEE_RATE) : 0;
    const netBeforeAlimony = Math.max(0, totalGross - opv - vosms - ipn - unionFee);
    const alimonyAmount = Math.round(netBeforeAlimony * ((options.alimony || 0) / 100));

    const totalNet = Math.max(0, netBeforeAlimony - alimonyAmount - otherDeduct);
    const totalTaxes = opv + vosms + ipn;
    const totalDeductions = totalTaxes + unionFee + alimonyAmount + otherDeduct;

    return {
        R,
        norm,
        totalHours,
        workHoursClean,
        holidayHours,
        nightHours,
        overtimeHours,
        trainingHours,
        roadHours,
        shiftDays,
        shiftRate,
        bonusPercent,
        bonusBase,
        basicPay,
        holidayBase,
        holidayExtra,
        holidayTotal,
        nightPay,
        overtimePay,
        trainingPay,
        bonusPay,
        roadPay,
        shiftAllowance,
        jointPay,
        jointFormula,
        vacationPay,
        vacationWorkDays,
        avgDailyWage,
        resortAllowance,
        sickPay,
        sickFormula,
        otherGross,
        otherDeduct,
        totalGross,
        opv,
        opvCapped: totalGross > opvCapIncome,
        vosms,
        vosmsCapped: totalGross > vosmsCapIncome,
        appliedDeduction,
        taxableIncome,
        ipn,
        unionFee,
        alimonyPercent: options.alimony || 0,
        alimonyAmount,
        totalTaxes,
        totalDeductions,
        totalNet
    };
}

function readCurrentOptionsFromUI() {
    const salary = parseFloat(document.getElementById('base-salary')?.value) || 0;
    const bonusPercent = parseFloat(document.getElementById('bonus-percent')?.value) || 0;
    const taxDeduction = !!document.getElementById('tax-deduction-toggle')?.checked;
    const alimony = parseFloat(document.getElementById('alimony-percent')?.value) || 0;
    const joint = !!document.getElementById('joint-role')?.checked;
    const jointPercent = parseFloat(document.getElementById('joint-percent')?.value) || 0;
    const jointStart = parseLocalDate(document.getElementById('joint-start')?.value);
    const jointEnd = parseLocalDate(document.getElementById('joint-end')?.value);

    const vacation = !!document.getElementById('vacation-toggle')?.checked;
    const vacStart = parseLocalDate(document.getElementById('vacation-start')?.value);
    const vacEnd = parseLocalDate(document.getElementById('vacation-end')?.value);
    const avgDailyWage = parseFloat(document.getElementById('avg-daily-wage')?.value) || 0;
    const resortAllowance = parseFloat(document.getElementById('resort-allowance')?.value) || 0;

    const sick = !!document.getElementById('sick-leave-toggle')?.checked;
    const sickStart = parseLocalDate(document.getElementById('sick-start')?.value);
    const sickEnd = parseLocalDate(document.getElementById('sick-end')?.value);
    const sickCustomAmount = parseFloat(document.getElementById('sick-custom-amount')?.value) || 0;

    const shiftRate = parseFloat(document.getElementById('input-shift-rate')?.value) || 0;

    return {
        workMode: currentState.workMode,
        salary,
        bonusPercent,
        taxDeduction,
        alimony,
        joint,
        jointPercent,
        jointStart,
        jointEnd,
        vacation,
        vacStart,
        vacEnd,
        avgDailyWage,
        resortAllowance,
        sick,
        sickStart,
        sickEnd,
        sickCustomAmount,
        shiftRate
    };
}

function readCurrentHoursFromUI() {
    const m = currentState.selectedMonth;
    const num = (id, def = 0) => {
        const el = document.getElementById(id);
        if (!el || el.value === '') return def;
        const v = parseFloat(el.value);
        return isNaN(v) ? def : Math.max(0, v);
    };
    return {
        norm: Math.max(1, num('input-norm', NORMS_2026[m])),
        total: num('input-total', 0),
        holiday: num('input-holiday', 0),
        night: num('input-night', 0),
        overtime: num('input-overtime', 0),
        training: num('input-training', 0),
        road: num('input-road', 0),
        shiftDays: num('input-shift-days', 0),
        otherGross: num('input-other-gross', 0),
        otherDeduct: num('input-other-deduct', 0)
    };
}

let calcTimeout;
function calculate() {
    clearTimeout(calcTimeout);
    calcTimeout = setTimeout(_calculate, 50);
}

function _calculate() {
    const options = readCurrentOptionsFromUI();
    currentState.salary = options.salary;
    currentState.bonusPercent = options.bonusPercent;
    currentState.taxDeduction = options.taxDeduction;
    currentState.alimony = options.alimony;
    currentState.joint = options.joint;
    currentState.jointPercent = options.jointPercent;
    currentState.shiftRate = options.shiftRate;
    savePersistentState();

    const hours = readCurrentHoursFromUI();
    const unionFee = !!document.getElementById('union-fee-toggle')?.checked;

    const result = computeMonthPayroll(currentState.selectedMonth, hours, { ...options, unionFee });
    currentState.lastNet = result.totalNet;

    // Расходы активные в выбранном месяце
    const activeExpenses = currentState.expenses.filter(checkIsActive);
    const totalExpenses = activeExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const expenseRatio = result.totalNet > 0 ? (totalExpenses / result.totalNet) : 0;
    const isCritical = expenseRatio > 0.85;
    const freeBalance = result.totalNet - totalExpenses;

    updateDisplay(result, { totalExpenses, expenseRatio, isCritical, freeBalance });
    calculateYearlyProjection(options);
}

function updateDisplay(r, budget) {
    animateValue('res-net', r.totalNet);
    animateValue('res-gross', r.totalGross);
    animateValue('res-tax', r.totalDeductions);
    animateValue('res-free-balance', budget.freeBalance);
    animateValue('res-total-expenses', budget.totalExpenses);

    const reducibleLabel = document.getElementById('res-reducible-total');
    if (reducibleLabel) {
        reducibleLabel.textContent = budget.isCritical ? t('budget_critical') : t('budget_normal');
        reducibleLabel.style.color = budget.isCritical ? "#f87171" : "#10b981";
    }

    const hUnit = t('formula_hours_unit');
    const rateStr = `${Math.round(r.R).toLocaleString('ru-RU')} ${t('formula_rate_unit')}`;

    const detailedGross = document.getElementById('detailed-gross');
    if (detailedGross) {
        const rows = [];
        rows.push(renderRow(t('row_basic'), r.basicPay, `${r.workHoursClean}${hUnit} × ${rateStr}`));

        if (r.holidayTotal > 0) {
            rows.push(renderRow(t('row_holiday'), r.holidayTotal, `${r.holidayHours}${hUnit} × ${rateStr} × 1.5`));
        }
        if (r.nightPay > 0) {
            rows.push(renderRow(t('row_night'), r.nightPay, `${r.nightHours}${hUnit} × ${rateStr} × 0.5`));
        }
        if (r.overtimePay > 0) {
            rows.push(renderRow(t('row_overtime'), r.overtimePay, `${r.overtimeHours}${hUnit} × ${rateStr} × 1.5`));
        }
        if (r.trainingPay > 0) {
            rows.push(renderRow(t('row_training'), r.trainingPay, `${r.trainingHours}${hUnit} × ${rateStr}`));
        }
        if (r.bonusPay > 0) {
            rows.push(renderRow(`${t('row_bonus')} (${r.bonusPercent}%)`, r.bonusPay, `${Math.round(r.bonusBase).toLocaleString('ru-RU')} ₸ × ${r.bonusPercent}%`));
        }
        if (r.roadPay > 0) {
            rows.push(renderRow(t('row_road'), r.roadPay, `${r.roadHours}${hUnit} × ${rateStr}`));
        }
        if (r.shiftAllowance > 0) {
            rows.push(renderRow(t('row_shift'), r.shiftAllowance, `${r.shiftDays} ${t('formula_days_unit')} × ${r.shiftRate.toLocaleString('ru-RU')} ₸`));
        }
        if (r.jointPay > 0) {
            rows.push(renderRow(t('row_joint'), r.jointPay, r.jointFormula));
        }
        if (r.vacationPay > 0) {
            rows.push(renderRow(t('row_vacation_pay'), r.vacationPay, `${r.vacationWorkDays} ${t('formula_work_days')} × ${Math.round(r.avgDailyWage).toLocaleString('ru-RU')} ₸`));
        }
        if (r.resortAllowance > 0) {
            rows.push(renderRow(t('row_resort'), r.resortAllowance, t('formula_manual')));
        }
        if (r.sickPay > 0) {
            rows.push(renderRow(t('row_sick'), r.sickPay, r.sickFormula));
        }
        if (r.otherGross > 0) {
            rows.push(renderRow(t('row_other_gross'), r.otherGross, t('formula_manual')));
        }

        rows.push(renderRow(t('row_total_gross'), r.totalGross, '', true));
        detailedGross.innerHTML = rows.join('');
    }

    const detailedTaxes = document.getElementById('detailed-taxes');
    if (detailedTaxes) {
        const ipnFormula = r.appliedDeduction > 0
            ? `(${Math.round(r.totalGross - r.opv - r.vosms).toLocaleString('ru-RU')} − ${r.appliedDeduction.toLocaleString('ru-RU')}) × 10%`
            : `${Math.round(r.totalGross - r.opv - r.vosms).toLocaleString('ru-RU')} × 10%`;

        const taxRows = [
            renderRow(t('tax_opv'), r.opv, r.opvCapped ? t('formula_cap_opv') : 'Gross × 10%'),
            renderRow(t('tax_vosms'), r.vosms, r.vosmsCapped ? t('formula_cap_vosms') : 'Gross × 2%'),
            renderRow(t('tax_ipn'), r.ipn, ipnFormula)
        ];

        if (r.unionFee > 0) {
            taxRows.push(renderRow(t('tax_union'), r.unionFee, 'Gross × 1%'));
        }
        if (r.alimonyAmount > 0) {
            taxRows.push(renderRow(t('tax_alimony'), r.alimonyAmount, `Net × ${r.alimonyPercent}%`));
        }
        if (r.otherDeduct > 0) {
            taxRows.push(renderRow(t('tax_other_deduct'), r.otherDeduct, t('formula_manual')));
        }

        taxRows.push(renderRow(t('row_total_net'), r.totalNet, '', true));
        detailedTaxes.innerHTML = taxRows.join('');
    }

    updateDonutChart(r.totalNet, budget.totalExpenses);
    renderSavingsAnalysis(currentState.expenses.filter(checkIsActive), r.totalNet);
}

function renderRow(label, value, formula = '', isTotal = false) {
    return `
        <div class="breakdown-row ${isTotal ? 'breakdown-total' : ''}">
            <div class="breakdown-info">
                <div class="breakdown-label">
                    <span>${label}</span>
                </div>
                ${formula ? `<div class="breakdown-formula">${formula}</div>` : ''}
            </div>
            <div class="breakdown-value">
                ${formatCurrency(value)}
            </div>
        </div>
    `;
}

function calculateYearlyProjection(optionsArg) {
    const options = optionsArg || readCurrentOptionsFromUI();
    let totalYearNet = 0;
    let totalYearTax = 0;
    const monthlyData = [];

    for (let m = 0; m < 12; m++) {
        const hoursData = (m === currentState.selectedMonth)
            ? readCurrentHoursFromUI()
            : getMonthHours(currentState.workMode, m, true);
        const unionFee = getUnionStateForMonth(m);
        const res = computeMonthPayroll(m, hoursData, { ...options, unionFee });
        totalYearNet += res.totalNet;
        totalYearTax += res.totalTaxes;
        monthlyData.push(res.totalNet);
    }

    const avgMonthNet = totalYearNet / 12;

    const totalYearExpenses = currentState.expenses.reduce((sum, exp) => {
        if (exp.type === 'regular') return sum + (exp.amount * 12);
        if (exp.type === 'credit') return sum + (exp.amount * Math.min(exp.term, 12));
        if (exp.type === 'once') return sum + exp.amount;
        return sum;
    }, 0);

    animateValue('dash-year-net', totalYearNet);
    animateValue('dash-avg-month', avgMonthNet);
    animateValue('dash-year-exp', totalYearExpenses);
    animateValue('dash-year-free', totalYearNet - totalYearExpenses);

    const summaryEl = document.getElementById('dash-mode-summary');
    if (summaryEl) {
        const modeLabel = currentState.workMode === 'shift' ? t('mode_shift') : t('mode_office');
        summaryEl.textContent = `${modeLabel} • ${t('dash_year_taxes_prefix')}: ${formatCurrency(totalYearTax)}`;
    }

    const chartContainer = document.getElementById('yearly-mini-chart');
    if (chartContainer) {
        const maxNet = Math.max(...monthlyData, 1);
        const monthsShort = TRANSLATIONS[currentState.lang].months;
        chartContainer.innerHTML = monthlyData.map((val, i) => `
            <div class="chart-bar ${i === currentState.selectedMonth ? 'active-month' : ''}"
                 style="height: ${Math.max(4, (val / maxNet) * 100)}%"
                 title="${monthsShort[i]}: ${formatCurrency(val)}"
                 data-value="${Math.round(val / 1000)}k"></div>
        `).join('');
    }
}

function switchTab(tabId, btn) {
    document.querySelectorAll('.tab').forEach(tabEl => tabEl.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const tabs = ['dashboard', 'calc', 'details', 'expenses'];
    tabs.forEach(tabName => {
        const el = document.getElementById(`tab-${tabName}`);
        if (el) el.style.display = (tabName === tabId) ? 'block' : 'none';
    });

    if (tabId === 'dashboard') {
        calculateYearlyProjection();
    }
    if (tabId === 'expenses') {
        renderExpenses();
        updateDonutChart(currentState.lastNet, currentState.expenses.filter(checkIsActive).reduce((s, e) => s + e.amount, 0));
    }
}

const CATEGORY_COLORS = {
    income: '#10b981',
    credits: '#f87171',
    utilities: '#60a5fa',
    education: '#8b5cf6',
    shopping: '#fbbf24',
    entertainment: '#ec4899',
    events: '#f97316',
    food: '#22c55e',
    other: '#94a3b8'
};

const CATEGORY_LABELS = {
    credits: 'cat_credits',
    utilities: 'cat_utilities',
    education: 'cat_education',
    shopping: 'cat_shopping',
    entertainment: 'cat_entertainment',
    events: 'cat_events',
    food: 'cat_food',
    other: 'cat_other'
};

function updateDonutChart(net, totalExpenses) {
    const container = document.getElementById('donut-segments-container');
    const legend = document.querySelector('.legend');
    const pctText = document.getElementById('donut-pct');

    if (!container || !legend) return;

    if (isNaN(net) || net <= 0) {
        container.innerHTML = '';
        if (pctText) pctText.textContent = '0%';
        return;
    }

    const activeExpenses = currentState.expenses.filter(checkIsActive);
    const categoryTotals = {};
    activeExpenses.forEach(exp => {
        const cat = exp.category || 'other';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amount;
    });

    const circumference = 2 * Math.PI * 85;
    container.innerHTML = '';
    legend.innerHTML = '';

    let currentOffset = 0;
    const freeAmount = Math.max(0, net - totalExpenses);
    const freeRatio = freeAmount / net;

    if (freeRatio > 0) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", "100");
        circle.setAttribute("cy", "100");
        circle.setAttribute("r", "85");
        circle.setAttribute("fill", "transparent");
        circle.setAttribute("stroke", CATEGORY_COLORS.income);
        circle.setAttribute("stroke-width", "15");
        circle.style.strokeDasharray = `${circumference * freeRatio} ${circumference}`;
        circle.style.strokeDashoffset = -currentOffset;
        circle.style.transition = "stroke-dashoffset 0.8s ease, stroke-dasharray 0.8s ease";
        container.appendChild(circle);

        currentOffset += circumference * freeRatio;
        legend.innerHTML += `
            <div class="legend-item">
                <div class="dot" style="background: ${CATEGORY_COLORS.income}"></div>
                <span>${t('free_pct_label')}</span>
            </div>
        `;
    }

    const totalRatioSum = Math.max(net, totalExpenses);
    Object.keys(categoryTotals).forEach(cat => {
        const amount = categoryTotals[cat];
        const ratio = amount / totalRatioSum;
        if (ratio <= 0) return;

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", "100");
        circle.setAttribute("cy", "100");
        circle.setAttribute("r", "85");
        circle.setAttribute("fill", "transparent");
        circle.setAttribute("stroke", CATEGORY_COLORS[cat] || CATEGORY_COLORS.other);
        circle.setAttribute("stroke-width", "15");
        circle.style.strokeDasharray = `${circumference * ratio} ${circumference}`;
        circle.style.strokeDashoffset = -currentOffset;
        circle.style.transition = "stroke-dashoffset 0.8s ease, stroke-dasharray 0.8s ease";
        container.appendChild(circle);

        currentOffset += circumference * ratio;
        legend.innerHTML += `
            <div class="legend-item">
                <div class="dot" style="background: ${CATEGORY_COLORS[cat] || CATEGORY_COLORS.other}"></div>
                <span>${t(CATEGORY_LABELS[cat]) || cat}</span>
            </div>
        `;
    });

    const freePct = Math.round((freeAmount / net) * 100);
    if (pctText) {
        if (typeof gsap !== 'undefined') {
            const currentPct = parseInt(pctText.textContent, 10) || 0;
            gsap.to({ val: currentPct }, {
                val: freePct,
                duration: 0.6,
                ease: "power2.out",
                onUpdate: function () {
                    pctText.textContent = Math.round(this.targets()[0].val) + '%';
                }
            });
        } else {
            pctText.textContent = freePct + '%';
        }
    }
}

function formatCurrency(val) {
    const safe = isNaN(val) ? 0 : val;
    return safe.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₸';
}

const animationTargets = {};

function animateValue(id, value) {
    const el = document.getElementById(id);
    if (!el) return;

    if (typeof gsap === 'undefined') {
        el.textContent = formatCurrency(value);
        return;
    }

    if (!animationTargets[id]) {
        const currentText = el.textContent.replace(/[^\d.,-]/g, '').replace(',', '.');
        animationTargets[id] = { val: parseFloat(currentText) || 0 };
    }

    gsap.to(animationTargets[id], {
        val: value,
        duration: 0.6,
        overwrite: true,
        ease: "power2.out",
        onUpdate: () => {
            el.textContent = formatCurrency(animationTargets[id].val);
        }
    });
}

function saveExpenses() {
    localStorage.setItem('shiftcalc_expenses', JSON.stringify(currentState.expenses));
}

function loadExpenses() {
    const saved = localStorage.getItem('shiftcalc_expenses');
    if (saved) {
        currentState.expenses = safeJsonParse(saved, []);
        renderExpenses();
    }
}

function addExpense() {
    const nameEl = document.getElementById('exp-name');
    const amountEl = document.getElementById('exp-amount');
    const typeEl = document.getElementById('exp-type');
    const termEl = document.getElementById('exp-term');
    const categoryEl = document.getElementById('exp-category');

    const name = nameEl ? nameEl.value.trim() : '';
    const amount = parseFloat(amountEl?.value);
    const type = typeEl ? typeEl.value : 'regular';
    const term = parseInt(termEl?.value, 10) || 1;
    const category = categoryEl ? categoryEl.value : 'other';

    if (!name || isNaN(amount) || amount <= 0) return;

    const mandatoryCategories = ['credits', 'utilities', 'education', 'food'];
    const priority = mandatoryCategories.includes(category) ? 'mandatory' : 'optional';

    const newExpense = {
        id: Date.now(),
        name,
        amount,
        category,
        type,
        priority,
        startMonth: currentState.selectedMonth,
        term: (type === 'credit') ? Math.max(1, term) : 1,
        isReducible: priority === 'optional'
    };

    currentState.expenses.push(newExpense);
    saveExpenses();
    renderExpenses();
    _calculate();

    if (nameEl) nameEl.value = '';
    if (amountEl) amountEl.value = '';
    if (termEl) termEl.value = '';
}

function toggleTermField() {
    const type = document.getElementById('exp-type')?.value;
    const field = document.getElementById('term-field');
    if (!field) return;

    if (type === 'credit') {
        field.style.display = 'block';
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(field, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.3 });
        }
    } else {
        if (typeof gsap !== 'undefined') {
            gsap.to(field, { height: 0, opacity: 0, duration: 0.2, onComplete: () => { field.style.display = 'none'; } });
        } else {
            field.style.display = 'none';
        }
    }
}

function deleteExpense(id) {
    currentState.expenses = currentState.expenses.filter(e => e.id !== id);
    saveExpenses();
    renderExpenses();
    _calculate();
}

function checkIsActive(exp) {
    if (exp.type === 'regular') return true;
    if (exp.type === 'once') return exp.startMonth === currentState.selectedMonth;
    if (exp.type === 'credit') {
        const monthsPassed = currentState.selectedMonth - exp.startMonth;
        return monthsPassed >= 0 && monthsPassed < exp.term;
    }
    return true;
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderExpenses() {
    const list = document.getElementById('expenses-list');
    if (!list) return;

    const activeExpenses = currentState.expenses.filter(checkIsActive);
    if (activeExpenses.length === 0) {
        list.innerHTML = `<div style="text-align:center; opacity:0.5; padding:20px">${t('exp_empty')}</div>`;
        renderSavingsAnalysis([], currentState.lastNet);
        return;
    }

    const groups = {
        credit: { title: t('exp_group_credit'), items: [] },
        regular: { title: t('exp_group_reg'), items: [] },
        once: { title: t('exp_group_once'), items: [] }
    };

    activeExpenses.forEach(exp => {
        if (groups[exp.type]) groups[exp.type].items.push(exp);
    });

    let html = '';
    for (const [key, group] of Object.entries(groups)) {
        if (group.items.length === 0) continue;
        html += `<div class="expense-group-header">${group.title}</div>`;
        group.items.forEach(exp => {
            const remainingMonths = exp.term - (currentState.selectedMonth - exp.startMonth);
            html += `
                <div class="expense-item ${exp.priority === 'optional' ? 'reducible' : ''}">
                    <div class="expense-info">
                        <div style="display:flex; align-items:center; gap:8px">
                            <span class="expense-name">${escapeHtml(exp.name)}</span>
                            <span class="priority-badge ${exp.priority === 'mandatory' ? 'priority-mandatory' : 'priority-optional'}">
                                ${exp.priority === 'mandatory' ? t('exp_pri_mandatory') : t('exp_pri_optional')}
                            </span>
                        </div>
                        <div class="expense-meta">
                            <span class="type-badge">${key === 'credit' ? t('exp_type_credit_label') : key === 'regular' ? t('exp_type_reg_label') : t('exp_type_once_label')}</span>
                            ${exp.type === 'credit' ? `
                                <span class="expense-term">
                                    ${t('exp_remains')}: ${remainingMonths} ${t('exp_month_unit')}
                                    / ${formatCurrency(exp.amount * remainingMonths)}
                                </span>
                            ` : ''}
                            ${exp.type === 'regular' ? `<span class="expense-term">${t('exp_active_always')}</span>` : ''}
                        </div>
                    </div>
                    <div class="expense-actions">
                        <span class="expense-amount">${formatCurrency(exp.amount)}</span>
                        <button class="btn-delete" onclick="deleteExpense(${exp.id})" aria-label="Delete">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </div>
            `;
        });
    }

    list.innerHTML = html;
    renderSavingsAnalysis(activeExpenses, currentState.lastNet);
}

function renderSavingsAnalysis(activeExpenses, netValue) {
    const panel = document.getElementById('savings-panel');
    if (!panel) return;

    const totalExpenses = activeExpenses.reduce((sum, e) => sum + e.amount, 0);
    const ratio = netValue > 0 ? (totalExpenses / netValue) : 0;

    if (ratio <= 0.85) {
        panel.style.display = 'none';
        return;
    }

    const optionalExpenses = activeExpenses.filter(e => e.priority === 'optional');
    if (optionalExpenses.length === 0) {
        panel.style.display = 'block';
        panel.className = 'savings-card critical';
        panel.innerHTML = `
            <div class="savings-title">${t('savings_critical_title')}</div>
            <div class="savings-text">${t('savings_critical_desc')}</div>
        `;
        return;
    }

    const totalPotentialSavings = optionalExpenses.reduce((sum, e) => sum + e.amount, 0);

    panel.style.display = 'block';
    panel.className = 'savings-card critical';

    const desc = t('savings_warning_desc')
        .replace('{ratio}', `<b>${Math.round(ratio * 100)}</b>`)
        .replace('{count}', `<span class="savings-amount">${optionalExpenses.length}</span>`)
        .replace('{amount}', `<span class="savings-amount">${formatCurrency(totalPotentialSavings)}</span>`);

    panel.innerHTML = `
        <div class="savings-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            ${t('savings_warning_title')}
        </div>
        <div class="savings-text">${desc}</div>
    `;
}
