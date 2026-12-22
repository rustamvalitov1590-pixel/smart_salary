// Tabys 2026 — Universal Income, Tax & Personal Budget Engine

const DEFAULT_RATES = {
    opvRate: 10,                // ОПВ (%)
    vosmsRate: 2,               // ВОСМС (%)
    ipnRate: 10,                // ИПН (%)
    taxDeductionAmount: 129750, // Базовый вычет 30 МРП (2026)
    applyDeduction: true,
    applyCaps: true,            // Лимиты РК: ОПВ 50 МЗП, ВОСМС 20 МЗП
    holidayMult: 1.5,           // Коэффициент праздничных / выходных (×)
    nightPct: 50,               // Доплата за ночные (+%)
    overtimeMult: 1.5           // Коэффициент сверхурочных (×)
};

const CONFIG = {
    MRP_2026: 4325,
    MZP_2026: 85000,
    OPV_MAX_MZP: 50,
    VOSMS_MAX_MZP: 20,
    SICK_LEAVE_MAX_MRP: 25,
    AVG_WORK_DAYS_2026: 20.58
};

// Официальный баланс рабочего времени РК на 2026 год (40-часовая 5-дневная неделя)
const NORMS_2026 = [152, 160, 144, 176, 136, 176, 176, 168, 176, 168, 168, 176];

const TRANSLATIONS = {
    ru: {
        app_title: "Tabys",
        app_subtitle: "Универсальный калькулятор дохода и личного бюджета",
        preloader_net_label: "РАСЧЕТ ЧИСТОГО ДОХОДА",
        preloader_subtitle: "Инициализация финансового движка",
        tab_dashboard: "Обзор",
        tab_calc: "Калькулятор",
        tab_details: "Детализация",
        tab_expenses: "Расходы",
        welcome_title: "Универсальный расчет дохода (2026)",
        welcome_desc: "Гибкий калькулятор для любых условий оплаты: выберите формат работы (офис или вахта), введите оклад, свои часы, настройте ставки налогов и любые удержания без привязки к шаблонам.",
        card_work_mode: "Формат работы",
        mode_office: "Офис",
        mode_shift: "Вахта",
        mode_office_hint: "Стандартный режим: введите норму и фактически отработанные часы за месяц.",
        mode_shift_hint: "Вахтовый режим: введите отработанные часы, ночные, праздничные, часы в пути и суточные.",
        card_main_params: "Основные параметры",
        label_salary: "Оклад (Gross, ₸)",
        label_month: "Месяц 2026",
        label_bonus_percent: "Премия (%)",
        label_other_gross: "Прочие начисления (Gross, ₸)",
        label_rates_settings: "Настройки налогов и коэффициентов",
        sub_rates_settings: "По умолчанию ставки РК 2026 — можно изменить под любые условия",
        label_opv_rate: "ОПВ (%)",
        label_vosms_rate: "ВОСМС (%)",
        label_ipn_rate: "ИПН (%)",
        label_tax_deduction_amount: "Налоговый вычет (₸)",
        label_apply_deduction: "Применять вычет",
        label_apply_caps: "Лимиты ОПВ/ВОСМС (50/20 МЗП)",
        rates_multipliers_title: "Коэффициенты оплаты часов",
        label_holiday_mult: "Праздн. (×)",
        label_night_pct: "Ночные (+%)",
        label_overtime_mult: "Сверхур. (×)",
        btn_reset_rates: "Сбросить по умолчанию (РК 2026)",
        label_joint: "Дополнительная надбавка (%)",
        sub_joint: "Процентная доплата к окладу за весь месяц или период",
        label_joint_percent: "Процент надбавки (%)",
        label_joint_period: "Период с",
        label_joint_period_end: "Период по",
        joint_period_hint: "* Необязательно. Если даты не указаны — надбавка считается за весь месяц",
        label_vacation: "Отпускные",
        sub_vacation: "Расчет в месяце начала отпуска",
        label_vac_start: "Начало отпуска",
        label_vac_end: "Конец отпуска",
        label_avg_daily_wage: "Средний дневной заработок (₸)",
        label_resort_allowance: "Доп. выплата к отпуску (₸)",
        sub_avg_daily_wage: "Если оставить средний заработок пустым — используется оценка от оклада (оклад / 20.58 раб. дней)",
        label_sick: "Больничный",
        sub_sick: "Пособие по временной нетрудоспособности",
        label_sick_start: "Больничный с",
        label_sick_end: "Больничный по",
        label_sick_custom: "Сумма пособия (₸, необязательно)",
        sick_custom_hint: "Если не указывать — рассчитывается автоматически (предел 25 МРП = 108 125 ₸/мес)",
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
        card_custom_deductions: "Дополнительные удержания",
        deductions_hint: "Добавьте любые удержания без привязки к категориям: фиксированной суммой или процентом от Gross / Net.",
        label_deduct_name: "Название (необязательно)",
        placeholder_deduct_name: "Напр. Удержание 1",
        label_deduct_type: "Способ расчета",
        deduct_type_fixed: "Фикс. сумма (₸)",
        deduct_type_pct_gross: "% от Gross (до налогов)",
        deduct_type_pct_net: "% от Net (после налогов)",
        label_deduct_value: "Значение (₸ или %)",
        btn_add_deduction: "+ Добавить удержание",
        deduct_default_name: "Удержание",
        deduct_empty: "Дополнительных удержаний пока нет",
        deduct_badge_fixed: "Фикс",
        deduct_badge_gross: "% Gross",
        deduct_badge_net: "% Net",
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
        dash_chart_title: "Динамика дохода",
        month_short_jan: "Янв",
        month_short_jun: "Июн",
        month_short_dec: "Дек",
        months: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
        row_basic: "Основная оплата",
        row_holiday: "Праздничные / выходные",
        row_night: "Ночные часы",
        row_overtime: "Сверхурочные",
        row_training: "Обучение / командировка",
        row_bonus: "Премия",
        row_road: "Часы в пути",
        row_shift: "Вахтовая надбавка / суточные",
        row_joint: "Дополнительная надбавка",
        row_vacation_pay: "Отпускные",
        row_resort: "Доп. выплата к отпуску",
        row_sick: "Пособие по больничному",
        row_other_gross: "Прочие начисления",
        row_total_gross: "Итого начислено (Gross)",
        row_total_net: "К выдаче на руки (Net)",
        tax_opv: "ОПВ",
        tax_vosms: "ВОСМС",
        tax_ipn: "ИПН",
        formula_hours_unit: "ч",
        formula_days_unit: "дн.",
        formula_work_days: "раб. дн.",
        formula_rate_unit: "₸/ч",
        formula_manual: "Ручной ввод",
        formula_fixed: "Фиксированная сумма",
        formula_cap_opv: "Лимит 50 МЗП",
        formula_cap_vosms: "Лимит 20 МЗП",
        formula_sick_cap: "Лимит 25 МРП",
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
        label_free_balance: "Свободный остаток (Доход - Расходы)",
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
        footer_whats_new: "✨ Что нового",
        donate_title: "Угостить разработчика чаем ☕",
        donate_sub: "Отсканируйте QR в приложении банка",
        donate_banner_btn: "Поддержать",
        announce_badge: "ОБНОВЛЕНИЕ • TABYS",
        announce_title: "Добро пожаловать в обновлённый Tabys!",
        announce_lead: "Калькулятор перешёл на новое имя и стал полностью универсальным — теперь он подходит для любых компаний и форматов работы.",
        announce_item1_title: "Выбор формата: Офис или Вахта",
        announce_item1_desc: "Переключайте режим в один клик — для вахты открываются часы в пути, дни и суточные.",
        announce_item2_title: "Свободный ввод часов",
        announce_item2_desc: "Вместо жёстких шаблонов вы сами вводите свои часы за каждый месяц, а норма РК 2026 подставляется автоматически.",
        announce_item3_title: "Универсальные удержания и налоги",
        announce_item3_desc: "Добавляйте любые удержания (фикс, % от Gross или Net) и при необходимости меняйте ставки налогов и коэффициенты.",
        announce_item4_title: "Ваши расходы сохранены",
        announce_item4_desc: "Ранее добавленные расходы и кредиты автоматически перенесены в обновлённую версию.",
        announce_cta: "Понятно, начать работу"
    },
    kk: {
        app_title: "Tabys",
        app_subtitle: "Табыс пен жеке бюджетті есептеудің әмбебап құралы",
        preloader_net_label: "ТАЗА ТАБЫСТЫ ЕСЕПТЕУ",
        preloader_subtitle: "Қаржылық жүйені іске қосу",
        tab_dashboard: "Шолу",
        tab_calc: "Есептегіш",
        tab_details: "Толығырақ",
        tab_expenses: "Шығындар",
        welcome_title: "Әмбебап табыс есептегіші (2026)",
        welcome_desc: "Кез келген төлем шарттарына арналған икемді есептегіш: жұмыс форматын (офис немесе вахта) таңдаңыз, жалақы мен сағаттарыңызды енгізіңіз, салық мөлшерлемелерін және кез келген ұстап қалуларды еркін баптаңыз.",
        card_work_mode: "Жұмыс форматы",
        mode_office: "Офис",
        mode_shift: "Вахта",
        mode_office_hint: "Стандартты режим: айлық норма мен нақты жұмыс істеген сағаттарыңызды енгізіңіз.",
        mode_shift_hint: "Вахталық режим: жұмыс сағаттарын, түнгі, мерекелік, жолдағы сағаттарды және тәуліктік төлемді енгізіңіз.",
        card_main_params: "Негізгі параметрлер",
        label_salary: "Жалақы (Gross, ₸)",
        label_month: "2026 жылдың айы",
        label_bonus_percent: "Сыйлықақы (%)",
        label_other_gross: "Басқа есептеулер (Gross, ₸)",
        label_rates_settings: "Салықтар мен коэффициенттер баптауы",
        sub_rates_settings: "Әдепкі бойынша ҚР 2026 мөлшерлемелері — кез келген шартқа өзгертуге болады",
        label_opv_rate: "БЖЗҚ (%)",
        label_vosms_rate: "МӘМС (%)",
        label_ipn_rate: "ЖТС (%)",
        label_tax_deduction_amount: "Салық шегерімі (₸)",
        label_apply_deduction: "Шегерімді қолдану",
        label_apply_caps: "БЖЗҚ/МӘМС шектері (50/20 ЕТЖ)",
        rates_multipliers_title: "Сағаттарды төлеу коэффициенттері",
        label_holiday_mult: "Мереке (×)",
        label_night_pct: "Түнгі (+%)",
        label_overtime_mult: "Үстеме (×)",
        btn_reset_rates: "Әдепкі мәнге қайтару (ҚР 2026)",
        label_joint: "Қосымша үстеме (%)",
        sub_joint: "Толық айға немесе белгілі кезеңге пайыздық үстеме",
        label_joint_percent: "Үстеме пайызы (%)",
        label_joint_period: "Кезең басы",
        label_joint_period_end: "Кезең соңы",
        joint_period_hint: "* Міндетті емес. Күндер көрсетілмесе — толық айға есептеледі",
        label_vacation: "Демалыс ақысы",
        sub_vacation: "Демалыс басталған айда есептеледі",
        label_vac_start: "Демалыс басы",
        label_vac_end: "Демалыс соңы",
        label_avg_daily_wage: "Орташа күндік жалақы (₸)",
        label_resort_allowance: "Демалысқа қосымша төлем (₸)",
        sub_avg_daily_wage: "Орташа жалақы бос қалса — оклад бойынша бағаланады (оклад / 20.58 жұмыс күні)",
        label_sick: "Ауру демалысы",
        sub_sick: "Уақытша еңбекке жарамсыздық жәрдемақысы",
        label_sick_start: "Ауру демалысы басы",
        label_sick_end: "Ауру демалысы соңы",
        label_sick_custom: "Жәрдемақы сомасы (₸, міндетті емес)",
        sick_custom_hint: "Көрсетілмесе — автоматты есептеледі (шек 25 АЕК = 108 125 ₸/ай)",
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
        card_custom_deductions: "Қосымша ұстап қалулар",
        deductions_hint: "Санаттарға байланбай кез келген ұстап қалуларды қосыңыз: тұрақты сома немесе Gross / Net пайызымен.",
        label_deduct_name: "Атауы (міндетті емес)",
        placeholder_deduct_name: "Мыс. Ұстап қалу 1",
        label_deduct_type: "Есептеу тәсілі",
        deduct_type_fixed: "Тұрақты сома (₸)",
        deduct_type_pct_gross: "Gross-тан % (салыққа дейін)",
        deduct_type_pct_net: "Net-тен % (салықтан кейін)",
        label_deduct_value: "Мәні (₸ немесе %)",
        btn_add_deduction: "+ Ұстап қалу қосу",
        deduct_default_name: "Ұстап қалу",
        deduct_empty: "Қосымша ұстап қалулар әзірге жоқ",
        deduct_badge_fixed: "Фикс",
        deduct_badge_gross: "% Gross",
        deduct_badge_net: "% Net",
        summary_net: "Қолға тиетін табыс (Net)",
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
        dash_chart_title: "Табыс динамикасы",
        month_short_jan: "Қаң",
        month_short_jun: "Мау",
        month_short_dec: "Жел",
        months: ["Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым", "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан"],
        row_basic: "Негізгі төлем",
        row_holiday: "Мереке / демалыс күндері",
        row_night: "Түнгі сағаттар",
        row_overtime: "Үстеме жұмыс",
        row_training: "Оқу / іссапар",
        row_bonus: "Сыйлықақы",
        row_road: "Жолдағы сағаттар",
        row_shift: "Вахталық үстеме / тәуліктік",
        row_joint: "Қосымша үстеме",
        row_vacation_pay: "Демалыс ақысы",
        row_resort: "Демалысқа қосымша төлем",
        row_sick: "Ауру демалысы жәрдемақысы",
        row_other_gross: "Басқа есептеулер",
        row_total_gross: "Барлығы есептелді (Gross)",
        row_total_net: "Қолға беріледі (Net)",
        tax_opv: "БЖЗҚ / ОПВ",
        tax_vosms: "МӘМС / ВОСМС",
        tax_ipn: "ЖТС / ИПН",
        formula_hours_unit: "сағ",
        formula_days_unit: "күн",
        formula_work_days: "жұм. күн",
        formula_rate_unit: "₸/сағ",
        formula_manual: "Қолмен енгізу",
        formula_fixed: "Тұрақты сома",
        formula_cap_opv: "Шек 50 ЕТЖ",
        formula_cap_vosms: "Шек 20 ЕТЖ",
        formula_sick_cap: "Шек 25 АЕК",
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
        label_free_balance: "Бос қалдық (Табыс - Шығыстар)",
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
        footer_whats_new: "✨ Жаңалықтар",
        donate_title: "Әзірлеушіге шай сыйлау ☕",
        donate_sub: "Банк қосымшасында QR-ды сканерлеңіз",
        donate_banner_btn: "Қолдау көрсету",
        announce_badge: "ЖАҢАРТУ • TABYS",
        announce_title: "Жаңартылған Tabys-қа қош келдіңіз!",
        announce_lead: "Есептегіш жаңа атауға өтті және толығымен әмбебап болды — енді ол кез келген компания мен жұмыс форматына жарайды.",
        announce_item1_title: "Жұмыс форматын таңдау: Офис немесе Вахта",
        announce_item1_desc: "Режимді бір батырмамен ауыстырыңыз — вахта үшін жолдағы сағаттар, күндер мен тәуліктік төлем ашылады.",
        announce_item2_title: "Сағаттарды еркін енгізу",
        announce_item2_desc: "Қатаң үлгілердің орнына әр айдағы сағаттарыңызды өзіңіз енгізесіз, ал ҚР 2026 нормасы автоматты түрде қойылады.",
        announce_item3_title: "Әмбебап ұстап қалулар мен салықтар",
        announce_item3_desc: "Кез келген ұстап қалуларды (фикс, Gross не Net пайызы) қосып, қажет болса салық мөлшерлемелерін өзгертіңіз.",
        announce_item4_title: "Шығындарыңыз сақталды",
        announce_item4_desc: "Бұрын енгізген шығындарыңыз бен кредиттеріңіз жаңа нұсқаға автоматты түрде көшірілді.",
        announce_cta: "Түсінікті, жұмысты бастау"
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

const savedRates = safeJsonParse(localStorage.getItem('tabys_rates'), null);

let currentState = {
    lang: localStorage.getItem('tabys_lang') || localStorage.getItem('selected_lang') || 'ru',
    workMode: (localStorage.getItem('tabys_workMode') || localStorage.getItem('workMode')) === 'shift' ? 'shift' : 'office',
    salary: parseFloat(localStorage.getItem('tabys_salary') || localStorage.getItem('salary')) || 500000,
    bonusPercent: parseFloat(localStorage.getItem('tabys_bonusPercent') || localStorage.getItem('bonusPercent')) || 0,
    joint: (localStorage.getItem('tabys_joint') || localStorage.getItem('joint')) === 'true',
    jointPercent: parseFloat(localStorage.getItem('tabys_jointPercent') || localStorage.getItem('jointPercent')) || 30,
    shiftRate: parseFloat(localStorage.getItem('tabys_shiftRate') || localStorage.getItem('shiftRate')) || 0,
    rates: { ...DEFAULT_RATES, ...(savedRates || {}) },
    customDeductions: safeJsonParse(localStorage.getItem('tabys_custom_deductions'), []),
    monthlyInputs: safeJsonParse(
        localStorage.getItem('tabys_monthly_inputs') || localStorage.getItem('smart_salary_monthly_inputs'),
        { office: {}, shift: {} }
    ),
    expenses: safeJsonParse(
        localStorage.getItem('tabys_expenses') || localStorage.getItem('shiftcalc_expenses'),
        []
    ),
    selectedMonth: new Date().getMonth(),
    lastNet: 0,
    lastResult: null
};

if (!currentState.monthlyInputs.office) currentState.monthlyInputs.office = {};
if (!currentState.monthlyInputs.shift) currentState.monthlyInputs.shift = {};

function savePersistentState() {
    localStorage.setItem('tabys_lang', currentState.lang);
    localStorage.setItem('tabys_workMode', currentState.workMode);
    localStorage.setItem('tabys_salary', currentState.salary);
    localStorage.setItem('tabys_bonusPercent', currentState.bonusPercent);
    localStorage.setItem('tabys_joint', currentState.joint);
    localStorage.setItem('tabys_jointPercent', currentState.jointPercent);
    localStorage.setItem('tabys_shiftRate', currentState.shiftRate);
    localStorage.setItem('tabys_rates', JSON.stringify(currentState.rates));
    localStorage.setItem('tabys_custom_deductions', JSON.stringify(currentState.customDeductions));
    localStorage.setItem('tabys_monthly_inputs', JSON.stringify(currentState.monthlyInputs));
}

function t(key) {
    const dict = TRANSLATIONS[currentState.lang] || TRANSLATIONS.ru;
    return dict[key] !== undefined ? dict[key] : key;
}

function changeLanguage(lang) {
    currentState.lang = lang;
    localStorage.setItem('tabys_lang', lang);
    updateLangButtons();
    updateUIStrings();
    renderMonthDropdown();
    updateWorkModeUI();
    renderCustomDeductions();
    renderExpenses();
    _calculate();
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
    loadRatesToUI();
    loadMonthFieldsToUI();
    _calculate();
    runDashboardPreloader();
});

function initApp() {
    const salaryEl = document.getElementById('base-salary');
    if (salaryEl) salaryEl.value = currentState.salary;

    const bonusEl = document.getElementById('bonus-percent');
    if (bonusEl) bonusEl.value = currentState.bonusPercent || '';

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
}

function runDashboardPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) {
        hidePreloader();
        return;
    }

    const res = currentState.lastResult;
    const targetGross = (res && res.totalGross > 0) ? Math.round(res.totalGross) : 650000;
    const targetTax = (res && res.totalDeductions > 0) ? Math.round(res.totalDeductions) : 118525;
    const targetNet = (res && res.totalNet > 0) ? Math.round(res.totalNet) : (targetGross - targetTax);
    const targetRate = (res && res.R > 0) ? Math.round(res.R) : 3693;

    const pctEl = document.getElementById('preloader-pct');
    const netEl = document.getElementById('preloader-net');
    const grossEl = document.getElementById('preloader-gross');
    const taxEl = document.getElementById('preloader-tax');
    const rateEl = document.getElementById('preloader-rate');
    const rateUnit = t('formula_rate_unit');

    if (typeof gsap === 'undefined') {
        if (pctEl) pctEl.textContent = '100%';
        if (netEl) netEl.textContent = `${targetNet.toLocaleString('ru-RU')} ₸`;
        if (grossEl) grossEl.textContent = `${targetGross.toLocaleString('ru-RU')} ₸`;
        if (taxEl) taxEl.textContent = `−${targetTax.toLocaleString('ru-RU')} ₸`;
        if (rateEl) rateEl.textContent = `${targetRate.toLocaleString('ru-RU')} ${rateUnit}`;
        setTimeout(hidePreloader, 350);
        return;
    }

    const counters = { pct: 0, net: 0, gross: 0, tax: 0, rate: 0 };

    const tl = gsap.timeline({ onComplete: hidePreloader });

    tl.fromTo(".preloader-dash",
        { y: 20, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" }
    )
    .to(counters, {
        pct: 100,
        net: targetNet,
        gross: targetGross,
        tax: targetTax,
        rate: targetRate,
        duration: 1.15,
        ease: "power2.out",
        onUpdate: () => {
            if (pctEl) pctEl.textContent = `${Math.round(counters.pct)}%`;
            if (netEl) netEl.textContent = `${Math.round(counters.net).toLocaleString('ru-RU')} ₸`;
            if (grossEl) grossEl.textContent = `${Math.round(counters.gross).toLocaleString('ru-RU')} ₸`;
            if (taxEl) taxEl.textContent = `−${Math.round(counters.tax).toLocaleString('ru-RU')} ₸`;
            if (rateEl) rateEl.textContent = `${Math.round(counters.rate).toLocaleString('ru-RU')} ${rateUnit}`;
        }
    }, "-=0.15")
    .fromTo(".preloader-sparkline .spark-bar",
        { scaleY: 0.08, opacity: 0.25 },
        { scaleY: 1, opacity: 1, duration: 0.65, stagger: 0.07, ease: "back.out(1.4)" },
        "<0.05"
    )
    .to("#preloader-progress", {
        width: "100%",
        duration: 1.15,
        ease: "power2.inOut"
    }, "<");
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
                        duration: 0.55,
                        stagger: 0.04,
                        ease: "power2.out",
                        clearProps: "all"
                    });
                });
            }
            _calculate();
            maybeShowAnnouncement();
        }
    };

    if (!preloader) {
        reveal();
        return;
    }

    preloader.classList.add('fade-out');
    if (typeof gsap !== 'undefined') {
        gsap.to(".preloader-dash", {
            scale: 0.96,
            y: -12,
            opacity: 0,
            duration: 0.35,
            ease: "power2.in"
        });
    }
    setTimeout(reveal, 400);
}

function loadRatesToUI() {
    const r = currentState.rates;
    const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
    };
    set('rate-opv', r.opvRate);
    set('rate-vosms', r.vosmsRate);
    set('rate-ipn', r.ipnRate);
    set('rate-tax-deduction', r.taxDeductionAmount);
    set('rate-holiday-mult', r.holidayMult);
    set('rate-night-pct', r.nightPct);
    set('rate-overtime-mult', r.overtimeMult);

    const dedCB = document.getElementById('tax-deduction-toggle');
    if (dedCB) dedCB.checked = !!r.applyDeduction;

    const capsCB = document.getElementById('apply-caps-toggle');
    if (capsCB) capsCB.checked = !!r.applyCaps;
}

function onRatesInput() {
    const num = (id, def, min = 0) => {
        const el = document.getElementById(id);
        if (!el || el.value === '') return def;
        const v = parseFloat(el.value);
        return isNaN(v) ? def : Math.max(min, v);
    };

    currentState.rates = {
        opvRate: num('rate-opv', 0, 0),
        vosmsRate: num('rate-vosms', 0, 0),
        ipnRate: num('rate-ipn', 0, 0),
        taxDeductionAmount: num('rate-tax-deduction', 0, 0),
        applyDeduction: !!document.getElementById('tax-deduction-toggle')?.checked,
        applyCaps: !!document.getElementById('apply-caps-toggle')?.checked,
        holidayMult: num('rate-holiday-mult', 1, 1),
        nightPct: num('rate-night-pct', 0, 0),
        overtimeMult: num('rate-overtime-mult', 1, 1)
    };

    savePersistentState();
    calculate();
}

function resetRatesToDefault() {
    currentState.rates = { ...DEFAULT_RATES };
    loadRatesToUI();
    savePersistentState();
    _calculate();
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
        otherGross: 0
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
    setVal('input-total', saved && saved.total !== undefined ? saved.total : defaults.total);
    setVal('input-holiday', saved ? saved.holiday : 0, true);
    setVal('input-night', saved ? saved.night : 0, true);
    setVal('input-overtime', saved ? saved.overtime : 0, true);
    setVal('input-training', saved ? saved.training : 0, true);
    setVal('input-road', saved ? saved.road : 0, true);
    setVal('input-shift-days', saved ? saved.shiftDays : 0, true);
    setVal('input-shift-rate', currentState.shiftRate, true);
    setVal('input-other-gross', saved ? saved.otherGross : 0, true);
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
        otherGross: numVal('input-other-gross', 0)
    };

    currentState.shiftRate = numVal('input-shift-rate', 0);
    savePersistentState();
    calculate();
}

// --- Универсальный конструктор удержаний (обезличенный) ---

function addCustomDeduction() {
    const nameEl = document.getElementById('deduct-name');
    const typeEl = document.getElementById('deduct-type');
    const valEl = document.getElementById('deduct-value');

    const rawName = nameEl ? nameEl.value.trim() : '';
    const type = typeEl ? typeEl.value : 'fixed';
    const value = parseFloat(valEl?.value);

    if (isNaN(value) || value <= 0) return;

    currentState.customDeductions.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: rawName,
        type,
        value,
        enabled: true
    });

    if (nameEl) nameEl.value = '';
    if (valEl) valEl.value = '';

    savePersistentState();
    _calculate();
}

function toggleCustomDeduction(id) {
    const item = currentState.customDeductions.find(d => d.id === id);
    if (!item) return;
    item.enabled = !item.enabled;
    savePersistentState();
    _calculate();
}

function deleteCustomDeduction(id) {
    currentState.customDeductions = currentState.customDeductions.filter(d => d.id !== id);
    savePersistentState();
    _calculate();
}

function getDeductionDisplayName(d, index) {
    if (d.name && d.name.trim()) return d.name.trim();
    return `${t('deduct_default_name')} №${index + 1}`;
}

function renderCustomDeductions(computedMap = {}) {
    const container = document.getElementById('custom-deductions-list');
    if (!container) return;

    if (currentState.customDeductions.length === 0) {
        container.innerHTML = `<div class="deduction-empty">${t('deduct_empty')}</div>`;
        return;
    }

    container.innerHTML = currentState.customDeductions.map((d, idx) => {
        const displayName = escapeHtml(getDeductionDisplayName(d, idx));
        const badgeText = d.type === 'percent_gross'
            ? `${d.value}% Gross`
            : d.type === 'percent_net'
                ? `${d.value}% Net`
                : formatCurrency(d.value);
        const computedVal = computedMap[d.id] || 0;

        return `
            <div class="deduction-item ${d.enabled ? '' : 'disabled'}">
                <label class="deduction-check">
                    <input type="checkbox" ${d.enabled ? 'checked' : ''} onchange="toggleCustomDeduction(${d.id})">
                    <div class="deduction-info">
                        <span class="deduction-name">${displayName}</span>
                        <span class="deduction-meta">${badgeText}</span>
                    </div>
                </label>
                <div class="deduction-actions">
                    <span class="deduction-amount">−${formatCurrency(d.enabled ? computedVal : 0)}</span>
                    <button type="button" class="btn-delete" onclick="deleteCustomDeduction(${d.id})" aria-label="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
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

function toggleAnnouncementModal(show) {
    const overlay = document.getElementById('announcement-modal-overlay');
    if (!overlay) return;
    overlay.classList.toggle('open', !!show);
}

function dismissAnnouncementModal() {
    toggleAnnouncementModal(false);
    localStorage.setItem('tabys_v2_announcement_seen', 'true');
}

function maybeShowAnnouncement() {
    if (localStorage.getItem('tabys_v2_announcement_seen') === 'true') return;
    setTimeout(() => {
        toggleAnnouncementModal(true);
    }, 350);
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
    const rates = { ...DEFAULT_RATES, ...(options.rates || {}) };
    const salary = Math.max(0, options.salary || 0);
    const norm = Math.max(1, hoursData.norm || NORMS_2026[monthIdx] || 168);
    const R = salary / norm;

    const totalHours = Math.max(0, hoursData.total || 0);
    const holidayHours = Math.max(0, hoursData.holiday || 0);
    const nightHours = Math.max(0, hoursData.night || 0);
    const overtimeHours = Math.max(0, hoursData.overtime || 0);
    const trainingHours = Math.max(0, hoursData.training || 0);

    const holidayMult = Math.max(1, rates.holidayMult);
    const nightExtraRatio = Math.max(0, rates.nightPct) / 100;
    const overtimeMult = Math.max(1, rates.overtimeMult);

    // Основная оплата и праздничные / выходные
    const workHoursClean = Math.max(0, totalHours - holidayHours);
    const basicPay = workHoursClean * R;
    const holidayBase = holidayHours * R;
    const holidayTotal = holidayHours * R * holidayMult;

    // Ночные (+%)
    const nightPay = nightHours * R * nightExtraRatio;

    // Сверхурочные (×)
    const overtimePay = overtimeHours * R * overtimeMult;

    // Обучение / командировка
    const trainingPay = trainingHours * R;

    // Премия (% задается пользователем, по умолчанию 0%)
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

    // Дополнительная надбавка (%)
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

    const autoAvgDaily = salary > 0 ? (salary / CONFIG.AVG_WORK_DAYS_2026) : 0;
    const avgDailyWage = options.avgDailyWage > 0 ? options.avgDailyWage : autoAvgDaily;

    // Отпускные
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

    // Больничный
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

    const totalGross =
        basicPay + holidayTotal + nightPay + overtimePay + trainingPay +
        bonusPay + roadPay + shiftAllowance + jointPay +
        vacationPay + resortAllowance + sickPay + otherGross;

    // НАЛОГИ (с настраиваемыми ставками и опциональными лимитами РК)
    const opvCapIncome = CONFIG.OPV_MAX_MZP * CONFIG.MZP_2026;
    const vosmsCapIncome = CONFIG.VOSMS_MAX_MZP * CONFIG.MZP_2026;

    const opvBase = rates.applyCaps ? Math.min(totalGross, opvCapIncome) : totalGross;
    const opv = Math.round(opvBase * (Math.max(0, rates.opvRate) / 100));

    const vosmsBase = rates.applyCaps ? Math.min(totalGross, vosmsCapIncome) : totalGross;
    const vosms = Math.round(vosmsBase * (Math.max(0, rates.vosmsRate) / 100));

    const appliedDeduction = rates.applyDeduction ? Math.max(0, rates.taxDeductionAmount) : 0;
    const taxableIncome = Math.max(0, totalGross - opv - vosms - appliedDeduction);
    const ipn = Math.round(taxableIncome * (Math.max(0, rates.ipnRate) / 100));

    const totalTaxes = opv + vosms + ipn;
    const netAfterTaxes = Math.max(0, totalGross - totalTaxes);

    // УНИВЕРСАЛЬНЫЕ ПОЛЬЗОВАТЕЛЬСКИЕ УДЕРЖАНИЯ (обезличенные)
    const customList = Array.isArray(options.customDeductions) ? options.customDeductions : [];
    const deductionBreakdown = [];
    const deductionAmountMap = {};
    let totalCustomDeductions = 0;

    customList.forEach((d, idx) => {
        let amount = 0;
        let formula = '';
        if (d.type === 'percent_gross') {
            amount = Math.round(totalGross * (Math.max(0, d.value) / 100));
            formula = `Gross × ${d.value}%`;
        } else if (d.type === 'percent_net') {
            amount = Math.round(netAfterTaxes * (Math.max(0, d.value) / 100));
            formula = `Net × ${d.value}%`;
        } else {
            amount = Math.round(Math.max(0, d.value));
            formula = t('formula_fixed');
        }

        deductionAmountMap[d.id] = amount;

        if (d.enabled && amount > 0) {
            totalCustomDeductions += amount;
            deductionBreakdown.push({
                id: d.id,
                label: getDeductionDisplayName(d, idx),
                amount,
                formula
            });
        }
    });

    const totalDeductions = totalTaxes + totalCustomDeductions;
    const totalNet = Math.max(0, totalGross - totalDeductions);

    return {
        rates,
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
        totalGross,
        opv,
        opvCapped: rates.applyCaps && totalGross > opvCapIncome,
        vosms,
        vosmsCapped: rates.applyCaps && totalGross > vosmsCapIncome,
        appliedDeduction,
        taxableIncome,
        ipn,
        deductionBreakdown,
        deductionAmountMap,
        totalTaxes,
        totalCustomDeductions,
        totalDeductions,
        totalNet
    };
}

function readCurrentOptionsFromUI() {
    const salary = parseFloat(document.getElementById('base-salary')?.value) || 0;
    const bonusPercent = parseFloat(document.getElementById('bonus-percent')?.value) || 0;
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
        rates: currentState.rates,
        customDeductions: currentState.customDeductions,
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
        otherGross: num('input-other-gross', 0)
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
    currentState.joint = options.joint;
    currentState.jointPercent = options.jointPercent;
    currentState.shiftRate = options.shiftRate;
    savePersistentState();

    const hours = readCurrentHoursFromUI();
    const result = computeMonthPayroll(currentState.selectedMonth, hours, options);
    currentState.lastNet = result.totalNet;
    currentState.lastResult = result;

    const activeExpenses = currentState.expenses.filter(checkIsActive);
    const totalExpenses = activeExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const expenseRatio = result.totalNet > 0 ? (totalExpenses / result.totalNet) : 0;
    const isCritical = expenseRatio > 0.85;
    const freeBalance = result.totalNet - totalExpenses;

    renderCustomDeductions(result.deductionAmountMap);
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
            rows.push(renderRow(`${t('row_holiday')} (${r.rates.holidayMult}×)`, r.holidayTotal, `${r.holidayHours}${hUnit} × ${rateStr} × ${r.rates.holidayMult}`));
        }
        if (r.nightPay > 0) {
            rows.push(renderRow(`${t('row_night')} (+${r.rates.nightPct}%)`, r.nightPay, `${r.nightHours}${hUnit} × ${rateStr} × ${r.rates.nightPct}%`));
        }
        if (r.overtimePay > 0) {
            rows.push(renderRow(`${t('row_overtime')} (${r.rates.overtimeMult}×)`, r.overtimePay, `${r.overtimeHours}${hUnit} × ${rateStr} × ${r.rates.overtimeMult}`));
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
            ? `(${Math.round(r.totalGross - r.opv - r.vosms).toLocaleString('ru-RU')} − ${r.appliedDeduction.toLocaleString('ru-RU')}) × ${r.rates.ipnRate}%`
            : `${Math.round(r.totalGross - r.opv - r.vosms).toLocaleString('ru-RU')} × ${r.rates.ipnRate}%`;

        const taxRows = [];
        if (r.rates.opvRate > 0 || r.opv > 0) {
            taxRows.push(renderRow(`${t('tax_opv')} (${r.rates.opvRate}%)`, r.opv, r.opvCapped ? t('formula_cap_opv') : `Gross × ${r.rates.opvRate}%`));
        }
        if (r.rates.vosmsRate > 0 || r.vosms > 0) {
            taxRows.push(renderRow(`${t('tax_vosms')} (${r.rates.vosmsRate}%)`, r.vosms, r.vosmsCapped ? t('formula_cap_vosms') : `Gross × ${r.rates.vosmsRate}%`));
        }
        if (r.rates.ipnRate > 0 || r.ipn > 0) {
            taxRows.push(renderRow(`${t('tax_ipn')} (${r.rates.ipnRate}%)`, r.ipn, ipnFormula));
        }

        r.deductionBreakdown.forEach(item => {
            taxRows.push(renderRow(escapeHtml(item.label), item.amount, item.formula));
        });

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
        const res = computeMonthPayroll(m, hoursData, options);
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
    localStorage.setItem('tabys_expenses', JSON.stringify(currentState.expenses));
}

function loadExpenses() {
    const saved = localStorage.getItem('tabys_expenses') || localStorage.getItem('shiftcalc_expenses');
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
