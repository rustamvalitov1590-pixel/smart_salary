// Tabys 2027 — Universal Kazakhstan Payroll, Annual Planner, Goals & Budget Engine

const CALC_YEAR = 2027;

const CONFIG = {
    YEAR: CALC_YEAR,
    MRP_2027: 4693,                 // МРП РК на 2027 год
    MZP_2027: 110000,               // МЗП РК на 2027 год
    TAX_DEDUCTION_2027: 30 * 4693,  // Базовый вычет 30 МРП = 140 790 ₸
    OPV_MAX_MZP: 50,                // Предел ОПВ: 50 МЗП (5 500 000 ₸)
    VOSMS_MAX_MZP: 20,              // Предел ВОСМС: 20 МЗП (2 200 000 ₸)
    SICK_LEAVE_MAX_MRP: 25,         // Предел больничного (ст. 133 ТК РК): 25 МРП (117 325 ₸)
    AVG_WORK_DAYS_2027: 20.50,      // 246 раб. дней / 12 мес (5-дневка)
    AVG_WORK_HOURS_2027: 164.00,    // 1 968 раб. часов / 12 мес (40-часовая неделя)
    AVG_CAL_DAYS_2027: 29.33        // Среднемесячное кол-во кал. дней без праздников (РК 2027)
};

const DEFAULT_RATES = {
    opvRate: 10,
    vosmsRate: 2,
    ipnRate: 10,
    taxDeductionAmount: CONFIG.TAX_DEDUCTION_2027,
    applyDeduction: true,
    applyCaps: true,
    holidayMult: 1.5,
    nightPct: 50,
    overtimeMult: 1.5
};

// Официальный баланс рабочего времени РК на 2027 год (5-дневка, 40 ч/нед, итого 246 дн. = 1 968 ч)
const NORMS_2027 = [144, 160, 144, 176, 136, 176, 168, 176, 176, 160, 176, 176];

// Национальные и государственные праздники РК 2027 (не включаются в дни отпуска по ст. 90 ТК РК)
const STATE_HOLIDAYS_2027 = new Set([
    '2027-01-01', '2027-01-02',
    '2027-03-08', '2027-03-15', '2027-03-21', '2027-03-22', '2027-03-23',
    '2027-05-01', '2027-05-07', '2027-05-09',
    '2027-07-06',
    '2027-10-25',
    '2027-12-16'
]);

// Все нерабочие будние дни 2027 (праздники + переносы + 7 янв Рождество + перенос 17 мая) для 5-дневки
const NON_WORKING_WEEKDAYS_2027 = new Set([
    '2027-01-01', '2027-01-04', '2027-01-07',
    '2027-03-08', '2027-03-15', '2027-03-22', '2027-03-23', '2027-03-24',
    '2027-05-03', '2027-05-07', '2027-05-10', '2027-05-17',
    '2027-07-06',
    '2027-10-25',
    '2027-12-16'
]);

const TRANSLATIONS = {
    ru: {
        app_title: "Tabys",
        app_subtitle: "Универсальный калькулятор дохода, налогов и финансовых целей",
        preloader_subtitle: "Подготовка расчётов 2027",
        tab_dashboard: "Обзор",
        tab_calc: "Калькулятор",
        tab_yearly: "План на год",
        tab_details: "Детализация",
        tab_expenses: "Бюджет и цели",
        card_work_mode: "Формат работы",
        mode_office: "Офис",
        mode_shift: "Вахта",
        mode_office_hint: "Стандартный режим: 5-дневная рабочая неделя, расчёт отпускных по рабочим дням.",
        mode_shift_hint: "Вахтовый режим: суммированный учёт, часы в пути, суточные и отпускные по Правилам №908.",
        card_main_params: "Основные параметры",
        label_salary: "Оклад (Gross, ₸)",
        label_month: "Месяц 2027",
        label_bonus_percent: "Премия (%)",
        label_other_gross: "Прочие начисления (Gross, ₸)",
        label_rates_settings: "Настройки налогов и коэффициентов (2027)",
        sub_rates_settings: "По умолчанию ставки РК 2027 — можно изменить под любые условия",
        label_opv_rate: "ОПВ (%)",
        label_vosms_rate: "ВОСМС (%)",
        label_ipn_rate: "ИПН (%)",
        label_tax_deduction_amount: "Налоговый вычет (₸)",
        label_apply_deduction: "Применять вычет (30 МРП)",
        label_apply_caps: "Лимиты ОПВ/ВОСМС (50/20 МЗП)",
        rates_multipliers_title: "Коэффициенты оплаты часов",
        label_holiday_mult: "Праздн. (×)",
        label_night_pct: "Ночные (+%)",
        label_overtime_mult: "Сверхур. (×)",
        btn_reset_rates: "Сбросить по умолчанию (РК 2027)",
        label_joint: "Дополнительная надбавка (%)",
        sub_joint: "Процентная доплата к окладу за весь месяц или период",
        label_joint_percent: "Процент надбавки (%)",
        label_joint_period: "Период с",
        label_joint_period_end: "Период по",
        joint_period_hint: "* Необязательно. Если даты не указаны — надбавка считается за весь месяц",
        label_vacation: "Отпускные и курортно-санаторные",
        sub_vacation: "Учитывает формат работы (Офис — раб. дни, Вахта — Правила №908)",
        label_vac_start: "Начало отпуска",
        label_vac_end: "Конец отпуска",
        label_avg_daily_wage: "Средний дневной заработок (₸/день)",
        label_avg_hourly_wage: "Средний часовой заработок (₸/ч)",
        sub_avg_daily_wage: "Если оставить пустым — автооценка от оклада (оклад / 20.50 раб. дней в 2027 г.)",
        sub_avg_hourly_wage: "Если оставить пустым — автооценка (оклад / 164 ч по балансу 2027 г.)",
        resort_section_title: "Курортно-санаторное / оздоровительное пособие",
        label_resort_toggle: "Добавить курортно-санаторные (если предусмотрены)",
        label_resort_mode: "Способ расчёта",
        resort_mode_fixed: "Фикс. сумма (₸)",
        resort_mode_mrp: "В МРП (2027: 4 693 ₸)",
        resort_mode_salary: "% от оклада (напр. 100%)",
        label_resort_value: "Значение",
        vac_preview_office: "Офис (5-дневка): {days} раб. дн. (из {cal} кал. дн. без праздников) × {rate} ₸/дн = {sum}",
        vac_preview_shift: "Вахта (Правила №908): {cal} кал. дн. без праздников × 5.59 ч = {hours} ч × {rate} ₸/ч = {sum}",
        vac_preview_month_note: "Начисляется в месяце начала отпуска ({month}).",
        label_sick: "Больничный",
        sub_sick: "Пособие по временной нетрудоспособности (ТК РК)",
        label_sick_start: "Больничный с",
        label_sick_end: "Больничный по",
        label_sick_custom: "Сумма пособия (₸, необязательно)",
        sick_custom_hint: "Если не указывать — рассчитывается автоматически (лимит 25 МРП в 2027 г. = 117 325 ₸/мес)",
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
        label_deduct_type: "Способ расчёта",
        deduct_type_fixed: "Фикс. сумма (₸)",
        deduct_type_pct_gross: "% от Gross (до налогов)",
        deduct_type_pct_net: "% от Net (после налогов)",
        label_deduct_value: "Значение (₸ или %)",
        btn_add_deduction: "+ Добавить удержание",
        deduct_default_name: "Удержание",
        deduct_empty: "Дополнительных удержаний пока нет",
        summary_net: "Зарплата на руки (Net)",
        summary_gross: "Всего начислено (Gross)",
        summary_tax: "Налоги и удержания",
        card_export_payslip: "Расчётный листок",
        btn_export_png: "Скачать PNG",
        btn_copy_text: "Скопировать сводку",
        btn_copied: "✓ Скопировано!",
        card_gross: "Начисления",
        card_taxes_alimony: "Налоги и удержания",
        dash_projection: "Прогноз дохода (2027)",
        dash_net_12: "Чистыми за 12 месяцев",
        dash_avg_month_label: "Средний доход / мес",
        dash_year_taxes_prefix: "Налоги за год",
        label_expenses_annual: "Расходы (Год)",
        label_free_annual: "Свободно за год",
        dash_chart_title: "Динамика дохода 2027",
        btn_open_yearly: "Загрузить год →",
        metric_hour_net: "Стоимость 1 часа (Net)",
        metric_hour_sub: "Чистыми за час работы",
        metric_day_net: "Стоимость 1 дня (Net)",
        metric_day_sub_office: "За 8-часовой рабочий день",
        metric_day_sub_shift: "За 1 рабочий день на вахте",
        alloc_title: "Куда уходит зарплата (выбранный месяц)",
        alloc_taxes: "Налоги и удерж.",
        alloc_expenses: "Расходы",
        alloc_free: "Остаётся тебе",
        yearly_upload_title: "Загрузка годового плана часов (2027)",
        yearly_upload_desc: "Загрузите свой файл с часами на 12 месяцев (CSV, Excel .xlsx или JSON), чтобы автоматически рассчитать доход на весь 2027 год, либо заполните таблицу вручную ниже.",
        upload_drop_title: "Нажмите или перетащите файл (CSV / Excel / JSON)",
        upload_drop_sub: "Колонки: Месяц, Норма, Отработано, Праздничные, Ночные, Сверхурочные, В пути, Дней",
        btn_download_tpl: "⬇ Скачать шаблон CSV",
        btn_export_csv: "⬆ Экспорт моих часов",
        btn_fill_norms: "↺ По норме 2027",
        upload_ok: "✓ Загружено месяцев: {count}. Годовой расчёт обновлён!",
        upload_err: "Не удалось прочитать файл. Используйте шаблон CSV, Excel или JSON.",
        col_month: "Месяц",
        col_norm: "Норма",
        col_worked: "Часы",
        col_holiday: "Праздн.",
        col_night: "Ночн.",
        col_overtime: "Сверх.",
        col_road: "В пути",
        col_days: "Дней",
        col_net: "На руки (Net)",
        yearly_total_label: "Итого за 2027",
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
        row_resort: "Курортно-санаторное пособие",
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
        formula_cal_days: "кал. дн.",
        formula_rate_unit: "₸/ч",
        formula_manual: "Ручной ввод",
        formula_fixed: "Фиксированная сумма",
        formula_cap_opv: "Лимит 50 МЗП (5 500 000 ₸)",
        formula_cap_vosms: "Лимит 20 МЗП (2 200 000 ₸)",
        formula_sick_cap: "Лимит 25 МРП (2027)",
        card_goals: "Финансовые цели (Копилка)",
        goals_hint: "Задайте цель и сумму — Tabys рассчитает, за сколько месяцев вы накопите её из свободного остатка.",
        label_goal_name: "Название цели",
        placeholder_goal_name: "Напр. Подушка безопасности или Отпуск",
        label_goal_target: "Целевая сумма (₸)",
        label_goal_saved: "Уже накоплено (₸)",
        btn_add_goal: "+ Добавить цель",
        goals_empty: "Добавьте свою первую финансовую цель",
        goal_done: "✓ Цель достигнута!",
        goal_no_free: "Нет свободного остатка для накопления",
        goal_eta: "~{months} мес. ({date})",
        goal_rem_prefix: "Осталось",
        tab_expenses_title: "Добавить расход / кредит",
        label_exp_name: "Название",
        placeholder_exp: "Напр. Аренда или Кредит",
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
        label_total_expenses: "Расходы в месяце",
        label_can_save: "Статус бюджета",
        free_pct_label: "Свободно",
        legend_income: "Доход",
        legend_expenses: "Расходы",
        budget_critical: "ПЕРЕРАСХОД",
        budget_normal: "В НОРМЕ",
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
        footer_mrp: "МРП 2027",
        footer_mzp: "МЗП 2027",
        footer_deduction: "Вычет (30 МРП)",
        footer_whats_new: "✨ Что нового",
        donate_title: "Угостить разработчика чаем ☕",
        donate_sub: "Отсканируйте QR в приложении банка",
        donate_banner_btn: "Поддержать",
        announce_badge: "ОБНОВЛЕНИЕ • TABYS 2027",
        announce_title: "Добро пожаловать в обновлённый Tabys 2027!",
        announce_lead: "Новый минималистичный дизайн, актуальные ставки РК на 2027 год и новые инструменты для планирования дохода и целей.",
        announce_item1_title: "Актуальные показатели 2027 года",
        announce_item1_desc: "МРП 4 693 ₸, МЗП 110 000 ₸, вычет 30 МРП (140 790 ₸) и официальный календарь 2027 года (1 968 ч).",
        announce_item2_title: "Загрузка годового плана и точные отпускные",
        announce_item2_desc: "Загружайте часы на весь год (CSV/Excel), рассчитывайте отпускные отдельно для Офиса и Вахты (Правила №908) и добавляйте курортно-санаторные.",
        announce_item3_title: "Цели (Копилка), стоимость часа и экспорт PNG",
        announce_item3_desc: "Отслеживайте сроки накопления, смотрите куда уходит доход и скачивайте готовый расчётный листок в PNG.",
        announce_item4_title: "Полная универсальность и перенос данных",
        announce_item4_desc: "Обезличенные удержания, редактируемые налоги и автоматическое сохранение ваших расходов.",
        announce_cta: "Понятно, начать работу"
    },
    kk: {
        app_title: "Tabys",
        app_subtitle: "Табыс, салық және қаржылық мақсаттардың әмбебап есептегіші",
        preloader_subtitle: "2027 есептеулерін дайындау",
        tab_dashboard: "Шолу",
        tab_calc: "Есептегіш",
        tab_yearly: "Жылдық жоспар",
        tab_details: "Толығырақ",
        tab_expenses: "Бюджет және мақсат",
        card_work_mode: "Жұмыс форматы",
        mode_office: "Офис",
        mode_shift: "Вахта",
        mode_office_hint: "Стандартты режим: 5 күндік жұмыс аптасы, демалыс ақысы жұмыс күндері бойынша есептеледі.",
        mode_shift_hint: "Вахталық режим: жиынтық есеп, жолдағы сағаттар, тәуліктік және №908 Қағидалар бойынша демалыс ақысы.",
        card_main_params: "Негізгі параметрлер",
        label_salary: "Жалақы (Gross, ₸)",
        label_month: "2027 жылдың айы",
        label_bonus_percent: "Сыйлықақы (%)",
        label_other_gross: "Басқа есептеулер (Gross, ₸)",
        label_rates_settings: "Салықтар мен коэффициенттер баптауы (2027)",
        sub_rates_settings: "Әдепкі бойынша ҚР 2027 мөлшерлемелері — кез келген шартқа өзгертуге болады",
        label_opv_rate: "БЖЗҚ (%)",
        label_vosms_rate: "МӘМС (%)",
        label_ipn_rate: "ЖТС (%)",
        label_tax_deduction_amount: "Салық шегерімі (₸)",
        label_apply_deduction: "Шегерімді қолдану (30 АЕК)",
        label_apply_caps: "БЖЗҚ/МӘМС шектері (50/20 ЕТЖ)",
        rates_multipliers_title: "Сағаттарды төлеу коэффициенттері",
        label_holiday_mult: "Мереке (×)",
        label_night_pct: "Түнгі (+%)",
        label_overtime_mult: "Үстеме (×)",
        btn_reset_rates: "Әдепкі мәнге қайтару (ҚР 2027)",
        label_joint: "Қосымша үстеме (%)",
        sub_joint: "Толық айға немесе белгілі кезеңге пайыздық үстеме",
        label_joint_percent: "Үстеме пайызы (%)",
        label_joint_period: "Кезең басы",
        label_joint_period_end: "Кезең соңы",
        joint_period_hint: "* Міндетті емес. Күндер көрсетілмесе — толық айға есептеледі",
        label_vacation: "Демалыс ақысы және сауықтыру",
        sub_vacation: "Жұмыс форматын ескереді (Офис — жұмыс күні, Вахта — №908 Қағидалар)",
        label_vac_start: "Демалыс басы",
        label_vac_end: "Демалыс соңы",
        label_avg_daily_wage: "Орташа күндік жалақы (₸/күн)",
        label_avg_hourly_wage: "Орташа сағаттық жалақы (₸/сағ)",
        sub_avg_daily_wage: "Бос қалса — окладтан бағаланады (оклад / 2027 ж. 20.50 жұмыс күні)",
        sub_avg_hourly_wage: "Бос қалса — автобағалау (оклад / 2027 ж. 164 сағ)",
        resort_section_title: "Курорттық-санаториялық / сауықтыру жәрдемақысы",
        label_resort_toggle: "Курорттық-санаториялық төлемді қосу (болса)",
        label_resort_mode: "Есептеу тәсілі",
        resort_mode_fixed: "Тұрақты сома (₸)",
        resort_mode_mrp: "АЕК-пен (2027: 4 693 ₸)",
        resort_mode_salary: "Окладтан % (мыс. 100%)",
        label_resort_value: "Мәні",
        vac_preview_office: "Офис (5-күндік): {days} жұм. күн ({cal} мерекесіз кал. күннен) × {rate} ₸/күн = {sum}",
        vac_preview_shift: "Вахта (№908 Қағида): {cal} мерекесіз кал. күн × 5.59 сағ = {hours} сағ × {rate} ₸/сағ = {sum}",
        vac_preview_month_note: "Демалыс басталған айда есептеледі ({month}).",
        label_sick: "Ауру демалысы",
        sub_sick: "Уақытша еңбекке жарамсыздық жәрдемақысы (ҚР ЕК)",
        label_sick_start: "Ауру демалысы басы",
        label_sick_end: "Ауру демалысы соңы",
        label_sick_custom: "Жәрдемақы сомасы (₸, міндетті емес)",
        sick_custom_hint: "Көрсетілмесе — автоматты есептеледі (2027 ж. шек 25 АЕК = 117 325 ₸/ай)",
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
        summary_net: "Қолға тиетін табыс (Net)",
        summary_gross: "Барлығы есептелді (Gross)",
        summary_tax: "Салықтар мен ұстап қалулар",
        card_export_payslip: "Есептік парақша",
        btn_export_png: "PNG жүктеу",
        btn_copy_text: "Мәтінді көшіру",
        btn_copied: "✓ Көшірілді!",
        card_gross: "Есептеулер",
        card_taxes_alimony: "Салықтар мен ұстап қалулар",
        dash_projection: "Табыс болжамы (2027)",
        dash_net_12: "12 айдағы таза табыс",
        dash_avg_month_label: "Айлық орташа табыс",
        dash_year_taxes_prefix: "Жылдық салықтар",
        label_expenses_annual: "Шығындар (Жыл)",
        label_free_annual: "Жылдық бос қалдық",
        dash_chart_title: "2027 табыс динамикасы",
        btn_open_yearly: "Жылды жүктеу →",
        metric_hour_net: "1 сағат құны (Net)",
        metric_hour_sub: "Бір сағат жұмысқа таза",
        metric_day_net: "1 күн құны (Net)",
        metric_day_sub_office: "8 сағаттық жұмыс күні үшін",
        metric_day_sub_shift: "Вахтадағы 1 жұмыс күні үшін",
        alloc_title: "Жалақы қайда кетеді (таңдалған ай)",
        alloc_taxes: "Салықтар мен ұстап қалу",
        alloc_expenses: "Шығындар",
        alloc_free: "Өзіңізде қалады",
        yearly_upload_title: "Жылдық сағат жоспарын жүктеу (2027)",
        yearly_upload_desc: "Бүкіл 2027 жылдың табысын автоматты есептеу үшін 12 айлық сағаттар файлын (CSV, Excel .xlsx немесе JSON) жүктеңіз немесе төмендегі кестені қолмен толтырыңыз.",
        upload_drop_title: "Файлды таңдаңыз немесе сүйреп әкеліңіз (CSV / Excel / JSON)",
        upload_drop_sub: "Бағандар: Ай, Норма, Сағат, Мереке, Түнгі, Үстеме, Жолда, Күн",
        btn_download_tpl: "⬇ CSV үлгісін жүктеу",
        btn_export_csv: "⬆ Сағаттарымды экспорттау",
        btn_fill_norms: "↺ 2027 нормасы бойынша",
        upload_ok: "✓ Жүктелген айлар: {count}. Жылдық есеп жаңартылды!",
        upload_err: "Файлды оқу мүмкін болмады. CSV, Excel немесе JSON үлгісін пайдаланыңыз.",
        col_month: "Ай",
        col_norm: "Норма",
        col_worked: "Сағат",
        col_holiday: "Мереке",
        col_night: "Түнгі",
        col_overtime: "Үстеме",
        col_road: "Жолда",
        col_days: "Күн",
        col_net: "Қолға (Net)",
        yearly_total_label: "2027 жыл қорытындысы",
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
        row_resort: "Курорттық-санаториялық жәрдемақы",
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
        formula_cal_days: "кал. күн",
        formula_rate_unit: "₸/сағ",
        formula_manual: "Қолмен енгізу",
        formula_fixed: "Тұрақты сома",
        formula_cap_opv: "Шек 50 ЕТЖ (5 500 000 ₸)",
        formula_cap_vosms: "Шек 20 ЕТЖ (2 200 000 ₸)",
        formula_sick_cap: "Шек 25 АЕК (2027)",
        card_goals: "Қаржылық мақсаттар (Жинақ)",
        goals_hint: "Мақсат пен соманы енгізіңіз — Tabys бос қалдықтан қанша айда жинайтыныңызды есептейді.",
        label_goal_name: "Мақсат атауы",
        placeholder_goal_name: "Мыс. Қауіпсіздік қоры немесе Демалыс",
        label_goal_target: "Мақсатты сома (₸)",
        label_goal_saved: "Жинақталғаны (₸)",
        btn_add_goal: "+ Мақсат қосу",
        goals_empty: "Алғашқы қаржылық мақсатыңызды қосыңыз",
        goal_done: "✓ Мақсат орындалды!",
        goal_no_free: "Жинау үшін бос қалдық жоқ",
        goal_eta: "~{months} ай ({date})",
        goal_rem_prefix: "Қалды",
        tab_expenses_title: "Шығынды / Кредитті қосу",
        label_exp_name: "Атауы",
        placeholder_exp: "Мыс. Жалдау немесе Кредит",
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
        label_total_expenses: "Айдағы шығындар",
        label_can_save: "Бюджет күйі",
        free_pct_label: "Бос",
        legend_income: "Табыс",
        legend_expenses: "Шығындар",
        budget_critical: "АРТЫҚ ШЫҒЫН",
        budget_normal: "ҚАЛЫПТЫ",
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
        footer_mrp: "АЕК 2027",
        footer_mzp: "ЕТЖ 2027",
        footer_deduction: "Шегерім (30 АЕК)",
        footer_whats_new: "✨ Жаңалықтар",
        donate_title: "Әзірлеушіге шай сыйлау ☕",
        donate_sub: "Банк қосымшасында QR-ды сканерлеңіз",
        donate_banner_btn: "Қолдау көрсету",
        announce_badge: "ЖАҢАРТУ • TABYS 2027",
        announce_title: "Жаңартылған Tabys 2027-ге қош келдіңіз!",
        announce_lead: "Жаңа минималистік дизайн, 2027 жылға арналған өзекті ҚР мөлшерлемелері және табыс пен мақсаттарды жоспарлау құралдары.",
        announce_item1_title: "2027 жылдың өзекті көрсеткіштері",
        announce_item1_desc: "АЕК 4 693 ₸, ЕТЖ 110 000 ₸, 30 АЕК шегерімі (140 790 ₸) және 2027 ж. ресми күнтізбесі (1 968 сағ).",
        announce_item2_title: "Жылдық жоспарды жүктеу және дәл демалыс ақысы",
        announce_item2_desc: "Бүкіл жылдың сағаттарын (CSV/Excel) жүктеңіз, Офис пен Вахта (№908 Қағида) демалыс ақысын және курорттық төлемді есептеңіз.",
        announce_item3_title: "Мақсаттар (Жинақ), сағат құны және PNG экспорт",
        announce_item3_desc: "Жинау мерзімін бақылаңыз, табыстың қайда кететінін көріңіз және есептік парақшаны PNG түрінде жүктеңіз.",
        announce_item4_title: "Толық әмбебаптық және деректерді сақтау",
        announce_item4_desc: "Тәуелсіз ұстап қалулар, реттелетін салықтар және бұрынғы шығындарыңыздың сақталуы.",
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

// Автообновление сохранённых ставок на 2027 год (если стоял дефолт прежнего года 129 750 ₸)
let initialRates = { ...DEFAULT_RATES, ...(safeJsonParse(localStorage.getItem('tabys_rates'), null) || {}) };
if (localStorage.getItem('tabys_tax_year') !== String(CALC_YEAR)) {
    if (initialRates.taxDeductionAmount === 129750) {
        initialRates.taxDeductionAmount = CONFIG.TAX_DEDUCTION_2027;
    }
    localStorage.setItem('tabys_tax_year', String(CALC_YEAR));
    localStorage.setItem('tabys_rates', JSON.stringify(initialRates));
}

let currentState = {
    lang: localStorage.getItem('tabys_lang') || localStorage.getItem('selected_lang') || 'ru',
    workMode: (localStorage.getItem('tabys_workMode') || localStorage.getItem('workMode')) === 'shift' ? 'shift' : 'office',
    salary: parseFloat(localStorage.getItem('tabys_salary') || localStorage.getItem('salary')) || 500000,
    bonusPercent: parseFloat(localStorage.getItem('tabys_bonusPercent') || localStorage.getItem('bonusPercent')) || 0,
    joint: (localStorage.getItem('tabys_joint') || localStorage.getItem('joint')) === 'true',
    jointPercent: parseFloat(localStorage.getItem('tabys_jointPercent') || localStorage.getItem('jointPercent')) || 30,
    shiftRate: parseFloat(localStorage.getItem('tabys_shiftRate') || localStorage.getItem('shiftRate')) || 0,
    rates: initialRates,
    customDeductions: safeJsonParse(localStorage.getItem('tabys_custom_deductions'), []),
    goals: safeJsonParse(localStorage.getItem('tabys_goals'), []),
    monthlyInputs: safeJsonParse(localStorage.getItem('tabys_monthly_inputs_2027'), { office: {}, shift: {} }),
    expenses: safeJsonParse(
        localStorage.getItem('tabys_expenses') || localStorage.getItem('shiftcalc_expenses'),
        []
    ),
    selectedMonth: 0,
    lastNet: 0,
    lastFreeBalance: 0,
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
    localStorage.setItem('tabys_goals', JSON.stringify(currentState.goals));
    localStorage.setItem('tabys_monthly_inputs_2027', JSON.stringify(currentState.monthlyInputs));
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
    renderCustomDeductions(currentState.lastResult ? currentState.lastResult.deductionAmountMap : {});
    renderExpenses();
    renderGoals(currentState.lastFreeBalance);
    renderYearlyTable();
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
    initYearlyDropzone();
    updateLangButtons();
    updateUIStrings();
    renderMonthDropdown();
    updateWorkModeUI();
    loadRatesToUI();
    loadMonthFieldsToUI();
    _calculate();
    renderYearlyTable();
    runOrbitalPreloader();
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

// =====================================================
// ORBITAL SVG SCANNER PRELOADER
// =====================================================
function runOrbitalPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) {
        hidePreloader();
        return;
    }

    const pctEl = document.getElementById('preloader-pct');

    if (typeof gsap === 'undefined') {
        if (pctEl) pctEl.textContent = '100%';
        setTimeout(hidePreloader, 350);
        return;
    }

    const counter = { pct: 0 };
    const tl = gsap.timeline({ onComplete: hidePreloader });

    tl.fromTo(".orbital-scanner",
        { scale: 0.72, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" }
    )
    .fromTo("#orbital-core",
        { scale: 0.6, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" },
        "-=0.3"
    )
    .fromTo(".preloader-wordmark, .preloader-status-row, .preloader-bar",
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power2.out" },
        "-=0.25"
    )
    .to(counter, {
        pct: 100,
        duration: 1.0,
        ease: "power2.inOut",
        onUpdate: () => {
            if (pctEl) pctEl.textContent = `${Math.round(counter.pct)}%`;
        }
    }, "-=0.25")
    .to("#preloader-progress", {
        width: "100%",
        duration: 1.0,
        ease: "power2.inOut"
    }, "<");
}

function hidePreloader() {
    const preloader = document.getElementById('preloader');
    const workspace = document.getElementById('workspace');

    const finish = () => {
        if (preloader) preloader.style.display = 'none';
        document.body.classList.remove('loading');
        maybeShowAnnouncement();
    };

    if (workspace) {
        workspace.style.display = 'block';
        workspace.style.opacity = '1';
        _calculate();
    }

    if (!preloader) {
        finish();
        return;
    }

    if (typeof gsap !== 'undefined') {
        gsap.to(".preloader-stage", {
            scale: 1.08,
            opacity: 0,
            duration: 0.32,
            ease: "power2.in",
            onComplete: () => {
                preloader.classList.add('reveal-curtain');
                setTimeout(finish, 620);
            }
        });
    } else {
        preloader.classList.add('reveal-curtain');
        setTimeout(finish, 600);
    }
}

// =====================================================
// TAX RATES & MULTIPLIERS
// =====================================================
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

// =====================================================
// WORK MODE (Офис / Вахта) & VACATION UI SYNC
// =====================================================
function setWorkMode(mode) {
    if (mode !== 'office' && mode !== 'shift') return;
    currentState.workMode = mode;
    savePersistentState();
    updateWorkModeUI();
    loadMonthFieldsToUI();
    renderYearlyTable();
    _calculate();
}

function updateWorkModeUI() {
    const officeBtn = document.getElementById('mode-office');
    const shiftBtn = document.getElementById('mode-shift');
    const shiftFields = document.getElementById('shift-only-fields');
    const modeHint = document.getElementById('work-mode-hint');
    const avgWageLabel = document.getElementById('avg-wage-label');
    const avgWageHint = document.getElementById('avg-wage-hint');
    const daySubEl = document.getElementById('dash-day-sub');

    const isShift = currentState.workMode === 'shift';

    if (officeBtn) officeBtn.classList.toggle('active', !isShift);
    if (shiftBtn) shiftBtn.classList.toggle('active', isShift);
    if (shiftFields) shiftFields.style.display = isShift ? 'block' : 'none';

    if (modeHint) {
        modeHint.setAttribute('data-i18n', isShift ? 'mode_shift_hint' : 'mode_office_hint');
        modeHint.innerText = t(isShift ? 'mode_shift_hint' : 'mode_office_hint');
    }

    if (avgWageLabel) {
        avgWageLabel.setAttribute('data-i18n', isShift ? 'label_avg_hourly_wage' : 'label_avg_daily_wage');
        avgWageLabel.innerText = t(isShift ? 'label_avg_hourly_wage' : 'label_avg_daily_wage');
    }

    if (avgWageHint) {
        avgWageHint.setAttribute('data-i18n', isShift ? 'sub_avg_hourly_wage' : 'sub_avg_daily_wage');
        avgWageHint.innerText = t(isShift ? 'sub_avg_hourly_wage' : 'sub_avg_daily_wage');
    }

    if (daySubEl) {
        daySubEl.setAttribute('data-i18n', isShift ? 'metric_day_sub_shift' : 'metric_day_sub_office');
        daySubEl.innerText = t(isShift ? 'metric_day_sub_shift' : 'metric_day_sub_office');
    }
}

function toggleResortFields() {
    const cb = document.getElementById('resort-toggle');
    const box = document.getElementById('resort-fields');
    if (box) box.style.display = cb && cb.checked ? 'block' : 'none';
    calculate();
}

// =====================================================
// HOURS & MONTHLY INPUTS (2027)
// =====================================================
function getDefaultMonthHours(mode, monthIdx) {
    const defaultNorm = NORMS_2027[monthIdx] || 168;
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
            total: cur.total !== undefined ? cur.total : NORMS_2027[monthIdx],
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
        el.value = (emptyIfZero && (!val || val === 0)) ? '' : val;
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
        norm: Math.max(1, numVal('input-norm', NORMS_2027[m])),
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

// =====================================================
// UNIVERSAL CUSTOM DEDUCTIONS (ANONYMIZED)
// =====================================================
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
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// =====================================================
// DATE & KAZAKHSTAN 2027 VACATION / SICK HELPERS
// =====================================================
function formatIsoDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseLocalDate(str) {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

// Офис (5-дневка): рабочие дни без выходных и без праздников/переносов 2027
function countOfficeWorkingDays2027(startDate, endDate) {
    if (!startDate || !endDate || isNaN(startDate) || isNaN(endDate) || endDate < startDate) return 0;
    let count = 0;
    const cur = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
    while (cur <= end) {
        const day = cur.getDay();
        const iso = formatIsoDate(cur);
        if (day !== 0 && day !== 6 && !NON_WORKING_WEEKDAYS_2027.has(iso)) {
            count++;
        }
        cur.setDate(cur.getDate() + 1);
    }
    return count;
}

// Ст. 90 ТК РК: календарные дни отпуска за вычетом государственных и национальных праздников
function countVacationCalendarDays2027(startDate, endDate) {
    if (!startDate || !endDate || isNaN(startDate) || isNaN(endDate) || endDate < startDate) return 0;
    let count = 0;
    const cur = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
    while (cur <= end) {
        if (!STATE_HOLIDAYS_2027.has(formatIsoDate(cur))) {
            count++;
        }
        cur.setDate(cur.getDate() + 1);
    }
    return count;
}

// =====================================================
// CORE PAYROLL ENGINE (KZ 2027)
// =====================================================
function computeMonthPayroll(monthIdx, hoursData, options) {
    const rates = { ...DEFAULT_RATES, ...(options.rates || {}) };
    const salary = Math.max(0, options.salary || 0);
    const norm = Math.max(1, hoursData.norm || NORMS_2027[monthIdx] || 168);
    const R = salary / norm;

    const totalHours = Math.max(0, hoursData.total || 0);
    const holidayHours = Math.max(0, hoursData.holiday || 0);
    const nightHours = Math.max(0, hoursData.night || 0);
    const overtimeHours = Math.max(0, hoursData.overtime || 0);
    const trainingHours = Math.max(0, hoursData.training || 0);

    const holidayMult = Math.max(1, rates.holidayMult);
    const nightExtraRatio = Math.max(0, rates.nightPct) / 100;
    const overtimeMult = Math.max(1, rates.overtimeMult);

    const workHoursClean = Math.max(0, totalHours - holidayHours);
    const basicPay = workHoursClean * R;
    const holidayBase = holidayHours * R;
    const holidayTotal = holidayHours * R * holidayMult;
    const nightPay = nightHours * R * nightExtraRatio;
    const overtimePay = overtimeHours * R * overtimeMult;
    const trainingPay = trainingHours * R;

    const bonusPercent = Math.max(0, options.bonusPercent || 0);
    const bonusBase = basicPay + holidayBase + nightPay;
    const bonusPay = bonusPercent > 0 ? bonusBase * (bonusPercent / 100) : 0;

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
        const monthStart = new Date(CALC_YEAR, monthIdx, 1);
        const monthEnd = new Date(CALC_YEAR, monthIdx + 1, 0);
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

    // ОТПУСКНЫЕ (проверено отдельно для Офиса и Вахты по Правилам №908) + КУРОРТНО-САНАТОРНЫЕ
    const autoDailyWage = salary > 0 ? (salary / CONFIG.AVG_WORK_DAYS_2027) : 0;
    const autoHourlyWage = salary > 0 ? (salary / CONFIG.AVG_WORK_HOURS_2027) : 0;
    const userAvgInput = Math.max(0, options.avgDailyWage || 0);

    let vacationPay = 0;
    let vacationFormula = '';
    let vacationMeta = null;
    let resortAllowance = 0;
    let resortFormula = '';

    if (options.vacation && options.vacStart && options.vacEnd && options.vacEnd >= options.vacStart) {
        const calDaysNoHol = countVacationCalendarDays2027(options.vacStart, options.vacEnd);
        const officeWorkDays = countOfficeWorkingDays2027(options.vacStart, options.vacEnd);
        const avgHoursPerCalDay = CONFIG.AVG_WORK_HOURS_2027 / CONFIG.AVG_CAL_DAYS_2027; // 5.5915 ч/дн
        const shiftVacHours = +(calDaysNoHol * avgHoursPerCalDay).toFixed(2);

        const effectiveDaily = userAvgInput > 0 ? userAvgInput : autoDailyWage;
        const effectiveHourly = userAvgInput > 0 ? userAvgInput : autoHourlyWage;

        const computedVacPay = isShift
            ? (effectiveHourly * shiftVacHours)
            : (effectiveDaily * officeWorkDays);

        vacationMeta = {
            isShift,
            calDaysNoHol,
            officeWorkDays,
            shiftVacHours,
            rate: isShift ? effectiveHourly : effectiveDaily,
            pay: computedVacPay,
            startMonth: options.vacStart.getMonth()
        };

        if (options.vacStart.getMonth() === monthIdx) {
            vacationPay = computedVacPay;
            vacationFormula = isShift
                ? `${calDaysNoHol} ${t('formula_cal_days')} × 5.59 ${t('formula_hours_unit')} = ${shiftVacHours} ${t('formula_hours_unit')} × ${Math.round(effectiveHourly).toLocaleString('ru-RU')} ₸`
                : `${officeWorkDays} ${t('formula_work_days')} × ${Math.round(effectiveDaily).toLocaleString('ru-RU')} ₸`;

            if (options.resortEnabled && options.resortValue > 0) {
                if (options.resortMode === 'mrp') {
                    resortAllowance = options.resortValue * CONFIG.MRP_2027;
                    resortFormula = `${options.resortValue} МРП × ${CONFIG.MRP_2027.toLocaleString('ru-RU')} ₸`;
                } else if (options.resortMode === 'salary_pct') {
                    resortAllowance = salary * (options.resortValue / 100);
                    resortFormula = `${Math.round(salary).toLocaleString('ru-RU')} ₸ × ${options.resortValue}%`;
                } else {
                    resortAllowance = options.resortValue;
                    resortFormula = t('formula_fixed');
                }
            }
        }
    }

    // БОЛЬНИЧНЫЙ (лимит 25 МРП в 2027 г. = 117 325 ₸/мес)
    let sickPay = 0;
    let sickFormula = '';
    if (options.sick && options.sickStart && options.sickEnd && options.sickEnd >= options.sickStart) {
        const monthStart = new Date(CALC_YEAR, monthIdx, 1);
        const monthEnd = new Date(CALC_YEAR, monthIdx + 1, 0);
        if (options.sickStart <= monthEnd && options.sickEnd >= monthStart) {
            if (options.sickCustomAmount > 0) {
                sickPay = options.sickCustomAmount;
                sickFormula = t('formula_manual');
            } else {
                const overlapStart = options.sickStart > monthStart ? options.sickStart : monthStart;
                const overlapEnd = options.sickEnd < monthEnd ? options.sickEnd : monthEnd;
                const sickDays = countOfficeWorkingDays2027(overlapStart, overlapEnd);
                const maxLegalSick = CONFIG.SICK_LEAVE_MAX_MRP * CONFIG.MRP_2027;
                const rawSick = autoDailyWage * sickDays;
                sickPay = Math.min(rawSick, maxLegalSick);
                sickFormula = rawSick > maxLegalSick
                    ? `${t('formula_sick_cap')} (25 × ${CONFIG.MRP_2027})`
                    : `${sickDays} ${t('formula_work_days')} × ${Math.round(autoDailyWage).toLocaleString('ru-RU')} ₸`;
            }
        }
    }

    const otherGross = Math.max(0, hoursData.otherGross || 0);

    const totalGross =
        basicPay + holidayTotal + nightPay + overtimePay + trainingPay +
        bonusPay + roadPay + shiftAllowance + jointPay +
        vacationPay + resortAllowance + sickPay + otherGross;

    // НАЛОГИ РК 2027
    const opvCapIncome = CONFIG.OPV_MAX_MZP * CONFIG.MZP_2027;     // 5 500 000 ₸
    const vosmsCapIncome = CONFIG.VOSMS_MAX_MZP * CONFIG.MZP_2027; // 2 200 000 ₸

    const opvBase = rates.applyCaps ? Math.min(totalGross, opvCapIncome) : totalGross;
    const opv = Math.round(opvBase * (Math.max(0, rates.opvRate) / 100));

    const vosmsBase = rates.applyCaps ? Math.min(totalGross, vosmsCapIncome) : totalGross;
    const vosms = Math.round(vosmsBase * (Math.max(0, rates.vosmsRate) / 100));

    const appliedDeduction = rates.applyDeduction ? Math.max(0, rates.taxDeductionAmount) : 0;
    const taxableIncome = Math.max(0, totalGross - opv - vosms - appliedDeduction);
    const ipn = Math.round(taxableIncome * (Math.max(0, rates.ipnRate) / 100));

    const totalTaxes = opv + vosms + ipn;
    const netAfterTaxes = Math.max(0, totalGross - totalTaxes);

    // ПОЛЬЗОВАТЕЛЬСКИЕ УДЕРЖАНИЯ (обезличенные)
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

    // СТОИМОСТЬ 1 ЧАСА И 1 РАБОЧЕГО ДНЯ НА РУКИ (Net)
    const effectiveHours = totalHours + overtimeHours + trainingHours;
    const netPerHour = effectiveHours > 0 ? (totalNet / effectiveHours) : 0;
    let netPerDay = 0;
    if (isShift) {
        netPerDay = shiftDays > 0 ? (totalNet / shiftDays) : (netPerHour * 11);
    } else {
        netPerDay = netPerHour * 8;
    }

    return {
        monthIdx,
        workMode: options.workMode,
        rates,
        R,
        norm,
        totalHours,
        effectiveHours,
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
        vacationFormula,
        vacationMeta,
        resortAllowance,
        resortFormula,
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
        totalNet,
        netPerHour,
        netPerDay
    };
}

function readCurrentOptionsFromUI() {
    return {
        workMode: currentState.workMode,
        salary: parseFloat(document.getElementById('base-salary')?.value) || 0,
        bonusPercent: parseFloat(document.getElementById('bonus-percent')?.value) || 0,
        rates: currentState.rates,
        customDeductions: currentState.customDeductions,
        joint: !!document.getElementById('joint-role')?.checked,
        jointPercent: parseFloat(document.getElementById('joint-percent')?.value) || 0,
        jointStart: parseLocalDate(document.getElementById('joint-start')?.value),
        jointEnd: parseLocalDate(document.getElementById('joint-end')?.value),
        vacation: !!document.getElementById('vacation-toggle')?.checked,
        vacStart: parseLocalDate(document.getElementById('vacation-start')?.value),
        vacEnd: parseLocalDate(document.getElementById('vacation-end')?.value),
        avgDailyWage: parseFloat(document.getElementById('avg-daily-wage')?.value) || 0,
        resortEnabled: !!document.getElementById('resort-toggle')?.checked,
        resortMode: document.getElementById('resort-mode')?.value || 'fixed',
        resortValue: parseFloat(document.getElementById('resort-value')?.value) || 0,
        sick: !!document.getElementById('sick-leave-toggle')?.checked,
        sickStart: parseLocalDate(document.getElementById('sick-start')?.value),
        sickEnd: parseLocalDate(document.getElementById('sick-end')?.value),
        sickCustomAmount: parseFloat(document.getElementById('sick-custom-amount')?.value) || 0,
        shiftRate: parseFloat(document.getElementById('input-shift-rate')?.value) || 0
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
        norm: Math.max(1, num('input-norm', NORMS_2027[m])),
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
    currentState.lastFreeBalance = freeBalance;

    renderVacationLivePreview(result.vacationMeta);
    renderCustomDeductions(result.deductionAmountMap);
    updateDisplay(result, { totalExpenses, expenseRatio, isCritical, freeBalance });
    renderGoals(freeBalance);
    calculateYearlyProjection(options);
}

function renderVacationLivePreview(meta) {
    const box = document.getElementById('vacation-live-preview');
    if (!box) return;
    if (!meta) {
        box.style.display = 'none';
        return;
    }

    const months = TRANSLATIONS[currentState.lang].months;
    const text = meta.isShift
        ? t('vac_preview_shift')
            .replace('{cal}', meta.calDaysNoHol)
            .replace('{hours}', meta.shiftVacHours)
            .replace('{rate}', Math.round(meta.rate).toLocaleString('ru-RU'))
            .replace('{sum}', `<strong>${formatCurrency(meta.pay)}</strong>`)
        : t('vac_preview_office')
            .replace('{days}', meta.officeWorkDays)
            .replace('{cal}', meta.calDaysNoHol)
            .replace('{rate}', Math.round(meta.rate).toLocaleString('ru-RU'))
            .replace('{sum}', `<strong>${formatCurrency(meta.pay)}</strong>`);

    const note = t('vac_preview_month_note').replace('{month}', months[meta.startMonth] || '');
    box.style.display = 'block';
    box.innerHTML = `${text}<br><span style="color:var(--ink-muted)">${note}</span>`;
}

function updateDisplay(r, budget) {
    animateValue('res-net', r.totalNet);
    animateValue('res-gross', r.totalGross);
    animateValue('res-tax', r.totalDeductions);
    animateValue('res-free-balance', budget.freeBalance);
    animateValue('res-total-expenses', budget.totalExpenses);

    // Стоимость 1 часа и 1 дня на руки (Обзор + Детализация)
    const hourStr = formatCurrency(r.netPerHour);
    const dayStr = formatCurrency(r.netPerDay);
    ['dash-hour-net', 'det-hour-net'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = hourStr;
    });
    ['dash-day-net', 'det-day-net'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = dayStr;
    });

    // Визуальная разбивка "Куда уходит зарплата" (от Gross)
    updateSalaryAllocationBar(r.totalGross, r.totalDeductions, budget.totalExpenses, budget.freeBalance);

    const reducibleLabel = document.getElementById('res-reducible-total');
    if (reducibleLabel) {
        reducibleLabel.textContent = budget.isCritical ? t('budget_critical') : t('budget_normal');
        reducibleLabel.style.color = budget.isCritical ? "#fca5a5" : "#34d399";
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
            rows.push(renderRow(t('row_vacation_pay'), r.vacationPay, r.vacationFormula));
        }
        if (r.resortAllowance > 0) {
            rows.push(renderRow(t('row_resort'), r.resortAllowance, r.resortFormula));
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

function updateSalaryAllocationBar(gross, deductions, expenses, freeBalance) {
    const base = Math.max(gross, 1);
    const clampedFree = Math.max(0, freeBalance);
    const clampedExp = Math.min(expenses, Math.max(0, gross - deductions));

    const taxPct = gross > 0 ? Math.round((deductions / base) * 100) : 0;
    const expPct = gross > 0 ? Math.round((clampedExp / base) * 100) : 0;
    const freePct = gross > 0 ? Math.max(0, 100 - taxPct - expPct) : 0;

    const setW = (id, pct) => {
        const el = document.getElementById(id);
        if (el) el.style.width = `${pct}%`;
    };
    const setT = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    setW('alloc-bar-tax', taxPct);
    setW('alloc-bar-exp', expPct);
    setW('alloc-bar-free', freePct);

    setT('alloc-pct-tax', `${taxPct}%`);
    setT('alloc-pct-exp', `${expPct}%`);
    setT('alloc-pct-free', `${freePct}%`);

    setT('alloc-sum-tax', formatCurrency(deductions));
    setT('alloc-sum-exp', formatCurrency(expenses));
    setT('alloc-sum-free', formatCurrency(clampedFree));
}

function renderRow(label, value, formula = '', isTotal = false) {
    return `
        <div class="breakdown-row ${isTotal ? 'breakdown-total' : ''}">
            <div class="breakdown-info">
                <div class="breakdown-label">${label}</div>
                ${formula ? `<div class="breakdown-formula">${formula}</div>` : ''}
            </div>
            <div class="breakdown-value">${formatCurrency(value)}</div>
        </div>
    `;
}

// =====================================================
// YEARLY PROJECTION & 12-MONTH PLANNER / UPLOAD
// =====================================================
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
        const months = TRANSLATIONS[currentState.lang].months;
        chartContainer.innerHTML = monthlyData.map((val, i) => `
            <div class="chart-bar ${i === currentState.selectedMonth ? 'active-month' : ''}"
                 style="height: ${Math.max(5, (val / maxNet) * 100)}%"
                 title="${months[i]}: ${formatCurrency(val)}"
                 onclick="jumpToMonth(${i})"
                 data-value="${Math.round(val / 1000)}k"></div>
        `).join('');
    }
}

function jumpToMonth(monthIdx) {
    currentState.selectedMonth = monthIdx;
    const monthEl = document.getElementById('month');
    if (monthEl) monthEl.value = monthIdx;
    loadMonthFieldsToUI();
    renderExpenses();
    _calculate();
    renderYearlyTable();
}

function renderYearlyTable() {
    const thead = document.getElementById('yearly-table-head');
    const tbody = document.getElementById('yearly-table-body');
    const tfoot = document.getElementById('yearly-table-foot');
    if (!thead || !tbody || !tfoot) return;

    const isShift = currentState.workMode === 'shift';
    const months = TRANSLATIONS[currentState.lang].months;
    const options = readCurrentOptionsFromUI();

    thead.innerHTML = `
        <tr>
            <th>${t('col_month')}</th>
            <th>${t('col_norm')}</th>
            <th>${t('col_worked')}</th>
            <th>${t('col_holiday')}</th>
            <th>${t('col_night')}</th>
            ${isShift ? `<th>${t('col_road')}</th><th>${t('col_days')}</th>` : `<th>${t('col_overtime')}</th>`}
            <th style="text-align:right">${t('col_net')}</th>
        </tr>
    `;

    let totalHoursSum = 0;
    let totalNetSum = 0;
    let rowsHtml = '';

    for (let m = 0; m < 12; m++) {
        const h = getMonthHours(currentState.workMode, m, false);
        const res = computeMonthPayroll(m, h, options);
        totalHoursSum += h.total;
        totalNetSum += res.totalNet;

        rowsHtml += `
            <tr class="${m === currentState.selectedMonth ? 'current-row' : ''}">
                <td class="yearly-month-cell">${months[m]}</td>
                <td><input type="number" min="1" step="0.5" value="${h.norm}" onchange="updateYearlyCell(${m}, 'norm', this.value)"></td>
                <td><input type="number" min="0" step="0.5" value="${h.total}" onchange="updateYearlyCell(${m}, 'total', this.value)"></td>
                <td><input type="number" min="0" step="0.5" value="${h.holiday || 0}" onchange="updateYearlyCell(${m}, 'holiday', this.value)"></td>
                <td><input type="number" min="0" step="0.5" value="${h.night || 0}" onchange="updateYearlyCell(${m}, 'night', this.value)"></td>
                ${isShift
                    ? `<td><input type="number" min="0" step="0.5" value="${h.road || 0}" onchange="updateYearlyCell(${m}, 'road', this.value)"></td>
                       <td><input type="number" min="0" step="1" value="${h.shiftDays || 0}" onchange="updateYearlyCell(${m}, 'shiftDays', this.value)"></td>`
                    : `<td><input type="number" min="0" step="0.5" value="${h.overtime || 0}" onchange="updateYearlyCell(${m}, 'overtime', this.value)"></td>`
                }
                <td class="yearly-net-cell">${formatCurrency(res.totalNet)}</td>
            </tr>
        `;
    }

    tbody.innerHTML = rowsHtml;

    const colSpanMid = isShift ? 4 : 3;
    tfoot.innerHTML = `
        <tr>
            <td colspan="2" class="yearly-month-cell">${t('yearly_total_label')}</td>
            <td><strong>${Math.round(totalHoursSum * 10) / 10} ${t('formula_hours_unit')}</strong></td>
            <td colspan="${colSpanMid}"></td>
            <td class="yearly-net-cell">${formatCurrency(totalNetSum)}</td>
        </tr>
    `;
}

function updateYearlyCell(monthIdx, field, rawVal) {
    const mode = currentState.workMode;
    const val = Math.max(field === 'norm' ? 1 : 0, parseFloat(rawVal) || 0);
    if (!currentState.monthlyInputs[mode]) currentState.monthlyInputs[mode] = {};
    const existing = getMonthHours(mode, monthIdx, false);
    existing[field] = val;
    currentState.monthlyInputs[mode][monthIdx] = existing;
    savePersistentState();

    if (monthIdx === currentState.selectedMonth) {
        loadMonthFieldsToUI();
    }
    _calculate();
    renderYearlyTable();
}

function fillYearlyWithNorms2027() {
    const mode = currentState.workMode;
    currentState.monthlyInputs[mode] = {};
    for (let m = 0; m < 12; m++) {
        currentState.monthlyInputs[mode][m] = getDefaultMonthHours(mode, m);
    }
    savePersistentState();
    loadMonthFieldsToUI();
    _calculate();
    renderYearlyTable();
}

function initYearlyDropzone() {
    const dz = document.getElementById('yearly-dropzone');
    if (!dz) return;

    ['dragenter', 'dragover'].forEach(ev => {
        dz.addEventListener(ev, e => {
            e.preventDefault();
            dz.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(ev => {
        dz.addEventListener(ev, e => {
            e.preventDefault();
            dz.classList.remove('dragover');
        });
    });

    dz.addEventListener('drop', e => {
        const file = e.dataTransfer?.files?.[0];
        if (file) processYearlyFile(file);
    });
}

function handleYearlyFileUpload(event) {
    const file = event.target?.files?.[0];
    if (file) processYearlyFile(file);
    if (event.target) event.target.value = '';
}

function setUploadStatus(msg, isError = false) {
    const el = document.getElementById('yearly-upload-status');
    if (!el) return;
    el.textContent = msg;
    el.className = `upload-status ${isError ? 'err' : 'ok'}`;
}

function resolveMonthIndex(token, rowIdx) {
    if (token === undefined || token === null || token === '') return rowIdx;
    const str = String(token).trim().toLowerCase();
    const num = parseInt(str, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) return num - 1;

    const allMonthNames = [
        ['янв', 'қаң', 'jan'],
        ['фев', 'ақп', 'feb'],
        ['мар', 'нау', 'mar'],
        ['апр', 'сәу', 'apr'],
        ['май', 'мая', 'мам', 'may'],
        ['июн', 'мау', 'jun'],
        ['июл', 'шіл', 'jul'],
        ['авг', 'там', 'aug'],
        ['сен', 'қыр', 'sep'],
        ['окт', 'қаз', 'oct'],
        ['ноя', 'қар', 'nov'],
        ['дек', 'жел', 'dec']
    ];

    for (let i = 0; i < 12; i++) {
        if (allMonthNames[i].some(prefix => str.startsWith(prefix))) return i;
    }
    return rowIdx;
}

function parseRowsToMonthlyInputs(rows) {
    const mode = currentState.workMode;
    let importedCount = 0;

    if (!Array.isArray(rows) || rows.length === 0) return 0;

    // Detect if first row is a header
    let startIdx = 0;
    const firstCell = String(rows[0][0] ?? '').toLowerCase();
    if (isNaN(parseInt(firstCell, 10)) && (firstCell.includes('мес') || firstCell.includes('ай') || firstCell.includes('month'))) {
        startIdx = 1;
    }

    const numAt = (row, idx, def = 0) => {
        if (idx >= row.length || row[idx] === '' || row[idx] === undefined || row[idx] === null) return def;
        const cleaned = String(row[idx]).replace(/\s+/g, '').replace(',', '.');
        const n = parseFloat(cleaned);
        return isNaN(n) ? def : Math.max(0, n);
    };

    if (!currentState.monthlyInputs[mode]) currentState.monthlyInputs[mode] = {};

    for (let r = startIdx; r < rows.length; r++) {
        const row = rows[r];
        if (!row || row.every(c => String(c ?? '').trim() === '')) continue;
        const mIdx = resolveMonthIndex(row[0], importedCount);
        if (mIdx < 0 || mIdx > 11) continue;

        const base = getDefaultMonthHours(mode, mIdx);
        base.norm = Math.max(1, numAt(row, 1, NORMS_2027[mIdx]));
        base.total = numAt(row, 2, base.norm);
        base.holiday = numAt(row, 3, 0);
        base.night = numAt(row, 4, 0);
        base.overtime = numAt(row, 5, 0);
        base.training = numAt(row, 6, 0);
        base.road = numAt(row, 7, 0);
        base.shiftDays = numAt(row, 8, 0);

        currentState.monthlyInputs[mode][mIdx] = base;
        importedCount++;
    }

    return importedCount;
}

function parseDelimitedText(text) {
    const clean = text.replace(/^\uFEFF/, '').trim();
    if (!clean) return [];
    const lines = clean.split(/\r?\n/).filter(l => l.trim().length > 0);
    const first = lines[0];
    const sep = first.includes(';') ? ';' : first.includes('\t') ? '\t' : ',';
    return lines.map(line => line.split(sep).map(cell => cell.trim().replace(/^"|"$/g, '')));
}

function processYearlyFile(file) {
    const name = (file.name || '').toLowerCase();

    if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
        if (typeof XLSX === 'undefined') {
            setUploadStatus(t('upload_err'), true);
            return;
        }
        const reader = new FileReader();
        reader.onload = e => {
            try {
                const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
                const firstSheet = wb.Sheets[wb.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                finishYearlyImport(parseRowsToMonthlyInputs(rows));
            } catch (err) {
                setUploadStatus(t('upload_err'), true);
            }
        };
        reader.readAsArrayBuffer(file);
        return;
    }

    const reader = new FileReader();
    reader.onload = e => {
        try {
            const text = String(e.target.result || '');
            let count = 0;
            if (name.endsWith('.json')) {
                const parsed = JSON.parse(text);
                const arr = Array.isArray(parsed) ? parsed : Object.values(parsed);
                const rows = arr.map((item, i) => [
                    item.month ?? (i + 1),
                    item.norm ?? NORMS_2027[i],
                    item.total ?? item.worked ?? item.hours ?? NORMS_2027[i],
                    item.holiday ?? 0,
                    item.night ?? 0,
                    item.overtime ?? 0,
                    item.training ?? 0,
                    item.road ?? 0,
                    item.shiftDays ?? item.days ?? 0
                ]);
                count = parseRowsToMonthlyInputs(rows);
            } else {
                count = parseRowsToMonthlyInputs(parseDelimitedText(text));
            }
            finishYearlyImport(count);
        } catch (err) {
            setUploadStatus(t('upload_err'), true);
        }
    };
    reader.readAsText(file, 'utf-8');
}

function finishYearlyImport(count) {
    if (count <= 0) {
        setUploadStatus(t('upload_err'), true);
        return;
    }
    savePersistentState();
    loadMonthFieldsToUI();
    _calculate();
    renderYearlyTable();
    setUploadStatus(t('upload_ok').replace('{count}', count), false);
}

function buildYearlyCSV(useCurrentData) {
    const months = TRANSLATIONS[currentState.lang].months;
    const header = [
        t('col_month'), t('col_norm'), t('col_worked'), t('col_holiday'),
        t('col_night'), t('col_overtime'), t('label_training'), t('col_road'), t('col_days')
    ].join(';');

    const lines = [header];
    for (let m = 0; m < 12; m++) {
        const h = useCurrentData
            ? getMonthHours(currentState.workMode, m, false)
            : getDefaultMonthHours(currentState.workMode, m);
        lines.push([
            months[m], h.norm, h.total, h.holiday || 0, h.night || 0,
            h.overtime || 0, h.training || 0, h.road || 0, h.shiftDays || 0
        ].join(';'));
    }
    return '\uFEFF' + lines.join('\r\n');
}

function triggerFileDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadYearlyTemplateCSV() {
    const csv = buildYearlyCSV(false);
    triggerFileDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `Tabys_${CALC_YEAR}_template.csv`);
}

function exportYearlyCSV() {
    const csv = buildYearlyCSV(true);
    triggerFileDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `Tabys_${CALC_YEAR}_${currentState.workMode}.csv`);
}

// =====================================================
// EXPORT PAYSLIP (PNG CANVAS + CLIPBOARD SUMMARY)
// =====================================================
function collectPayslipLines(r) {
    const hUnit = t('formula_hours_unit');
    const rateStr = `${Math.round(r.R).toLocaleString('ru-RU')} ${t('formula_rate_unit')}`;
    const earnings = [
        { label: t('row_basic'), formula: `${r.workHoursClean}${hUnit} × ${rateStr}`, value: r.basicPay }
    ];
    if (r.holidayTotal > 0) earnings.push({ label: `${t('row_holiday')} (${r.rates.holidayMult}×)`, formula: `${r.holidayHours}${hUnit} × ${r.rates.holidayMult}`, value: r.holidayTotal });
    if (r.nightPay > 0) earnings.push({ label: `${t('row_night')} (+${r.rates.nightPct}%)`, formula: `${r.nightHours}${hUnit}`, value: r.nightPay });
    if (r.overtimePay > 0) earnings.push({ label: `${t('row_overtime')} (${r.rates.overtimeMult}×)`, formula: `${r.overtimeHours}${hUnit}`, value: r.overtimePay });
    if (r.trainingPay > 0) earnings.push({ label: t('row_training'), formula: `${r.trainingHours}${hUnit}`, value: r.trainingPay });
    if (r.bonusPay > 0) earnings.push({ label: `${t('row_bonus')} (${r.bonusPercent}%)`, formula: `${r.bonusPercent}%`, value: r.bonusPay });
    if (r.roadPay > 0) earnings.push({ label: t('row_road'), formula: `${r.roadHours}${hUnit}`, value: r.roadPay });
    if (r.shiftAllowance > 0) earnings.push({ label: t('row_shift'), formula: `${r.shiftDays} ${t('formula_days_unit')} × ${r.shiftRate}`, value: r.shiftAllowance });
    if (r.jointPay > 0) earnings.push({ label: t('row_joint'), formula: r.jointFormula, value: r.jointPay });
    if (r.vacationPay > 0) earnings.push({ label: t('row_vacation_pay'), formula: r.vacationFormula, value: r.vacationPay });
    if (r.resortAllowance > 0) earnings.push({ label: t('row_resort'), formula: r.resortFormula, value: r.resortAllowance });
    if (r.sickPay > 0) earnings.push({ label: t('row_sick'), formula: r.sickFormula, value: r.sickPay });
    if (r.otherGross > 0) earnings.push({ label: t('row_other_gross'), formula: t('formula_manual'), value: r.otherGross });

    const deductions = [];
    if (r.rates.opvRate > 0 || r.opv > 0) deductions.push({ label: `${t('tax_opv')} (${r.rates.opvRate}%)`, value: r.opv });
    if (r.rates.vosmsRate > 0 || r.vosms > 0) deductions.push({ label: `${t('tax_vosms')} (${r.rates.vosmsRate}%)`, value: r.vosms });
    if (r.rates.ipnRate > 0 || r.ipn > 0) deductions.push({ label: `${t('tax_ipn')} (${r.rates.ipnRate}%)`, value: r.ipn });
    r.deductionBreakdown.forEach(item => {
        deductions.push({ label: item.label, value: item.amount });
    });

    return { earnings, deductions };
}

function exportPayslipPNG() {
    const r = currentState.lastResult;
    if (!r) return;

    const months = TRANSLATIONS[currentState.lang].months;
    const monthName = months[r.monthIdx] || '';
    const modeLabel = r.workMode === 'shift' ? t('mode_shift') : t('mode_office');
    const { earnings, deductions } = collectPayslipLines(r);

    const W = 840;
    const rowH = 38;
    const H = 370 + (earnings.length + deductions.length) * rowH + 150;
    const scale = 2;

    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Background
    ctx.fillStyle = '#f5f7fa';
    ctx.fillRect(0, 0, W, H);

    // Main White Card
    const pad = 32;
    drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Header Dark Band
    drawRoundedRect(ctx, pad + 20, pad + 20, W - (pad + 20) * 2, 196, 18);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    // Brand + Period
    ctx.fillStyle = '#34d399';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText(`TABYS ${CALC_YEAR}  •  ${monthName.toUpperCase()}  •  ${modeLabel.toUpperCase()}`, pad + 44, pad + 56);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillText(t('summary_net'), pad + 44, pad + 88);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(formatCurrency(r.totalNet), pad + 44, pad + 136);

    // Sub metrics inside dark header
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`${t('summary_gross')}: `, pad + 44, pad + 184);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText(formatCurrency(r.totalGross), pad + 198, pad + 184);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`${t('summary_tax')}: `, pad + 390, pad + 184);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText(`−${formatCurrency(r.totalDeductions)}`, pad + 540, pad + 184);

    // Rate Pills row
    let y = pad + 244;
    ctx.fillStyle = '#64748b';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`${t('metric_hour_net')}: ${formatCurrency(r.netPerHour)}   •   ${t('metric_day_net')}: ${formatCurrency(r.netPerDay)}   •   ${r.totalHours} ${t('formula_hours_unit')}`, pad + 24, y);

    // Earnings section
    y += 38;
    ctx.fillStyle = '#4f46e5';
    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillText(t('card_gross').toUpperCase(), pad + 24, y);
    y += 14;

    earnings.forEach(item => {
        y += rowH;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
        ctx.beginPath();
        ctx.moveTo(pad + 24, y - rowH + 10);
        ctx.lineTo(W - pad - 24, y - rowH + 10);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = '600 14px Inter, sans-serif';
        ctx.fillText(item.label, pad + 24, y - 6);

        ctx.textAlign = 'right';
        ctx.font = '700 14px Inter, sans-serif';
        ctx.fillText(formatCurrency(item.value), W - pad - 24, y - 6);
        ctx.textAlign = 'left';
    });

    // Deductions section
    y += 34;
    ctx.fillStyle = '#dc2626';
    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillText(t('card_taxes_alimony').toUpperCase(), pad + 24, y);
    y += 14;

    deductions.forEach(item => {
        y += rowH;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
        ctx.beginPath();
        ctx.moveTo(pad + 24, y - rowH + 10);
        ctx.lineTo(W - pad - 24, y - rowH + 10);
        ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.font = '500 14px Inter, sans-serif';
        ctx.fillText(item.label, pad + 24, y - 6);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#dc2626';
        ctx.font = '700 14px Inter, sans-serif';
        ctx.fillText(`−${formatCurrency(item.value)}`, W - pad - 24, y - 6);
        ctx.textAlign = 'left';
    });

    // Footer watermark
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText(`Tabys ${CALC_YEAR}  •  МРП ${CONFIG.MRP_2027} ₸  •  МЗП ${CONFIG.MZP_2027} ₸`, pad + 24, H - pad - 18);

    canvas.toBlob(blob => {
        if (blob) triggerFileDownload(blob, `Tabys_${CALC_YEAR}_${monthName}.png`);
    }, 'image/png');
}

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function copyPayslipText() {
    const r = currentState.lastResult;
    if (!r) return;

    const months = TRANSLATIONS[currentState.lang].months;
    const modeLabel = r.workMode === 'shift' ? t('mode_shift') : t('mode_office');
    const { earnings, deductions } = collectPayslipLines(r);

    const lines = [
        `Tabys ${CALC_YEAR} — ${months[r.monthIdx]} (${modeLabel})`,
        `────────────────────`,
        `✅ ${t('summary_net')}: ${formatCurrency(r.totalNet)}`,
        `💼 ${t('summary_gross')}: ${formatCurrency(r.totalGross)}`,
        `🧾 ${t('summary_tax')}: −${formatCurrency(r.totalDeductions)}`,
        `⏱ ${t('metric_hour_net')}: ${formatCurrency(r.netPerHour)} | ${t('metric_day_net')}: ${formatCurrency(r.netPerDay)}`,
        ``,
        `${t('card_gross')}:`,
        ...earnings.map(i => `• ${i.label}: ${formatCurrency(i.value)}`),
        ``,
        `${t('card_taxes_alimony')}:`,
        ...deductions.map(i => `• ${i.label}: −${formatCurrency(i.value)}`)
    ];

    const text = lines.join('\n');
    const btn = document.getElementById('btn-copy-summary');

    const showCopied = () => {
        if (!btn) return;
        const orig = t('btn_copy_text');
        btn.textContent = t('btn_copied');
        setTimeout(() => { btn.textContent = orig; }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(() => fallbackCopyText(text, showCopied));
    } else {
        fallbackCopyText(text, showCopied);
    }
}

function fallbackCopyText(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (cb) cb();
}

// =====================================================
// FINANCIAL GOALS (КОПИЛКА)
// =====================================================
function addGoal() {
    const nameEl = document.getElementById('goal-name');
    const targetEl = document.getElementById('goal-target');
    const savedEl = document.getElementById('goal-saved');

    const name = nameEl ? nameEl.value.trim() : '';
    const target = parseFloat(targetEl?.value);
    const saved = Math.max(0, parseFloat(savedEl?.value) || 0);

    if (!name || isNaN(target) || target <= 0) return;

    currentState.goals.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        name,
        target,
        saved
    });

    if (nameEl) nameEl.value = '';
    if (targetEl) targetEl.value = '';
    if (savedEl) savedEl.value = '';

    savePersistentState();
    renderGoals(currentState.lastFreeBalance);
}

function deleteGoal(id) {
    currentState.goals = currentState.goals.filter(g => g.id !== id);
    savePersistentState();
    renderGoals(currentState.lastFreeBalance);
}

function renderGoals(freeBalance) {
    const list = document.getElementById('goals-list');
    if (!list) return;

    if (currentState.goals.length === 0) {
        list.innerHTML = `<div class="deduction-empty">${t('goals_empty')}</div>`;
        return;
    }

    const months = TRANSLATIONS[currentState.lang].months;

    list.innerHTML = currentState.goals.map(g => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        const remaining = Math.max(0, g.target - g.saved);

        let etaClass = '';
        let etaText = '';

        if (remaining <= 0) {
            etaClass = 'done';
            etaText = t('goal_done');
        } else if (freeBalance > 0) {
            const monthsNeeded = Math.ceil(remaining / freeBalance);
            const targetTotalMonths = currentState.selectedMonth + monthsNeeded;
            const targetYear = CALC_YEAR + Math.floor(targetTotalMonths / 12);
            const targetMonthName = months[targetTotalMonths % 12];
            etaText = t('goal_eta')
                .replace('{months}', monthsNeeded)
                .replace('{date}', `${targetMonthName} ${targetYear}`);
        } else {
            etaClass = 'warn';
            etaText = t('goal_no_free');
        }

        return `
            <div class="goal-item">
                <div class="goal-top">
                    <div>
                        <div class="goal-title">${escapeHtml(g.name)}</div>
                        <div class="goal-amounts">
                            ${formatCurrency(g.saved)} / ${formatCurrency(g.target)}
                            ${remaining > 0 ? ` • ${t('goal_rem_prefix')}: ${formatCurrency(remaining)}` : ''}
                        </div>
                    </div>
                    <button type="button" class="btn-delete" onclick="deleteGoal(${g.id})" aria-label="Delete">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                    </button>
                </div>
                <div class="goal-progress-track">
                    <div class="goal-progress-fill" style="width: ${pct}%"></div>
                </div>
                <div class="goal-footer">
                    <span class="goal-eta ${etaClass}">${etaText}</span>
                    <span class="goal-pct">${pct}%</span>
                </div>
            </div>
        `;
    }).join('');
}

// =====================================================
// TABS, MODALS, DONUT CHART & EXPENSES
// =====================================================
function switchTab(tabId, btn) {
    document.querySelectorAll('.tab').forEach(tabEl => tabEl.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const tabs = ['dashboard', 'calc', 'yearly', 'details', 'expenses'];
    tabs.forEach(tabName => {
        const el = document.getElementById(`tab-${tabName}`);
        if (el) el.style.display = (tabName === tabId) ? 'block' : 'none';
    });

    if (tabId === 'dashboard') calculateYearlyProjection();
    if (tabId === 'yearly') renderYearlyTable();
    if (tabId === 'expenses') {
        renderExpenses();
        renderGoals(currentState.lastFreeBalance);
        updateDonutChart(currentState.lastNet, currentState.expenses.filter(checkIsActive).reduce((s, e) => s + e.amount, 0));
    }
}

function openTabByName(tabId) {
    const tabs = ['dashboard', 'calc', 'yearly', 'details', 'expenses'];
    const idx = tabs.indexOf(tabId);
    const btn = document.querySelectorAll('.tab')[idx];
    switchTab(tabId, btn);
}

function toggleSection(checkboxId, boxId) {
    const cb = document.getElementById(checkboxId);
    const details = document.getElementById(boxId);
    if (!cb || !details) return;

    if (cb.checked) {
        details.style.display = 'block';
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(details, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.3, ease: "power2.out" });
        }
    } else {
        if (typeof gsap !== 'undefined') {
            gsap.to(details, {
                height: 0,
                opacity: 0,
                duration: 0.22,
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
    if (overlay) overlay.classList.toggle('open', !!show);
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
    if (overlay) overlay.classList.toggle('open', !!show);
}

function dismissAnnouncementModal() {
    toggleAnnouncementModal(false);
    localStorage.setItem('tabys_v3_2027_announcement_seen', 'true');
}

function maybeShowAnnouncement() {
    if (localStorage.getItem('tabys_v3_2027_announcement_seen') === 'true') return;
    setTimeout(() => {
        toggleAnnouncementModal(true);
    }, 300);
}

const CATEGORY_COLORS = {
    income: '#10b981',
    credits: '#ef4444',
    utilities: '#3b82f6',
    education: '#6366f1',
    shopping: '#f59e0b',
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
        circle.setAttribute("stroke-width", "14");
        circle.style.strokeDasharray = `${circumference * freeRatio} ${circumference}`;
        circle.style.strokeDashoffset = -currentOffset;
        circle.style.transition = "stroke-dashoffset 0.7s ease, stroke-dasharray 0.7s ease";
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
        circle.setAttribute("stroke-width", "14");
        circle.style.strokeDasharray = `${circumference * ratio} ${circumference}`;
        circle.style.strokeDashoffset = -currentOffset;
        circle.style.transition = "stroke-dashoffset 0.7s ease, stroke-dasharray 0.7s ease";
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
    if (pctText) pctText.textContent = `${freePct}%`;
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
        duration: 0.55,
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

    currentState.expenses.push({
        id: Date.now(),
        name,
        amount,
        category,
        type,
        priority,
        startMonth: currentState.selectedMonth,
        term: (type === 'credit') ? Math.max(1, term) : 1,
        isReducible: priority === 'optional'
    });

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
    if (field) field.style.display = type === 'credit' ? 'block' : 'none';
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
        list.innerHTML = `<div class="deduction-empty">${t('exp_empty')}</div>`;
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
                <div class="expense-item">
                    <div class="expense-info">
                        <div style="display:flex; align-items:center; gap:8px">
                            <span class="expense-name">${escapeHtml(exp.name)}</span>
                            <span class="priority-badge ${exp.priority === 'mandatory' ? 'priority-mandatory' : 'priority-optional'}">
                                ${exp.priority === 'mandatory' ? t('exp_pri_mandatory') : t('exp_pri_optional')}
                            </span>
                        </div>
                        <div class="expense-meta">
                            <span>${key === 'credit' ? t('exp_type_credit_label') : key === 'regular' ? t('exp_type_reg_label') : t('exp_type_once_label')}</span>
                            ${exp.type === 'credit' ? `<span>${t('exp_remains')}: ${remainingMonths} ${t('exp_month_unit')} / ${formatCurrency(exp.amount * remainingMonths)}</span>` : ''}
                            ${exp.type === 'regular' ? `<span>${t('exp_active_always')}</span>` : ''}
                        </div>
                    </div>
                    <div class="expense-actions">
                        <span class="expense-amount">${formatCurrency(exp.amount)}</span>
                        <button class="btn-delete" onclick="deleteExpense(${exp.id})" aria-label="Delete">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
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
        .replace('{count}', `<b>${optionalExpenses.length}</b>`)
        .replace('{amount}', `<b>${formatCurrency(totalPotentialSavings)}</b>`);

    panel.innerHTML = `
        <div class="savings-title">${t('savings_warning_title')}</div>
        <div class="savings-text">${desc}</div>
    `;
}
