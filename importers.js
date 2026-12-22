// Tabys 2027 — Universal Client-Side Document Importers
// Supports:
//   1. Payslips (PDF text layer, Excel/CSV, Scanned PDF / Image via OCR)
//   2. Annual Work Schedules (Excel/CSV/JSON, Digital PDF, Scanned PDF / Image via OCR, Multi-shift detection)
// 100% client-side — files never leave the user's browser.

const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/dist/tesseract.min.js';

function loadScriptOnce(src, checkGlobal) {
    if (checkGlobal()) return Promise.resolve();
    return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            existing.addEventListener('load', () => resolve());
            existing.addEventListener('error', () => reject(new Error('Failed to load ' + src)));
            return;
        }
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(s);
    });
}

async function ensurePdfJs() {
    await loadScriptOnce(PDFJS_CDN, () => typeof window !== 'undefined' && typeof window.pdfjsLib !== 'undefined');
    if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
    }
    return window.pdfjsLib;
}

async function ensureTesseract() {
    await loadScriptOnce(TESSERACT_CDN, () => typeof window !== 'undefined' && typeof window.Tesseract !== 'undefined');
    return window.Tesseract;
}

// =====================================================
// SHARED NUMBER & MONTH PARSING UTILITIES
// =====================================================
function parseLocalizedNumber(str) {
    if (typeof str === 'number') return isNaN(str) ? NaN : str;
    if (str === null || str === undefined) return NaN;
    let s = String(str).trim();
    if (!s) return NaN;
    // Remove currency symbols and spaces
    s = s.replace(/[₸тгKZT\s\u00A0]/gi, '');
    // Handle both "1,234,567.89" and "1 234 567,89" and "154,00"
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastComma > -1 && lastDot > -1) {
        if (lastDot > lastComma) {
            // US style: 1,030,282.40
            s = s.replace(/,/g, '');
        } else {
            // EU style: 1.030.282,40
            s = s.replace(/\./g, '').replace(',', '.');
        }
    } else if (lastComma > -1) {
        const afterComma = s.length - lastComma - 1;
        if (afterComma === 3 && s.split(',').length >= 2 && s.indexOf(',') <= 3) {
            // Thousands separator like 1,000
            s = s.replace(/,/g, '');
        } else {
            // Decimal comma like 154,00 or 5,60
            s = s.replace(/,/g, '.');
        }
    }
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    return parseFloat(s);
}

const MONTH_PATTERNS = [
    ['янв', 'қаң', 'кан', 'jan'],
    ['фев', 'ақп', 'акп', 'feb'],
    ['мар', 'нау', 'mar'],
    ['апр', 'сәу', 'сау', 'apr'],
    ['май', 'мая', 'мам', 'may'],
    ['июн', 'мау', 'jun'],
    ['июл', 'шіл', 'шил', 'jul'],
    ['авг', 'там', 'aug'],
    ['сен', 'қыр', 'кыр', 'sep'],
    ['окт', 'қаз', 'каз', 'oct'],
    ['ноя', 'қар', 'кар', 'nov'],
    ['дек', 'жел', 'dec']
];

function detectMonthFromText(text) {
    if (!text) return -1;
    const s = String(text).trim().toLowerCase();
    // Exact month name / prefix
    for (let i = 0; i < 12; i++) {
        if (MONTH_PATTERNS[i].some(p => s.includes(p))) return i;
    }
    // Numeric MM/YYYY or MM.YYYY
    const m1 = s.match(/(?:^|\D)(0?[1-9]|1[0-2])[\/.-](20\d{2})(?:\D|$)/);
    if (m1) return parseInt(m1[1], 10) - 1;
    // YYYY-MM
    const m2 = s.match(/(20\d{2})[\/.-](0?[1-9]|1[0-2])(?:\D|$)/);
    if (m2) return parseInt(m2[2], 10) - 1;
    return -1;
}

// =====================================================
// PDF TEXT EXTRACTION (COORDINATE-AWARE) & OCR FALLBACK
// =====================================================
async function extractPdfStructuredRows(arrayBuffer) {
    const pdfjsLib = await ensurePdfJs();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    const pages = [];
    let totalTextLength = 0;

    for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const items = content.items
            .map(it => ({
                str: (it.str || '').trim(),
                x: Math.round((it.transform ? it.transform[4] : 0) * 10) / 10,
                y: Math.round((it.transform ? it.transform[5] : 0) * 10) / 10,
                w: Math.round((it.width || 0) * 10) / 10
            }))
            .filter(it => it.str.length > 0);

        totalTextLength += items.reduce((acc, it) => acc + it.str.length, 0);

        // Cluster items into visual rows by Y coordinate (PDF Y goes bottom-to-top)
        items.sort((a, b) => (b.y - a.y) || (a.x - b.x));
        const rows = [];
        for (const it of items) {
            let row = rows.find(r => Math.abs(r.y - it.y) <= 4.5);
            if (!row) {
                row = { y: it.y, items: [] };
                rows.push(row);
            }
            row.items.push(it);
        }
        rows.forEach(r => {
            r.items.sort((a, b) => a.x - b.x);
            r.text = r.items.map(i => i.str).join(' ');
        });

        pages.push({ pageNum: p, rows });
    }

    return { pdf, pages, hasText: totalTextLength > 40 };
}

async function renderPdfPageToCanvas(pdf, pageNum, rotationDeg = 0, scale = 2.0) {
    const page = await pdf.getPage(pageNum);
    const baseViewport = page.getViewport({ scale });
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = Math.round(baseViewport.width);
    rawCanvas.height = Math.round(baseViewport.height);
    const rawCtx = rawCanvas.getContext('2d');
    await page.render({ canvasContext: rawCtx, viewport: baseViewport }).promise;

    if (rotationDeg === 0) return rawCanvas;

    const rotCanvas = document.createElement('canvas');
    const swap = rotationDeg === 90 || rotationDeg === 270;
    rotCanvas.width = swap ? rawCanvas.height : rawCanvas.width;
    rotCanvas.height = swap ? rawCanvas.width : rawCanvas.height;
    const ctx = rotCanvas.getContext('2d');
    ctx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    ctx.drawImage(rawCanvas, -rawCanvas.width / 2, -rawCanvas.height / 2);
    return rotCanvas;
}

async function ocrCanvasLines(canvas, onProgress, label = '') {
    const Tesseract = await ensureTesseract();
    const res = await Tesseract.recognize(canvas, 'rus+eng', {
        logger: m => {
            if (onProgress && m && m.status === 'recognizing text') {
                onProgress(Math.round((m.progress || 0) * 100), label);
            }
        }
    });
    const text = (res && res.data && res.data.text) ? res.data.text : '';
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    return { text, lines, words: res?.data?.words || [] };
}

// =====================================================
// 1. UNIVERSAL PAYSLIP PARSER (PDF / EXCEL / CSV / IMAGE)
// =====================================================
function analyzePayslipRows(rows, fullText) {
    const result = {
        salary: 0,
        monthIdx: -1,
        workMode: 'office',
        taxDeductionDetected: false,
        hours: {
            total: 0,
            basic: 0,
            holiday: 0,
            night: 0,
            overtime: 0,
            road: 0,
            training: 0,
            shiftDays: 0
        },
        bonusPercent: 0,
        shiftRate: 0,
        joint: null,
        resort: null,
        allowances: [],
        deductions: [],
        rawGrossTotal: 0,
        rawNetTotal: 0,
        detectedLinesCount: 0
    };

    const fullLower = fullText.toLowerCase();

    // 1. Detect Salary (Оклад)
    const salaryMatch = fullText.match(/(?:должностной\s+оклад|базовый\s+оклад|оклад|тарифная\s+ставка|жалақы)[^\d\n]{0,25}([\d][\d\s.,]{2,})/i);
    if (salaryMatch) {
        const val = parseLocalizedNumber(salaryMatch[1]);
        if (!isNaN(val) && val >= 40000) result.salary = val;
    }

    // 2. Detect Month / Period
    const periodMatch = fullText.match(/(?:за\s+период|период|кезең)[^\n\d]{0,15}([^\n]{3,24})/i);
    if (periodMatch) {
        result.monthIdx = detectMonthFromText(periodMatch[1]);
    }
    if (result.monthIdx < 0) {
        const mmYyyy = fullText.match(/(?:^|\D)(0[1-9]|1[0-2])\/(20\d{2})(?:\D|$)/);
        if (mmYyyy) result.monthIdx = parseInt(mmYyyy[1], 10) - 1;
    }

    // 3. Detect Work Mode (Офис / Вахта)
    if (/вахт|время\s+в\s+пути|полевое\s+довольств|суточн/i.test(fullLower)) {
        result.workMode = 'shift';
    }

    // 4. Detect Tax Deduction mention
    if (/стандартный\s+вычет|30\s*мрп|вычет\s+работника|30\s*аек/i.test(fullLower)) {
        result.taxDeductionDetected = true;
    }

    // 5. Find column X-positions (left edge + center X) if structured items exist (PDF coordinate mode)
    const colInfo = (it) => ({
        x: it.x,
        cx: it.x + ((it.w && it.w > 0 ? it.w : it.str.length * 4.5) / 2)
    });
    let colX = { hours: null, days: null, accrued: null, deducted: null, period: null };
    for (const row of rows) {
        if (!row.items) continue;
        const rowLower = row.text.toLowerCase();
        if ((rowLower.includes('начислен') || rowLower.includes('есептел')) && (rowLower.includes('удержан') || rowLower.includes('ұстал'))) {
            for (const it of row.items) {
                const s = it.str.toLowerCase();
                if ((s.includes('час') || s.includes('сағ')) && !colX.hours) colX.hours = colInfo(it);
                else if ((s.includes('дн') || s.includes('күн')) && !colX.days) colX.days = colInfo(it);
                else if ((s.includes('начислен') || s.includes('есептел')) && !colX.accrued) colX.accrued = colInfo(it);
                else if ((s.includes('удержан') || s.includes('ұстал')) && !colX.deducted) colX.deducted = colInfo(it);
                else if ((s.includes('период') || s.includes('кезең')) && !colX.period) colX.period = colInfo(it);
            }
            break;
        }
    }

    // Helper to extract structured line { desc, hours, days, accrued, deducted }
    const parsedEntries = [];

    for (const row of rows) {
        const text = (row.text || '').trim();
        if (!text || text.length < 4) continue;
        const lower = text.toLowerCase();

        // Stop parsing table when reaching YTD / footer summary
        if (lower.includes('с начала года') || lower.includes('жыл басынан')) break;
        // Skip table header & informational notes
        if (lower.startsWith('*') || (lower.includes('начислено') && lower.includes('удержано'))) continue;

        let desc = '';
        let hours = 0;
        let days = 0;
        let accrued = 0;
        let deducted = 0;

        if (row.items && colX.accrued !== null && colX.deducted !== null) {
            // Coordinate-aware nearest-column extraction (works for left, center, or right-aligned tables)
            const descParts = [];
            const descCutoffX = colX.hours ? (colX.hours.x - 10) : (colX.accrued.x - 40);
            const periodCutoff = colX.period ? (colX.period.x - 8) : Infinity;

            const numericCols = [];
            if (colX.hours) numericCols.push({ key: 'hours', cx: colX.hours.cx });
            if (colX.days) numericCols.push({ key: 'days', cx: colX.days.cx });
            numericCols.push({ key: 'accrued', cx: colX.accrued.cx });
            numericCols.push({ key: 'deducted', cx: colX.deducted.cx });

            for (const it of row.items) {
                if (/^\d{2}\/\d{4}$/.test(it.str) || /^\d{2}\.\d{2}\.\d{4}$/.test(it.str)) continue;
                const num = parseLocalizedNumber(it.str);
                const itemW = it.w && it.w > 0 ? it.w : it.str.length * 4.5;
                const centerX = it.x + itemW / 2;

                if (it.x < descCutoffX) {
                    // Skip leading 2-4 digit payroll code like "001", "115"
                    if (descParts.length === 0 && /^\d{2,4}$/.test(it.str)) continue;
                    descParts.push(it.str);
                } else if (isNaN(num) && it.x < colX.accrued.x - 5) {
                    // Continuation of a wide description column
                    descParts.push(it.str);
                } else if (!isNaN(num) && it.x < periodCutoff) {
                    let bestCol = numericCols[0];
                    let bestDist = Math.abs(centerX - bestCol.cx);
                    for (let c = 1; c < numericCols.length; c++) {
                        const dist = Math.abs(centerX - numericCols[c].cx);
                        if (dist < bestDist) {
                            bestDist = dist;
                            bestCol = numericCols[c];
                        }
                    }
                    if (bestCol.key === 'hours') hours = num;
                    else if (bestCol.key === 'days') days = num;
                    else if (bestCol.key === 'accrued') accrued = num;
                    else if (bestCol.key === 'deducted') deducted = num;
                }
            }
            desc = descParts.join(' ').replace(/^\d{2,4}\s+/, '').trim();
        } else if (Array.isArray(row.cells)) {
            // Excel / CSV row
            const cells = row.cells.map(c => String(c ?? '').trim());
            const textCellIdx = cells.findIndex(c => /[а-яёәіңғүұқөһa-z]{3,}/i.test(c));
            if (textCellIdx < 0) continue;
            desc = cells[textCellIdx];
            const nums = cells.slice(textCellIdx + 1)
                .filter(c => !/^\d{2}[\/.]\d{4}$/.test(c))
                .map(parseLocalizedNumber)
                .filter(n => !isNaN(n));
            if (nums.length >= 3) {
                hours = nums[0];
                days = nums[1];
                accrued = nums[2];
            } else if (nums.length === 1) {
                accrued = nums[0];
            }
        } else {
            // OCR / plain text fallback line parser
            const cleaned = text.replace(/^\d{2,4}\s+/, '').replace(/\b\d{2}[\/.-]\d{4}\b/g, '').replace(/\b\d{2}\.\d{2}\.\d{4}\b/g, '').trim();
            const numMatches = [...cleaned.matchAll(/(\d[\d\s.,]*\d|\d)/g)];
            if (numMatches.length === 0) continue;
            const firstNumIdx = numMatches[0].index;
            desc = cleaned.slice(0, firstNumIdx).trim();
            const vals = numMatches.map(m => parseLocalizedNumber(m[0])).filter(n => !isNaN(n));
            const amount = vals[vals.length - 1] || 0;
            if (vals.length >= 3) {
                hours = vals[0];
                days = vals[1];
            }
            if (/удержан|подоходн|ипн|пенсион|опв|пф|осмс|восмс|профсоюз|алимент|кредит|штраф|абонемент/i.test(desc)) {
                deducted = amount;
            } else {
                accrued = amount;
            }
        }

        if (!desc || (accrued <= 0 && deducted <= 0)) continue;
        parsedEntries.push({ desc, hours, days, accrued, deducted });
    }

    result.detectedLinesCount = parsedEntries.length;

    // 6. Classify every line universally!
    let basicPayAmount = 0;
    let holidayBaseAmount = 0;
    let nightPayAmount = 0;
    let monthlyBonusAmount = 0;
    let shiftAllowanceAmount = 0;
    let shiftAllowanceDays = 0;

    const IGNORE_RE = /всего\s+начислен|всего\s+удержан|итого|долг\s+предп|к\s+выдаче|выплата\s*[-—]?\s*через\s+банк|перечислен|сальдо|стандартный\s+вычет|вычет\s+\d+\s*мрп|аванс/i;
    const TAX_RE = /подоходн|ипн|жтс|отчислен.*пф|пенсион|опв|бжзқ|взнос.*осмс|восмс|мәмс/i;

    for (const e of parsedEntries) {
        const d = e.desc;
        const dl = d.toLowerCase();

        if (/всего\s+начислен/i.test(dl)) { result.rawGrossTotal = e.accrued || e.deducted; continue; }
        if (/к\s+выдаче/i.test(dl)) { result.rawNetTotal = e.deducted || e.accrued; continue; }
        if (IGNORE_RE.test(dl)) continue;

        // EARNINGS (Accrued)
        if (e.accrued > 0) {
            if (/основн.*зп|оплата\s+по\s+оклад|должностн.*оклад|негізгі\s+жалақы/i.test(dl)) {
                result.hours.basic += e.hours;
                basicPayAmount += e.accrued;
                if (e.days > 0 && result.hours.shiftDays === 0) result.hours.shiftDays = Math.round(e.days);
            } else if (/празд.*осзп|празднич.*баз/i.test(dl)) {
                result.hours.holiday += e.hours;
                holidayBaseAmount += e.accrued;
            } else if (/празд.*компенс|празднич.*доплат|празднич/i.test(dl)) {
                if (result.hours.holiday === 0 && e.hours > 0) result.hours.holiday += e.hours;
            } else if (/ночн|түнгі/i.test(dl)) {
                result.hours.night += e.hours;
                nightPayAmount += e.accrued;
            } else if (/сверхуроч|үстеме/i.test(dl)) {
                result.hours.overtime += e.hours;
            } else if (/время\s+в\s+пути|часы\s+в\s+пути|жолда/i.test(dl)) {
                result.hours.road += e.hours;
                result.workMode = 'shift';
            } else if (/вахт|полевое\s+довольств|суточн/i.test(dl)) {
                shiftAllowanceAmount += e.accrued;
                if (e.days > 0) shiftAllowanceDays = e.days;
                if (e.days > 0) result.hours.shiftDays = Math.round(e.days);
                result.workMode = 'shift';
            } else if (/обучен|командировк|оқу|іссапар/i.test(dl)) {
                if (e.hours > 0) {
                    result.hours.training += e.hours;
                } else {
                    // One-time compensation like children's education benefit
                    result.allowances.push({
                        name: d,
                        amount: e.accrued,
                        type: 'fixed',
                        schedule: result.monthIdx >= 0 ? result.monthIdx : 'monthly',
                        selected: false
                    });
                }
            } else if (/премия\s+по\s+итогам\s+месяц|ежемесячн.*прем|айлық\s+сыйлық/i.test(dl)) {
                monthlyBonusAmount += e.accrued;
            } else if (/исп\.?\s*обязан|расш\.?\s*зон|совмещ|замещ/i.test(dl)) {
                result.joint = {
                    name: d,
                    hours: e.hours,
                    amount: e.accrued,
                    percent: 30
                };
            } else if (/отпускн|демалыс\s+ақы/i.test(dl)) {
                // Skip vacation pay line from recurring allowances (handled by Vacation module)
                continue;
            } else if (/мат\.?\s*помощь\s+к\s+отпуск|курорт|оздоровлен|лечебн.*пособ/i.test(dl)) {
                result.resort = { name: d, amount: e.accrued };
            } else if (/премия\s+к|праздник|дню\s+|годовая\s+прем|разов/i.test(dl)) {
                result.allowances.push({
                    name: d,
                    amount: e.accrued,
                    type: 'fixed',
                    schedule: result.monthIdx >= 0 ? result.monthIdx : 'monthly',
                    selected: true
                });
            } else {
                // Any other recurring company allowance (e.g. Медстрахование, Питание, Связь, Транспорт)
                result.allowances.push({
                    name: d,
                    amount: e.accrued,
                    type: 'fixed',
                    schedule: 'monthly',
                    selected: true
                });
            }
        }

        // DEDUCTIONS (Non-tax)
        if (e.deducted > 0 && !TAX_RE.test(dl)) {
            const pctMatch = d.match(/(\d+(?:[.,]\d+)?)\s*%/);
            if (pctMatch) {
                result.deductions.push({
                    name: d,
                    type: 'percent_gross',
                    value: parseLocalizedNumber(pctMatch[1]) || 1,
                    amount: e.deducted,
                    selected: true
                });
            } else {
                result.deductions.push({
                    name: d,
                    type: 'fixed',
                    value: Math.round(e.deducted),
                    amount: e.deducted,
                    selected: true
                });
            }
        }
    }

    // Total worked hours = basic + holiday base hours
    result.hours.total = +(result.hours.basic + result.hours.holiday).toFixed(2);

    // Infer monthly bonus %
    const bonusBase = basicPayAmount + holidayBaseAmount + nightPayAmount;
    if (monthlyBonusAmount > 0 && bonusBase > 0) {
        const rawPct = (monthlyBonusAmount / bonusBase) * 100;
        result.bonusPercent = Math.round(rawPct * 2) / 2; // round to nearest 0.5%
    }

    // Infer daily shift allowance rate (₸/day)
    if (shiftAllowanceAmount > 0 && shiftAllowanceDays > 0) {
        result.shiftRate = Math.round(shiftAllowanceAmount / shiftAllowanceDays);
    }

    // Infer joint/acting duty % if hours & basic rate known
    if (result.joint && result.joint.hours > 0 && result.hours.basic > 0 && basicPayAmount > 0) {
        const hourlyRate = basicPayAmount / result.hours.basic;
        const estPct = (result.joint.amount / (result.joint.hours * hourlyRate)) * 100;
        if (estPct > 1 && estPct <= 100) {
            result.joint.percent = Math.round(estPct);
        }
    }

    return result;
}

async function parsePayslipDocument(file, onProgress) {
    const name = (file.name || '').toLowerCase();

    // Excel / CSV
    if (name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.csv') || name.endsWith('.tsv')) {
        if (name.endsWith('.csv') || name.endsWith('.tsv')) {
            const text = await file.text();
            const rawRows = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map(line => {
                const sep = line.includes(';') ? ';' : line.includes('\t') ? '\t' : ',';
                const cells = line.split(sep).map(c => c.trim().replace(/^"|"$/g, ''));
                return { text: cells.join(' '), cells };
            });
            return analyzePayslipRows(rawRows, text);
        }
        if (typeof XLSX === 'undefined') throw new Error('Excel parser unavailable');
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(new Uint8Array(buf), { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        const rows = matrix.map(r => ({ text: r.join(' '), cells: r }));
        return analyzePayslipRows(rows, rows.map(r => r.text).join('\n'));
    }

    // PDF (Text layer first, automatic OCR fallback if scanned!)
    if (name.endsWith('.pdf')) {
        const buf = await file.arrayBuffer();
        const extracted = await extractPdfStructuredRows(buf);
        if (extracted.hasText) {
            const allRows = extracted.pages.flatMap(p => p.rows);
            const fullText = allRows.map(r => r.text).join('\n');
            return analyzePayslipRows(allRows, fullText);
        }
        // Scanned PDF -> OCR
        const canvas = await renderPdfPageToCanvas(extracted.pdf, 1, 0, 2.2);
        const ocr = await ocrCanvasLines(canvas, onProgress, 'OCR');
        const rows = ocr.lines.map(l => ({ text: l }));
        return analyzePayslipRows(rows, ocr.text);
    }

    // Image / Screenshot -> OCR
    if (/\.(png|jpe?g|webp|bmp)$/i.test(name)) {
        const imgUrl = URL.createObjectURL(file);
        try {
            const Tesseract = await ensureTesseract();
            const res = await Tesseract.recognize(imgUrl, 'rus+eng', {
                logger: m => {
                    if (onProgress && m && m.status === 'recognizing text') {
                        onProgress(Math.round((m.progress || 0) * 100), 'OCR');
                    }
                }
            });
            const text = res?.data?.text || '';
            const rows = text.split(/\r?\n/).map(l => ({ text: l.trim() })).filter(r => r.text);
            return analyzePayslipRows(rows, text);
        } finally {
            URL.revokeObjectURL(imgUrl);
        }
    }

    throw new Error('Unsupported payslip format');
}

// =====================================================
// 2. UNIVERSAL ANNUAL SCHEDULE PARSER (MULTI-SHIFT + PDF/OCR + EXCEL)
// =====================================================
function extractMultiShiftFromMatrix(matrix, defaultNorms) {
    // Detects multi-shift tables (e.g. Month header row + Shift A/B/C/D rows) OR simple 12-month tables
    const shiftsMap = {}; // shiftName -> { 0..11: { norm, total, holiday, night, overtime, training, road, shiftDays } }
    let currentMonth = -1;
    let detectedMode = 'office';

    // Try to detect summary column indices from any header row
    let colIdx = { worked: -1, night: -1, holiday: -1, road: -1, norm: -1, days: -1, overtime: -1, training: -1 };
    for (let r = 0; r < Math.min(matrix.length, 15); r++) {
        const row = matrix[r] || [];
        row.forEach((cell, c) => {
            const s = String(cell ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
            if ((/отработ|часы\s*\(|всего\s+часов|часов$/.test(s) || /^часы$|^сағат$|^worked$|^hours$/.test(s)) && colIdx.worked < 0) colIdx.worked = c;
            else if (/ночн|түнгі|night/.test(s) && colIdx.night < 0) colIdx.night = c;
            else if (/праздн|мереке|holiday/.test(s) && colIdx.holiday < 0) colIdx.holiday = c;
            else if (/в\s+пути|жолда|road/.test(s) && colIdx.road < 0) colIdx.road = c;
            else if (/баланс|норма|norm/.test(s) && colIdx.norm < 0) colIdx.norm = c;
            else if (/отраб\.?\s*дн|дней$|дней\b|күн$|days/.test(s) && colIdx.days < 0) colIdx.days = c;
            else if (/сверхур|үстеме|overtime/.test(s) && colIdx.overtime < 0) colIdx.overtime = c;
            else if (/обучен|командир|оқу|іссапар|training/.test(s) && colIdx.training < 0) colIdx.training = c;
        });
    }

    const hasExplicitCols = colIdx.worked >= 0;

    for (let r = 0; r < matrix.length; r++) {
        const row = matrix[r] || [];
        if (row.every(c => String(c ?? '').trim() === '')) continue;

        const first = String(row[0] ?? '').trim();
        const fl = first.toLowerCase();

        // Check if row announces a month (e.g. "ЯНВАРЬ" or numeric 1..12)
        let mFound = detectMonthFromText(first);
        if (mFound < 0 && /^\d{1,2}$/.test(first)) {
            const n = parseInt(first, 10);
            if (n >= 1 && n <= 12) mFound = n - 1;
        }
        if (mFound >= 0 && !/вахт|смен|shift|бригад/i.test(fl)) {
            currentMonth = mFound;
            // Support side-by-side "Месяц | Вахта A | ..." format
            const second = String(row[1] ?? '').trim();
            const secondShift = second.match(/^(?:вахта|смена|бригада|shift)\s*([A-ZА-Я0-9-]{1,4})/i);
            const rowKey = secondShift ? second.replace(/\s+/g, ' ').trim() : 'Основной';
            if (secondShift) detectedMode = 'shift';

            const trailingNums = row.slice(secondShift ? 2 : 1).map(parseLocalizedNumber).filter(n => !isNaN(n));
            if (hasExplicitCols && !isNaN(parseLocalizedNumber(row[colIdx.worked]))) {
                const w = parseLocalizedNumber(row[colIdx.worked]);
                if (w >= 0 && w <= 360) {
                    if (!shiftsMap[rowKey]) shiftsMap[rowKey] = {};
                    const roadVal = colIdx.road >= 0 ? (parseLocalizedNumber(row[colIdx.road]) || 0) : 0;
                    const daysVal = colIdx.days >= 0 ? (parseLocalizedNumber(row[colIdx.days]) || 0) : 0;
                    if (roadVal > 0 || daysVal > 0) detectedMode = 'shift';
                    shiftsMap[rowKey][currentMonth] = {
                        norm: colIdx.norm >= 0 && !isNaN(parseLocalizedNumber(row[colIdx.norm])) ? parseLocalizedNumber(row[colIdx.norm]) : (defaultNorms[currentMonth] || 168),
                        total: w,
                        holiday: colIdx.holiday >= 0 ? (parseLocalizedNumber(row[colIdx.holiday]) || 0) : 0,
                        night: colIdx.night >= 0 ? (parseLocalizedNumber(row[colIdx.night]) || 0) : 0,
                        overtime: colIdx.overtime >= 0 ? (parseLocalizedNumber(row[colIdx.overtime]) || 0) : 0,
                        training: colIdx.training >= 0 ? (parseLocalizedNumber(row[colIdx.training]) || 0) : 0,
                        road: roadVal,
                        shiftDays: daysVal
                    };
                }
            } else if (trailingNums.length >= 2 && trailingNums.length <= 10) {
                if (!shiftsMap[rowKey]) shiftsMap[rowKey] = {};
                const normVal = trailingNums[0] >= 80 && trailingNums[0] <= 240 ? trailingNums[0] : (defaultNorms[currentMonth] || 168);
                const roadVal = trailingNums[6] || 0;
                const daysVal = trailingNums[7] || 0;
                if (roadVal > 0 || daysVal > 0) detectedMode = 'shift';
                shiftsMap[rowKey][currentMonth] = {
                    norm: normVal,
                    total: trailingNums[1] !== undefined ? trailingNums[1] : normVal,
                    holiday: trailingNums[2] || 0,
                    night: trailingNums[3] || 0,
                    overtime: trailingNums[4] || 0,
                    training: trailingNums[5] || 0,
                    road: roadVal,
                    shiftDays: daysVal
                };
            }
            continue;
        }

        // Check if row is a Shift row under currentMonth (e.g., "Вахта A", "Смена 1")
        const shiftMatch = first.match(/^(?:вахта|смена|бригада|shift)\s*([A-ZА-Я0-9-]{1,4})/i);
        if (shiftMatch && currentMonth >= 0) {
            detectedMode = 'shift';
            const shiftKey = first.replace(/\s+/g, ' ').trim();
            if (!shiftsMap[shiftKey]) shiftsMap[shiftKey] = {};

            if (hasExplicitCols) {
                const worked = parseLocalizedNumber(row[colIdx.worked]);
                if (!isNaN(worked)) {
                    shiftsMap[shiftKey][currentMonth] = {
                        norm: colIdx.norm >= 0 && !isNaN(parseLocalizedNumber(row[colIdx.norm])) ? parseLocalizedNumber(row[colIdx.norm]) : (defaultNorms[currentMonth] || 168),
                        total: worked,
                        holiday: colIdx.holiday >= 0 ? (parseLocalizedNumber(row[colIdx.holiday]) || 0) : 0,
                        night: colIdx.night >= 0 ? (parseLocalizedNumber(row[colIdx.night]) || 0) : 0,
                        overtime: colIdx.overtime >= 0 ? (parseLocalizedNumber(row[colIdx.overtime]) || 0) : 0,
                        training: 0,
                        road: colIdx.road >= 0 ? (parseLocalizedNumber(row[colIdx.road]) || 0) : 0,
                        shiftDays: colIdx.days >= 0 ? (parseLocalizedNumber(row[colIdx.days]) || 0) : 0
                    };
                }
            } else {
                // Heuristic: right-hand summary numbers after daily cells (> 24 or decimal totals)
                const tail = row.slice(-9).map(parseLocalizedNumber).filter(n => !isNaN(n));
                const bigHours = tail.filter(n => n >= 24 && n <= 360);
                if (bigHours.length > 0) {
                    const worked = bigHours[0];
                    const norm = bigHours.find(n => n >= 120 && n <= 200 && n % 8 === 0) || (defaultNorms[currentMonth] || 168);
                    shiftsMap[shiftKey][currentMonth] = {
                        norm,
                        total: worked,
                        holiday: 0,
                        night: 0,
                        overtime: 0,
                        training: 0,
                        road: 0,
                        shiftDays: Math.round(worked / 11)
                    };
                }
            }
        }
    }

    const shiftNames = Object.keys(shiftsMap).filter(k => Object.keys(shiftsMap[k]).length >= 1);
    return { shiftsMap, shiftNames, detectedMode };
}

function parseOcrScheduleLines(lines, defaultNorms) {
    const shiftsMap = {};
    let currentMonth = -1;
    let detectedMode = 'office';

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        // Check month heading
        const mIdx = detectMonthFromText(line.slice(0, 20));
        if (mIdx >= 0 && !/вахта|смена|итого|всего/i.test(line)) {
            currentMonth = mIdx;
            // Office schedule row: e.g. "ЯНВАРЬ 8 8 8 ... 144,0 18 13 31 29"
            const nums = [...line.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => parseLocalizedNumber(m[0])).filter(n => !isNaN(n));
            const bigHours = nums.filter(n => n >= 80 && n <= 240);
            if (bigHours.length > 0) {
                const key = 'Основной';
                if (!shiftsMap[key]) shiftsMap[key] = {};
                shiftsMap[key][currentMonth] = {
                    norm: bigHours[0],
                    total: bigHours[0],
                    holiday: 0,
                    night: 0,
                    overtime: 0,
                    training: 0,
                    road: 0,
                    shiftDays: 0
                };
            }
            continue;
        }

        // Shift row: e.g. "Вахта A ... 154,0 49,0 6,0 8,0 154,0 144,0 15 16 31"
        const shiftMatch = line.match(/(?:вахта|смена|бригада|shift)\s*([A-ZА-Я0-9]{1,3})/i);
        if (shiftMatch && currentMonth >= 0) {
            detectedMode = 'shift';
            const shiftLetter = shiftMatch[1].toUpperCase()
                .replace('А', 'A').replace('В', 'B').replace('С', 'C').replace('Е', 'E').replace('Н', 'H').replace('К', 'K');
            const shiftKey = `Вахта ${shiftLetter}`;
            if (!shiftsMap[shiftKey]) shiftsMap[shiftKey] = {};

            // Extract summary numbers from the right side of the line (after last daily 11/6/9.5/X)
            const allNums = [...line.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => parseLocalizedNumber(m[0])).filter(n => !isNaN(n));
            // Look at the last 9 numbers (summary block: worked, night, holiday, road, totalByGraph, norm, workDays, offDays, calDays)
            const tail = allNums.slice(-9);
            // Find the first realistic monthly total hours (>= 25 && <= 360) in the summary block
            const wIdx = tail.findIndex(n => n >= 25 && n <= 360);
            if (wIdx >= 0) {
                const worked = tail[wIdx];
                const after = tail.slice(wIdx + 1);
                // Find calendar days (28..31) at end, and norm (120..200 divisible by 8)
                const normCandidate = after.find(n => n >= 120 && n <= 200 && Math.abs(n % 8) < 0.01) || (defaultNorms[currentMonth] || 168);
                // Work days (usually 1..31 before offDays and calDays)
                let shiftDays = Math.round(worked / 11);
                if (after.length >= 3) {
                    const possibleDays = after[after.length - 3];
                    if (possibleDays >= 1 && possibleDays <= 31) shiftDays = Math.round(possibleDays);
                }
                // Night / holiday / road heuristics from numbers between worked and norm
                const mid = after.filter(n => n !== normCandidate && n !== worked && n <= 120);
                let night = 0, holiday = 0, road = 0;
                if (mid.length >= 3 && mid[0] >= 15) {
                    night = mid[0];
                    if (mid[1] <= 60 && mid[2] <= 24) {
                        holiday = mid[1];
                        road = mid[2];
                    } else if (mid[1] <= 24) {
                        road = mid[1];
                    }
                } else if (mid.length >= 2) {
                    if (mid[0] >= 15) night = mid[0];
                    else holiday = mid[0];
                    if (mid[1] <= 24) road = mid[1];
                } else if (mid.length === 1 && mid[0] <= 24) {
                    road = mid[0];
                }

                shiftsMap[shiftKey][currentMonth] = {
                    norm: normCandidate,
                    total: worked,
                    holiday,
                    night,
                    overtime: 0,
                    training: 0,
                    road,
                    shiftDays
                };
            }
        }
    }

    const shiftNames = Object.keys(shiftsMap).filter(k => Object.keys(shiftsMap[k]).length >= 1);
    return { shiftsMap, shiftNames, detectedMode };
}

async function parseScheduleDocument(file, defaultNorms, onProgress, forceRotation = null) {
    const name = (file.name || '').toLowerCase();

    // JSON
    if (name.endsWith('.json')) {
        const parsed = JSON.parse(await file.text());
        const arr = Array.isArray(parsed) ? parsed : Object.values(parsed);
        const monthMap = {};
        arr.forEach((item, i) => {
            const m = typeof item.month === 'number' ? item.month - 1 : detectMonthFromText(item.month);
            const idx = (m >= 0 && m <= 11) ? m : i;
            if (idx < 0 || idx > 11) return;
            monthMap[idx] = {
                norm: parseLocalizedNumber(item.norm) || defaultNorms[idx],
                total: parseLocalizedNumber(item.total ?? item.worked ?? item.hours) || defaultNorms[idx],
                holiday: parseLocalizedNumber(item.holiday) || 0,
                night: parseLocalizedNumber(item.night) || 0,
                overtime: parseLocalizedNumber(item.overtime) || 0,
                training: parseLocalizedNumber(item.training) || 0,
                road: parseLocalizedNumber(item.road) || 0,
                shiftDays: parseLocalizedNumber(item.shiftDays ?? item.days) || 0
            };
        });
        return { shiftsMap: { 'Основной': monthMap }, shiftNames: ['Основной'], detectedMode: 'office', usedOcr: false };
    }

    // CSV / TSV
    if (name.endsWith('.csv') || name.endsWith('.tsv')) {
        const text = (await file.text()).replace(/^\uFEFF/, '');
        const lines = text.split(/\r?\n/).filter(l => l.trim());
        const sep = (lines[0] || '').includes(';') ? ';' : (lines[0] || '').includes('\t') ? '\t' : ',';
        const matrix = lines.map(l => l.split(sep).map(c => c.trim().replace(/^"|"$/g, '')));
        return { ...extractMultiShiftFromMatrix(matrix, defaultNorms), usedOcr: false };
    }

    // Excel (.xlsx / .xls)
    if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
        if (typeof XLSX === 'undefined') throw new Error('Excel parser unavailable');
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(new Uint8Array(buf), { type: 'array' });
        const allRows = [];
        wb.SheetNames.forEach(sn => {
            const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1 });
            allRows.push(...rows);
        });
        return { ...extractMultiShiftFromMatrix(allRows, defaultNorms), usedOcr: false };
    }

    // PDF (Digital text OR Scanned PDF with auto-rotation + OCR!)
    if (name.endsWith('.pdf')) {
        const buf = await file.arrayBuffer();
        const extracted = await extractPdfStructuredRows(buf);

        if (extracted.hasText) {
            const lines = extracted.pages.flatMap(p => p.rows.map(r => r.text));
            const res = parseOcrScheduleLines(lines, defaultNorms);
            return { ...res, usedOcr: false };
        }

        // Scanned PDF: render pages & run OCR
        const allLines = [];
        const totalPages = Math.min(extracted.pdf.numPages, 4);
        for (let p = 1; p <= totalPages; p++) {
            const page = await extracted.pdf.getPage(p);
            const vp = page.getViewport({ scale: 1 });
            // Scanned horizontal schedule tables stored in portrait PDFs are typically rotated 90 deg CCW -> rotate 90 deg CW
            const rot = forceRotation !== null ? forceRotation : (vp.height > vp.width ? 90 : 0);
            const canvas = await renderPdfPageToCanvas(extracted.pdf, p, rot, 2.0);
            const ocr = await ocrCanvasLines(canvas, (pct) => {
                if (onProgress) onProgress(Math.round(((p - 1 + pct / 100) / totalPages) * 100), `${p}/${totalPages}`);
            });
            allLines.push(...ocr.lines);
        }

        const res = parseOcrScheduleLines(allLines, defaultNorms);
        return { ...res, usedOcr: true };
    }

    // Image (.png / .jpg) -> OCR
    if (/\.(png|jpe?g|webp|bmp)$/i.test(name)) {
        const imgUrl = URL.createObjectURL(file);
        try {
            const Tesseract = await ensureTesseract();
            const ocr = await Tesseract.recognize(imgUrl, 'rus+eng', {
                logger: m => {
                    if (onProgress && m && m.status === 'recognizing text') {
                        onProgress(Math.round((m.progress || 0) * 100), '1/1');
                    }
                }
            });
            const lines = (ocr?.data?.text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
            const res = parseOcrScheduleLines(lines, defaultNorms);
            return { ...res, usedOcr: true };
        } finally {
            URL.revokeObjectURL(imgUrl);
        }
    }

    throw new Error('Unsupported schedule format');
}

// Export for browser & Node testing
if (typeof window !== 'undefined') {
    window.TabysImporters = {
        parseLocalizedNumber,
        detectMonthFromText,
        analyzePayslipRows,
        parsePayslipDocument,
        extractMultiShiftFromMatrix,
        parseOcrScheduleLines,
        parseScheduleDocument
    };
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        parseLocalizedNumber,
        detectMonthFromText,
        analyzePayslipRows,
        extractMultiShiftFromMatrix,
        parseOcrScheduleLines
    };
}
