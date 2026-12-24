// Adapted from APP04–APP07, APP09, APP10, APP12. See docs/inventaris.md
export const Tick=(()=>{
function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
function fromISODate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}
function getTodayISO() {
    return toISODate(new Date());
}
function addDaysISO(baseISO, days) {
    const d = fromISODate(baseISO);
    d.setDate(d.getDate() + days);
    return toISODate(d);
}
function getOffsetDateISO(days) {
    return addDaysISO(getTodayISO(), days);
}
function isOverdue(dueDate) {
    if (!dueDate) return false;
    return dueDate < getTodayISO();
}
function isToday(dueDate) {
    if (!dueDate) return false;
    return dueDate === getTodayISO();
}
function isTomorrow(dueDate) {
    if (!dueDate) return false;
    return dueDate === getOffsetDateISO(1);
}
function isWithinNext7Days(dueDate) {
    if (!dueDate) return false;
    const today = getTodayISO();
    const end = getOffsetDateISO(6);
    return dueDate >= today && dueDate <= end;
}
function formatDueLabel(dueDate, dueTime) {
    if (!dueDate) return '';
    const today = getTodayISO();
    const tomorrow = getOffsetDateISO(1);
    const yesterday = getOffsetDateISO(-1);
    let label;
    if (dueDate === today) label = 'Today';
    else if (dueDate === tomorrow) label = 'Tomorrow';
    else if (dueDate === yesterday) label = 'Yesterday';
    else {
        const d = fromISODate(dueDate);
        const sameYear = d.getFullYear() === new Date().getFullYear();
        label = d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            ...sameYear ? {} : {
                year: 'numeric'
            }
        });
    }
    if (dueTime) {
        label = `${label} ${formatTime12h(dueTime)}`;
    }
    return label;
}
function formatTime12h(hhmm) {
    const [hStr, mStr] = hhmm.split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}
function getMonthGrid(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1);
    const startDayOfWeek = firstDay.getDay();
    const startDate = new Date(year, monthIndex, 1 - startDayOfWeek);
    const cells = [];
    for(let i = 0; i < 42; i++){
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        cells.push({
            date: d,
            iso: toISODate(d),
            inMonth: d.getMonth() === monthIndex
        });
    }
    return cells;
}
function getWeekDates(anchorISO) {
    const d = fromISODate(anchorISO);
    const dow = d.getDay();
    const start = new Date(d);
    start.setDate(d.getDate() - dow);
    return Array.from({
        length: 7
    }, (_, i)=>{
        const cell = new Date(start);
        cell.setDate(start.getDate() + i);
        return {
            date: cell,
            iso: toISODate(cell),
            dayShort: cell.toLocaleDateString('en-US', {
                weekday: 'short'
            }),
            dayNum: cell.getDate()
        };
    });
}
function getLast7Days() {
    const today = new Date();
    return Array.from({
        length: 7
    }, (_, i)=>{
        const d = new Date(today);
        d.setDate(today.getDate() - (6 - i));
        return {
            iso: toISODate(d),
            label: d.toLocaleDateString('en-US', {
                weekday: 'short'
            }).slice(0, 2),
            dayNum: d.getDate()
        };
    });
}
function computeStreak(completedDates) {
    if (completedDates.length === 0) return {
        current: 0,
        best: 0
    };
    const set = new Set(completedDates);
    const sorted = Array.from(set).sort();
    let best = 1;
    let running = 1;
    for(let i = 1; i < sorted.length; i++){
        if (addDaysISO(sorted[i - 1], 1) === sorted[i]) {
            running += 1;
            if (running > best) best = running;
        } else {
            running = 1;
        }
    }
    let current = 0;
    let cursor = getTodayISO();
    if (!set.has(cursor)) {
        cursor = addDaysISO(cursor, -1);
    }
    while(set.has(cursor)){
        current += 1;
        cursor = addDaysISO(cursor, -1);
    }
    return {
        current,
        best
    };
}
function nextRepeatDate(currentISO, rule) {
    const base = currentISO || getTodayISO();
    if (rule === 'daily') return addDaysISO(base, 1);
    if (rule === 'weekdays') {
        let next = addDaysISO(base, 1);
        let dow = fromISODate(next).getDay();
        while(dow === 0 || dow === 6){
            next = addDaysISO(next, 1);
            dow = fromISODate(next).getDay();
        }
        return next;
    }
    if (rule === 'weekly') return addDaysISO(base, 7);
    if (rule === 'monthly') {
        const d = fromISODate(base);
        d.setMonth(d.getMonth() + 1);
        return toISODate(d);
    }
    return null;
}
function formatShortTimestamp(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}
function formatDurationCompact(minutes) {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
function parseQuickAdd(input, lists) {
    let working = input.trim();
    const tags = [];
    let dueDate;
    let priority;
    let listId;
    working = working.replace(/(^|\s)#([a-zA-Z0-9_-]+)/g, (_, lead, tag)=>{
        const normalized = String(tag).toLowerCase();
        if (!tags.includes(normalized)) tags.push(normalized);
        return lead;
    });
    working = working.replace(/(^|\s)!(high|h|med|medium|m|low|l)(?=\s|$)/gi, (_, lead, level)=>{
        const l = String(level).toLowerCase();
        if (l === 'high' || l === 'h') priority = 5;
        else if (l === 'med' || l === 'medium' || l === 'm') priority = 3;
        else if (l === 'low' || l === 'l') priority = 1;
        return lead;
    });
    working = working.replace(/(^|\s)\^([a-zA-Z0-9_-]+)/g, (match, lead, name)=>{
        const found = lists.find((l)=>l.name.toLowerCase() === String(name).toLowerCase());
        if (found) {
            listId = found.id;
            return lead;
        }
        return match;
    });
    if (/(^|\s)next week(?=\s|$)/i.test(working)) {
        dueDate = getOffsetDateISO(7);
        working = working.replace(/(^|\s)next week(?=\s|$)/gi, '$1');
    } else if (/(^|\s)tomorrow(?=\s|$)/i.test(working)) {
        dueDate = getOffsetDateISO(1);
        working = working.replace(/(^|\s)tomorrow(?=\s|$)/gi, '$1');
    } else if (/(^|\s)today(?=\s|$)/i.test(working)) {
        dueDate = getTodayISO();
        working = working.replace(/(^|\s)today(?=\s|$)/gi, '$1');
    }
    return {
        title: working.replace(/\s+/g, ' ').trim(),
        dueDate,
        priority,
        tags,
        listId
    };
}

return {toISODate,fromISODate,getTodayISO,addDaysISO,getOffsetDateISO,isOverdue,isToday,isTomorrow,isWithinNext7Days,formatDueLabel,formatTime12h,getMonthGrid,getWeekDates,getLast7Days,computeStreak,nextRepeatDate,formatShortTimestamp,formatDurationCompact,parseQuickAdd}
} )()

export const Clock=(()=>{
function createId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function formatDuration(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor(safe % 3600 / 60);
    const seconds = safe % 60;
    return [
        hours,
        minutes,
        seconds
    ].map((n)=>String(n).padStart(2, '0')).join(':');
}
function formatPomodoro(remainingSeconds) {
    const safe = Math.max(0, Math.floor(remainingSeconds));
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
function formatShortDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
}
function formatTimeHM(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '00:00';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function toLocalDateInput(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
function combineDateAndTime(dateStr, timeStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
    return dt.toISOString();
}
function getEntryDurationSeconds(startTime, endTime, nowMs = Date.now()) {
    const start = new Date(startTime).getTime();
    const end = endTime ? new Date(endTime).getTime() : nowMs;
    if (Number.isNaN(start) || Number.isNaN(end)) return 0;
    return Math.max(0, Math.floor((end - start) / 1000));
}
function getStartOfWeek(date, firstDay = 'monday') {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = firstDay === 'monday' ? day === 0 ? -6 : 1 - day : -day;
    d.setDate(d.getDate() + diff);
    return d;
}
function getEndOfWeek(date, firstDay = 'monday') {
    const start = getStartOfWeek(date, firstDay);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return end;
}
function getIsoWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function hexToRgb(hex) {
    const cleaned = hex.replace('#', '');
    if (cleaned.length !== 6) return null;
    const num = parseInt(cleaned, 16);
    if (Number.isNaN(num)) return null;
    return {
        r: num >> 16 & 255,
        g: num >> 8 & 255,
        b: num & 255
    };
}
function getContrastIconColor(bgHex, mode) {
    if (mode === 'light') return '#ffffff';
    if (mode === 'dark') return '#1c1c1e';
    const rgb = hexToRgb(bgHex);
    if (!rgb) return '#ffffff';
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return luminance > 0.62 ? '#1f1f21' : '#ffffff';
}
function darkenHex(hex, factor = 0.14) {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    const clamp = (n)=>Math.max(0, Math.min(255, Math.round(n * (1 - factor))));
    return `rgb(${clamp(rgb.r)}, ${clamp(rgb.g)}, ${clamp(rgb.b)})`;
}

return {createId,formatDuration,formatPomodoro,formatShortDate,formatTimeHM,toLocalDateInput,combineDateAndTime,getEntryDurationSeconds,getStartOfWeek,getEndOfWeek,getIsoWeekNumber,isSameDay,hexToRgb,getContrastIconColor,darkenHex}
} )()

export const Ink=(()=>{
function toggleCheckboxInMarkdown(content, targetIndex) {
    const lines = content.split('\n');
    let inCodeBlock = false;
    let checkboxCount = 0;
    for(let i = 0; i < lines.length; i++){
        const line = lines[i];
        if (/^\s*```/.test(line)) {
            inCodeBlock = !inCodeBlock;
            continue;
        }
        if (inCodeBlock) continue;
        const match = line.match(/^(\s*[-*+]\s+\[)([ xX])(\].*)$/);
        if (match) {
            if (checkboxCount === targetIndex) {
                const nextMark = match[2] === ' ' ? 'x' : ' ';
                lines[i] = `${match[1]}${nextMark}${match[3]}`;
                return lines.join('\n');
            }
            checkboxCount++;
        }
    }
    return content;
}
function extractOutline(content) {
    const lines = content.split('\n');
    const headings = [];
    let inCodeBlock = false;
    let idx = 0;
    for(let i = 0; i < lines.length; i++){
        const line = lines[i];
        if (/^\s*```/.test(line)) {
            inCodeBlock = !inCodeBlock;
            continue;
        }
        if (inCodeBlock) continue;
        const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
        if (match) {
            const level = match[1].length;
            const text = match[2].trim();
            const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            headings.push({
                level,
                text,
                line: i,
                id: `heading-${idx}-${slug || 'section'}`
            });
            idx++;
        }
    }
    return headings;
}
function extractExcerpt(content, title) {
    const lines = content.split('\n');
    const normalizedTitle = title?.trim().toLowerCase();
    for (const raw of lines){
        const trimmed = raw.trim();
        if (!trimmed) continue;
        if (trimmed.startsWith('```') || trimmed === '---' || trimmed === '***') continue;
        const stripped = trimmed.replace(/^#{1,6}\s+/, '').replace(/^[-*+]\s+\[[ xX]\]\s+/, '').replace(/^[-*+]\s+/, '').replace(/^\d+\.\s+/, '').replace(/^>\s*/, '').replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_~`]+/g, '').trim();
        if (!stripped) continue;
        if (normalizedTitle && stripped.toLowerCase() === normalizedTitle) continue;
        return stripped;
    }
    return 'Empty note';
}
function countWords(content) {
    const trimmed = content.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
}
function wrapSelection(value, start, end, prefix, suffix, placeholder) {
    const selected = value.slice(start, end);
    if (start >= prefix.length && value.slice(start - prefix.length, start) === prefix && value.slice(end, end + suffix.length) === suffix) {
        const next = value.slice(0, start - prefix.length) + selected + value.slice(end + suffix.length);
        return {
            value: next,
            selectionStart: start - prefix.length,
            selectionEnd: end - prefix.length
        };
    }
    const insert = selected || placeholder;
    const next = value.slice(0, start) + prefix + insert + suffix + value.slice(end);
    return {
        value: next,
        selectionStart: start + prefix.length,
        selectionEnd: start + prefix.length + insert.length
    };
}
function prefixSelectedLines(value, start, end, transform) {
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const lineEndRaw = value.indexOf('\n', end);
    const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
    const block = value.slice(lineStart, lineEnd);
    const lines = block.split('\n');
    const nextBlock = lines.map((line, i)=>transform(line, i)).join('\n');
    const next = value.slice(0, lineStart) + nextBlock + value.slice(lineEnd);
    return {
        value: next,
        selectionStart: lineStart,
        selectionEnd: lineStart + nextBlock.length
    };
}
function applyMarkdownFormat(value, start, end, action) {
    switch(action){
        case 'bold':
            return wrapSelection(value, start, end, '**', '**', 'bold text');
        case 'italic':
            return wrapSelection(value, start, end, '*', '*', 'italic text');
        case 'strikethrough':
            return wrapSelection(value, start, end, '~~', '~~', 'strikethrough');
        case 'code':
            {
                const selected = value.slice(start, end);
                if (selected.includes('\n')) {
                    return wrapSelection(value, start, end, '```\n', '\n```', 'code');
                }
                return wrapSelection(value, start, end, '`', '`', 'code');
            }
        case 'heading-1':
        case 'heading-2':
        case 'heading-3':
        case 'heading-4':
            {
                const level = Number(action.split('-')[1]);
                const prefix = '#'.repeat(level) + ' ';
                return prefixSelectedLines(value, start, end, (line)=>{
                    const cleaned = line.replace(/^#{1,6}\s+/, '');
                    return prefix + cleaned;
                });
            }
        case 'heading-remove':
            return prefixSelectedLines(value, start, end, (line)=>line.replace(/^#{1,6}\s+/, ''));
        case 'unordered-list':
            return prefixSelectedLines(value, start, end, (line)=>{
                if (/^\s*[-*+]\s+(?!\[[ xX]\])/.test(line)) {
                    return line.replace(/^(\s*)[-*+]\s+/, '$1');
                }
                return `- ${line.replace(/^(\s*)(\d+\.\s+|[-*+]\s+\[[ xX]\]\s+)/, '$1')}`;
            });
        case 'ordered-list':
            return prefixSelectedLines(value, start, end, (line, idx)=>{
                if (/^\s*\d+\.\s+/.test(line)) {
                    return line.replace(/^(\s*)\d+\.\s+/, '$1');
                }
                return `${idx + 1}. ${line.replace(/^(\s*)([-*+]\s+\[[ xX]\]\s+|[-*+]\s+)/, '$1')}`;
            });
        case 'checkbox':
            return prefixSelectedLines(value, start, end, (line)=>{
                if (/^\s*[-*+]\s+\[[ xX]\]\s+/.test(line)) {
                    return line.replace(/^(\s*)[-*+]\s+\[[ xX]\]\s+/, '$1');
                }
                return `- [ ] ${line.replace(/^(\s*)(\d+\.\s+|[-*+]\s+)/, '$1')}`;
            });
        case 'quote':
            return prefixSelectedLines(value, start, end, (line)=>{
                if (/^\s*>\s?/.test(line)) {
                    return line.replace(/^(\s*)>\s?/, '$1');
                }
                return `> ${line}`;
            });
        case 'horizontal-rule':
            {
                const before = value.slice(0, start);
                const after = value.slice(end);
                const leading = before.endsWith('\n\n') || before === '' ? '' : before.endsWith('\n') ? '\n' : '\n\n';
                const trailing = after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
                const hr = `${leading}---${trailing}`;
                return {
                    value: before + hr + after,
                    selectionStart: before.length + hr.length,
                    selectionEnd: before.length + hr.length
                };
            }
    }
}
function insertTextAtSelection(value, start, end, snippet) {
    const next = value.slice(0, start) + snippet + value.slice(end);
    const pos = start + snippet.length;
    return {
        value: next,
        selectionStart: pos,
        selectionEnd: pos
    };
}
function buildMarkdownTable(rows, cols) {
    const safeRows = Math.max(2, rows);
    const safeCols = Math.max(1, cols);
    const header = `| ${Array.from({
        length: safeCols
    }, (_, i)=>`Column ${i + 1}`).join(' | ')} |`;
    const sep = `| ${Array.from({
        length: safeCols
    }, ()=>'---').join(' | ')} |`;
    const body = Array.from({
        length: safeRows - 1
    }, ()=>`| ${Array.from({
            length: safeCols
        }, ()=>'   ').join(' | ')} |`).join('\n');
    return `\n${header}\n${sep}\n${body}\n`;
}
function handleSmartEnter(value, start, end) {
    if (start !== end) return null;
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const currentLine = value.slice(lineStart, start);
    const taskMatch = currentLine.match(/^(\s*[-*+]\s+\[)[ xX](\]\s+)(.*)$/);
    if (taskMatch) {
        if (!taskMatch[3].trim()) {
            const next = value.slice(0, lineStart) + value.slice(start);
            return {
                value: next,
                selectionStart: lineStart,
                selectionEnd: lineStart
            };
        }
        const insert = `\n${taskMatch[1]} ${taskMatch[2]}`;
        const next = value.slice(0, start) + insert + value.slice(end);
        const pos = start + insert.length;
        return {
            value: next,
            selectionStart: pos,
            selectionEnd: pos
        };
    }
    const ulMatch = currentLine.match(/^(\s*[-*+]\s+)(.*)$/);
    if (ulMatch) {
        if (!ulMatch[2].trim()) {
            const next = value.slice(0, lineStart) + value.slice(start);
            return {
                value: next,
                selectionStart: lineStart,
                selectionEnd: lineStart
            };
        }
        const insert = `\n${ulMatch[1]}`;
        const next = value.slice(0, start) + insert + value.slice(end);
        const pos = start + insert.length;
        return {
            value: next,
            selectionStart: pos,
            selectionEnd: pos
        };
    }
    const olMatch = currentLine.match(/^(\s*)(\d+)(\.\s+)(.*)$/);
    if (olMatch) {
        if (!olMatch[4].trim()) {
            const next = value.slice(0, lineStart) + value.slice(start);
            return {
                value: next,
                selectionStart: lineStart,
                selectionEnd: lineStart
            };
        }
        const nextNum = parseInt(olMatch[2], 10) + 1;
        const insert = `\n${olMatch[1]}${nextNum}${olMatch[3]}`;
        const next = value.slice(0, start) + insert + value.slice(end);
        const pos = start + insert.length;
        return {
            value: next,
            selectionStart: pos,
            selectionEnd: pos
        };
    }
    return null;
}

return {toggleCheckboxInMarkdown,extractOutline,extractExcerpt,countWords,applyMarkdownFormat,insertTextAtSelection,buildMarkdownTable,handleSmartEnter}
} )()

export const Calc=(()=>{
function colIndexToLetter(index) {
    let result = '';
    let n = index;
    while(n >= 0){
        result = String.fromCharCode(n % 26 + 65) + result;
        n = Math.floor(n / 26) - 1;
    }
    return result;
}
function colLetterToIndex(letters) {
    let result = 0;
    const upper = letters.toUpperCase();
    for(let i = 0; i < upper.length; i++){
        result = result * 26 + (upper.charCodeAt(i) - 64);
    }
    return result - 1;
}
function cellKey(col, row) {
    return `${colIndexToLetter(col)}${row + 1}`;
}
function parseCellKey(key) {
    const m = key.replace(/\$/g, '').trim().toUpperCase().match(/^([A-Z]+)(\d+)$/);
    if (!m) return null;
    const col = colLetterToIndex(m[1]);
    const row = parseInt(m[2], 10) - 1;
    if (row < 0 || col < 0) return null;
    return {
        col,
        row
    };
}
function expandRange(startRef, endRef) {
    const s = parseCellKey(startRef);
    const e = parseCellKey(endRef);
    if (!s || !e) return [];
    const minR = Math.min(s.row, e.row);
    const maxR = Math.max(s.row, e.row);
    const minC = Math.min(s.col, e.col);
    const maxC = Math.max(s.col, e.col);
    const keys = [];
    if ((maxR - minR + 1) * (maxC - minC + 1) > 2500) return keys;
    for(let r = minR; r <= maxR; r++){
        for(let c = minC; c <= maxC; c++){
            keys.push(cellKey(c, r));
        }
    }
    return keys;
}
function tokenize(input) {
    const tokens = [];
    let i = 0;
    while(i < input.length){
        const ch = input[i];
        if (/\s/.test(ch)) {
            i++;
            continue;
        }
        if (ch === '"') {
            let str = '';
            i++;
            while(i < input.length && input[i] !== '"'){
                str += input[i++];
            }
            i++;
            tokens.push({
                type: 'string',
                value: str
            });
            continue;
        }
        if (/[0-9]/.test(ch) || ch === '.' && /[0-9]/.test(input[i + 1] || '')) {
            let num = '';
            while(i < input.length && /[0-9.]/.test(input[i])){
                num += input[i++];
            }
            tokens.push({
                type: 'number',
                value: num
            });
            continue;
        }
        if (/[A-Za-z_$]/.test(ch)) {
            let id = '';
            while(i < input.length && /[A-Za-z0-9_$]/.test(input[i])){
                id += input[i++];
            }
            tokens.push({
                type: 'ident',
                value: id
            });
            continue;
        }
        if (ch === '(') {
            tokens.push({
                type: 'lparen',
                value: ch
            });
            i++;
            continue;
        }
        if (ch === ')') {
            tokens.push({
                type: 'rparen',
                value: ch
            });
            i++;
            continue;
        }
        if (ch === ',') {
            tokens.push({
                type: 'comma',
                value: ch
            });
            i++;
            continue;
        }
        if (ch === ':') {
            tokens.push({
                type: 'colon',
                value: ch
            });
            i++;
            continue;
        }
        const two = input.slice(i, i + 2);
        if (two === '<=' || two === '>=' || two === '<>' || two === '!=') {
            tokens.push({
                type: 'op',
                value: two
            });
            i += 2;
            continue;
        }
        if ('+-*/^=<>'.includes(ch)) {
            tokens.push({
                type: 'op',
                value: ch
            });
            i++;
            continue;
        }
        throw new Error('#ERROR!');
    }
    return tokens;
}
function toNumber(v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const trimmed = String(v).trim();
    if (trimmed === '') return 0;
    const cleaned = trimmed.replace(/[$,\s%]/g, '');
    const n = Number(cleaned);
    if (Number.isNaN(n)) return NaN;
    return trimmed.endsWith('%') ? n / 100 : n;
}
function collectNumericValues(args) {
    const out = [];
    for (const a of args){
        if (Array.isArray(a)) {
            for (const item of a){
                if (typeof item === 'number' && Number.isFinite(item)) {
                    out.push(item);
                } else if (typeof item === 'string' && item.trim() !== '') {
                    const n = toNumber(item);
                    if (Number.isFinite(n)) out.push(n);
                }
            }
        } else if (typeof a === 'number' && Number.isFinite(a)) {
            out.push(a);
        } else if (typeof a === 'string' && a.trim() !== '') {
            const n = toNumber(a);
            if (Number.isFinite(n)) out.push(n);
        }
    }
    return out;
}
function flattenArgs(args) {
    const out = [];
    for (const a of args){
        if (Array.isArray(a)) out.push(...a);
        else out.push(a);
    }
    return out;
}
function callFunction(rawName, args) {
    const name = rawName.toUpperCase();
    const nums = collectNumericValues(args);
    switch(name){
        case 'SUM':
            return nums.reduce((acc, n)=>acc + n, 0);
        case 'AVERAGE':
        case 'AVG':
            return nums.length === 0 ? 0 : nums.reduce((acc, n)=>acc + n, 0) / nums.length;
        case 'MIN':
            return nums.length === 0 ? 0 : Math.min(...nums);
        case 'MAX':
            return nums.length === 0 ? 0 : Math.max(...nums);
        case 'COUNT':
            return nums.length;
        case 'COUNTA':
            return flattenArgs(args).filter((v)=>String(v).trim() !== '').length;
        case 'PRODUCT':
            return nums.length === 0 ? 0 : nums.reduce((acc, n)=>acc * n, 1);
        case 'MEDIAN':
            {
                if (nums.length === 0) return 0;
                const sorted = [
                    ...nums
                ].sort((a, b)=>a - b);
                const mid = Math.floor(sorted.length / 2);
                return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
            }
        case 'ABS':
            {
                const v = toNumber(flattenArgs(args)[0] ?? 0);
                return Number.isNaN(v) ? '#VALUE!' : Math.abs(v);
            }
        case 'ROUND':
            {
                const flat = flattenArgs(args);
                const v = toNumber(flat[0] ?? 0);
                const d = Math.max(0, Math.round(toNumber(flat[1] ?? 0)));
                if (Number.isNaN(v)) return '#VALUE!';
                const factor = Math.pow(10, d);
                return Math.round(v * factor) / factor;
            }
        case 'SQRT':
            {
                const v = toNumber(flattenArgs(args)[0] ?? 0);
                if (Number.isNaN(v) || v < 0) return '#NUM!';
                return Math.sqrt(v);
            }
        case 'POWER':
            {
                const flat = flattenArgs(args);
                const a = toNumber(flat[0] ?? 0);
                const b = toNumber(flat[1] ?? 1);
                return Math.pow(a, b);
            }
        case 'IF':
            {
                const cond = flattenArgs(args.slice(0, 1))[0];
                const isTruthy = typeof cond === 'boolean' ? cond : typeof cond === 'number' ? cond !== 0 : String(cond).trim() !== '' && String(cond).toUpperCase() !== 'FALSE';
                const chosen = isTruthy ? args[1] : args[2];
                if (chosen === undefined) return isTruthy ? true : false;
                return Array.isArray(chosen) ? chosen[0] ?? '' : chosen;
            }
        case 'CONCAT':
        case 'CONCATENATE':
            return flattenArgs(args).map(String).join('');
        case 'UPPER':
            return String(flattenArgs(args)[0] ?? '').toUpperCase();
        case 'LOWER':
            return String(flattenArgs(args)[0] ?? '').toLowerCase();
        case 'LEN':
            return String(flattenArgs(args)[0] ?? '').length;
        case 'SUMIF':
            {
                const range = Array.isArray(args[0]) ? args[0] : [
                    args[0] ?? ''
                ];
                const criteria = String(flattenArgs(args.slice(1, 2))[0] ?? '');
                const sumRange = args[2] !== undefined ? Array.isArray(args[2]) ? args[2] : [
                    args[2]
                ] : range;
                let total = 0;
                for(let i = 0; i < range.length; i++){
                    const val = range[i];
                    let match = false;
                    const m = criteria.match(/^(>=|<=|<>|!=|>|<|=)(.+)$/);
                    if (m) {
                        const op = m[1];
                        const targetNum = toNumber(m[2]);
                        const valNum = toNumber(val);
                        if (!Number.isNaN(targetNum) && !Number.isNaN(valNum)) {
                            if (op === '>') match = valNum > targetNum;
                            else if (op === '>=') match = valNum >= targetNum;
                            else if (op === '<') match = valNum < targetNum;
                            else if (op === '<=') match = valNum <= targetNum;
                            else if (op === '=') match = valNum === targetNum;
                            else match = valNum !== targetNum;
                        } else {
                            if (op === '=') match = String(val).toLowerCase() === m[2].toLowerCase();
                            else if (op === '<>' || op === '!=') match = String(val).toLowerCase() !== m[2].toLowerCase();
                        }
                    } else {
                        match = String(val).toLowerCase() === criteria.toLowerCase();
                    }
                    if (match) {
                        const n = toNumber(sumRange[i] ?? 0);
                        if (Number.isFinite(n)) total += n;
                    }
                }
                return total;
            }
        default:
            throw new Error('#NAME?');
    }
}
function evaluateCell(key, cells, visiting = new Set(), cache = new Map()) {
    const normKey = key.replace(/\$/g, '').toUpperCase();
    if (cache.has(normKey)) return cache.get(normKey);
    if (visiting.has(normKey)) return '#CIRC!';
    const cell = cells[normKey];
    if (!cell || cell.value === undefined || cell.value === '') {
        cache.set(normKey, '');
        return '';
    }
    const raw = cell.value;
    if (!raw.startsWith('=')) {
        const trimmed = raw.trim();
        if (trimmed !== '' && !Number.isNaN(Number(trimmed.replace(/,/g, '')))) {
            const n = Number(trimmed.replace(/,/g, ''));
            cache.set(normKey, n);
            return n;
        }
        cache.set(normKey, raw);
        return raw;
    }
    visiting.add(normKey);
    try {
        const expr = raw.slice(1).trim();
        if (!expr) return '';
        const tokens = tokenize(expr);
        let pos = 0;
        const peek = ()=>tokens[pos];
        const consume = ()=>tokens[pos++];
        const parseArg = ()=>{
            if (tokens[pos]?.type === 'ident' && tokens[pos + 1]?.type === 'colon' && tokens[pos + 2]?.type === 'ident') {
                const start = consume().value;
                consume();
                const end = consume().value;
                const keys = expandRange(start, end);
                return keys.map((k)=>evaluateCell(k, cells, new Set(visiting), cache));
            }
            return parseComparison();
        };
        const parseComparison = ()=>{
            let left = parseAdditive();
            while(peek()?.type === 'op' && [
                '=',
                '<>',
                '!=',
                '<',
                '<=',
                '>',
                '>='
            ].includes(peek().value)){
                const op = consume().value;
                const right = parseAdditive();
                const ln = toNumber(left);
                const rn = toNumber(right);
                const bothNum = !Number.isNaN(ln) && !Number.isNaN(rn) && typeof left !== 'boolean' && typeof right !== 'boolean';
                if (op === '=') left = bothNum ? ln === rn : String(left) === String(right);
                else if (op === '<>' || op === '!=') left = bothNum ? ln !== rn : String(left) !== String(right);
                else if (op === '<') left = bothNum ? ln < rn : String(left) < String(right);
                else if (op === '<=') left = bothNum ? ln <= rn : String(left) <= String(right);
                else if (op === '>') left = bothNum ? ln > rn : String(left) > String(right);
                else if (op === '>=') left = bothNum ? ln >= rn : String(left) >= String(right);
            }
            return left;
        };
        const parseAdditive = ()=>{
            let left = parseMultiplicative();
            while(peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')){
                const op = consume().value;
                const right = parseMultiplicative();
                const ln = toNumber(left);
                const rn = toNumber(right);
                if (Number.isNaN(ln) || Number.isNaN(rn)) {
                    throw new Error('#VALUE!');
                }
                left = op === '+' ? ln + rn : ln - rn;
            }
            return left;
        };
        const parseMultiplicative = ()=>{
            let left = parsePower();
            while(peek()?.type === 'op' && (peek().value === '*' || peek().value === '/')){
                const op = consume().value;
                const right = parsePower();
                const ln = toNumber(left);
                const rn = toNumber(right);
                if (Number.isNaN(ln) || Number.isNaN(rn)) {
                    throw new Error('#VALUE!');
                }
                if (op === '/') {
                    if (rn === 0) throw new Error('#DIV/0!');
                    left = ln / rn;
                } else {
                    left = ln * rn;
                }
            }
            return left;
        };
        const parsePower = ()=>{
            let left = parseUnary();
            while(peek()?.type === 'op' && peek().value === '^'){
                consume();
                const right = parseUnary();
                const ln = toNumber(left);
                const rn = toNumber(right);
                if (Number.isNaN(ln) || Number.isNaN(rn)) throw new Error('#VALUE!');
                left = Math.pow(ln, rn);
            }
            return left;
        };
        const parseUnary = ()=>{
            if (peek()?.type === 'op' && (peek().value === '-' || peek().value === '+')) {
                const op = consume().value;
                const val = parseUnary();
                const n = toNumber(val);
                if (Number.isNaN(n)) throw new Error('#VALUE!');
                return op === '-' ? -n : n;
            }
            return parsePrimary();
        };
        const parsePrimary = ()=>{
            const tok = peek();
            if (!tok) throw new Error('#ERROR!');
            if (tok.type === 'number') {
                consume();
                return Number(tok.value);
            }
            if (tok.type === 'string') {
                consume();
                return tok.value;
            }
            if (tok.type === 'lparen') {
                consume();
                const val = parseComparison();
                if (peek()?.type === 'rparen') consume();
                return val;
            }
            if (tok.type === 'ident') {
                consume();
                const upper = tok.value.toUpperCase();
                if (peek()?.type === 'lparen') {
                    consume();
                    const args = [];
                    if (peek()?.type !== 'rparen') {
                        args.push(parseArg());
                        while(peek()?.type === 'comma'){
                            consume();
                            args.push(parseArg());
                        }
                    }
                    if (peek()?.type === 'rparen') consume();
                    return callFunction(upper, args);
                }
                if (upper === 'TRUE') return true;
                if (upper === 'FALSE') return false;
                if (parseCellKey(tok.value)) {
                    return evaluateCell(tok.value, cells, new Set(visiting), cache);
                }
                throw new Error('#NAME?');
            }
            throw new Error('#ERROR!');
        };
        const result = parseComparison();
        cache.set(normKey, result);
        return result;
    } catch (err) {
        const msg = err instanceof Error && err.message.startsWith('#') ? err.message : '#ERROR!';
        cache.set(normKey, msg);
        return msg;
    } finally{
        visiting.delete(normKey);
    }
}
function formatCellValue(value, style) {
    if (typeof value === 'string') return value;
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    if (!Number.isFinite(value)) return '#NUM!';
    const fmt = style?.format ?? 'general';
    const decimals = style?.decimals;
    switch(fmt){
        case 'currency':
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: decimals ?? 0,
                maximumFractionDigits: decimals ?? 2
            }).format(value);
        case 'percent':
            return `${(value * 100).toFixed(decimals ?? 1)}%`;
        case 'decimal':
            return new Intl.NumberFormat('en-US', {
                minimumFractionDigits: decimals ?? 2,
                maximumFractionDigits: decimals ?? 2
            }).format(value);
        case 'integer':
            return new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 0
            }).format(Math.round(value));
        default:
            {
                if (decimals !== undefined) {
                    return new Intl.NumberFormat('en-US', {
                        minimumFractionDigits: decimals,
                        maximumFractionDigits: decimals
                    }).format(value);
                }
                if (Number.isInteger(value)) {
                    return value.toLocaleString('en-US');
                }
                return Number(value.toFixed(4)).toLocaleString('en-US', {
                    maximumFractionDigits: 4
                });
            }
    }
}
function computeRangeStats(keys, cells) {
    const cache = new Map();
    const numericValues = [];
    let nonEmptyCount = 0;
    for (const k of keys){
        const val = evaluateCell(k, cells, new Set(), cache);
        if (String(val).trim() !== '') {
            nonEmptyCount++;
        }
        if (typeof val === 'number' && Number.isFinite(val)) {
            numericValues.push(val);
        }
    }
    const sum = numericValues.reduce((a, b)=>a + b, 0);
    return {
        count: nonEmptyCount,
        numericCount: numericValues.length,
        sum,
        avg: numericValues.length > 0 ? sum / numericValues.length : 0,
        min: numericValues.length > 0 ? Math.min(...numericValues) : 0,
        max: numericValues.length > 0 ? Math.max(...numericValues) : 0
    };
}

return {colIndexToLetter,colLetterToIndex,cellKey,parseCellKey,expandRange,evaluateCell,formatCellValue,computeRangeStats}
} )()

export const Photo=(()=>{
function formatBytes(bytes) {
    if (bytes === null || Number.isNaN(bytes) || bytes < 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    const units = [
        'KB',
        'MB',
        'GB'
    ];
    let value = bytes / 1024;
    let unitIndex = 0;
    while(value >= 1024 && unitIndex < units.length - 1){
        value /= 1024;
        unitIndex += 1;
    }
    return `${value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[unitIndex]}`;
}
function formatMegapixels(width, height) {
    if (!width || !height) return '—';
    const mp = width * height / 1_000_000;
    return `${mp >= 1 ? mp.toFixed(1) : mp.toFixed(2)} MP`;
}
function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while(y){
        const t = y;
        y = x % y;
        x = t;
    }
    return x || 1;
}
function formatAspectRatio(width, height) {
    if (!width || !height) return '—';
    const ratio = width / height;
    const known = [
        [
            '1:1',
            1
        ],
        [
            '5:4',
            5 / 4
        ],
        [
            '4:3',
            4 / 3
        ],
        [
            '3:2',
            3 / 2
        ],
        [
            '16:10',
            16 / 10
        ],
        [
            '16:9',
            16 / 9
        ],
        [
            '21:9',
            21 / 9
        ],
        [
            '4:5',
            4 / 5
        ],
        [
            '3:4',
            3 / 4
        ],
        [
            '2:3',
            2 / 3
        ],
        [
            '9:16',
            9 / 16
        ]
    ];
    for (const [label, target] of known){
        if (Math.abs(ratio - target) < 0.025) return label;
    }
    const divisor = gcd(width, height);
    const w = width / divisor;
    const h = height / divisor;
    if (w <= 32 && h <= 32) return `${w}:${h}`;
    return `${ratio.toFixed(2)}:1`;
}
function formatDate(timestamp) {
    if (!timestamp) return '—';
    try {
        return new Intl.DateTimeFormat(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(timestamp));
    } catch  {
        return new Date(timestamp).toLocaleString();
    }
}
function inferFormatLabel(mimeType, filename) {
    const lower = mimeType.toLowerCase();
    if (lower.includes('jpeg') || lower.includes('jpg')) return 'JPEG Image';
    if (lower.includes('png')) return 'PNG Image';
    if (lower.includes('webp')) return 'WebP Image';
    if (lower.includes('gif')) return 'GIF Image';
    if (lower.includes('svg')) return 'SVG Vector Graphic';
    if (lower.includes('avif')) return 'AVIF Image';
    if (lower.includes('heic') || lower.includes('heif')) return 'HEIF Image';
    if (lower.includes('bmp')) return 'BMP Image';
    if (lower.includes('tiff')) return 'TIFF Image';
    if (lower.includes('icon')) return 'ICO Icon';
    const ext = filename.split('.').pop()?.toUpperCase();
    return ext ? `${ext} Image` : 'Image';
}
const ORIENTATION_LABELS = {
    1: 'Normal (0°)',
    2: 'Flipped horizontally',
    3: 'Rotated 180°',
    4: 'Flipped vertically',
    5: 'Transposed',
    6: 'Rotated 90° CW',
    7: 'Transversed',
    8: 'Rotated 90° CCW'
};
function readAscii(view, offset, length) {
    let out = '';
    for(let i = 0; i < length; i += 1){
        if (offset + i >= view.byteLength) break;
        const code = view.getUint8(offset + i);
        if (code === 0) break;
        out += String.fromCharCode(code);
    }
    return out.trim();
}
function formatExifRationalExposure(num, den) {
    if (!den || !num) return '';
    const seconds = num / den;
    if (seconds >= 1) return `${seconds % 1 === 0 ? seconds.toFixed(0) : seconds.toFixed(1)} s`;
    const recip = Math.round(den / num);
    return recip > 0 ? `1/${recip} s` : `${seconds.toFixed(3)} s`;
}
function readTagValue(view, tiffStart, entryOffset, littleEndian) {
    const type = view.getUint16(entryOffset + 2, littleEndian);
    const count = view.getUint32(entryOffset + 4, littleEndian);
    const valueOffsetField = entryOffset + 8;
    if (type === 2) {
        const dataOffset = count <= 4 ? valueOffsetField : tiffStart + view.getUint32(valueOffsetField, littleEndian);
        if (dataOffset < 0 || dataOffset + count > view.byteLength) return null;
        return readAscii(view, dataOffset, count);
    }
    if (type === 3) {
        return view.getUint16(valueOffsetField, littleEndian);
    }
    if (type === 4) {
        return view.getUint32(valueOffsetField, littleEndian);
    }
    if (type === 5) {
        const dataOffset = tiffStart + view.getUint32(valueOffsetField, littleEndian);
        if (dataOffset + 8 > view.byteLength) return null;
        const num = view.getUint32(dataOffset, littleEndian);
        const den = view.getUint32(dataOffset + 4, littleEndian);
        if (!den) return null;
        return `${num}/${den}`;
    }
    return null;
}
function parseIfd(view, tiffStart, ifdOffset, littleEndian) {
    const tags = new Map();
    const absolute = tiffStart + ifdOffset;
    if (absolute + 2 > view.byteLength) return tags;
    const entryCount = view.getUint16(absolute, littleEndian);
    for(let i = 0; i < entryCount; i += 1){
        const entryOffset = absolute + 2 + i * 12;
        if (entryOffset + 12 > view.byteLength) break;
        const tag = view.getUint16(entryOffset, littleEndian);
        const value = readTagValue(view, tiffStart, entryOffset, littleEndian);
        if (value !== null) tags.set(tag, value);
    }
    return tags;
}
function parseRationalPair(raw) {
    if (typeof raw !== 'string') return null;
    const parts = raw.split('/');
    if (parts.length !== 2) return null;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return [
        num,
        den
    ];
}
function formatExifDate(raw) {
    const match = raw.match(/^(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (!match) return raw;
    const [, year, month, day, hour, minute] = match;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
    if (Number.isNaN(parsed.getTime())) return raw;
    return formatDate(parsed.getTime());
}
async function parseExifFromBuffer(buffer) {
    const result = {};
    if (buffer.byteLength < 12) return result;
    const view = new DataView(buffer);
    if (view.getUint16(0, false) !== 0xffd8) {
        return result;
    }
    let offset = 2;
    while(offset + 4 < view.byteLength){
        const marker = view.getUint16(offset, false);
        if ((marker & 0xff00) !== 0xff00) break;
        if (marker === 0xffda || marker === 0xffd9) break;
        const segmentLength = view.getUint16(offset + 2, false);
        if (segmentLength < 2) break;
        if (marker === 0xffe1) {
            const header = readAscii(view, offset + 4, 6);
            if (header === 'Exif') {
                const tiffStart = offset + 10;
                if (tiffStart + 8 > view.byteLength) break;
                const endianMark = view.getUint16(tiffStart, false);
                const littleEndian = endianMark === 0x4949;
                if (!littleEndian && endianMark !== 0x4d4d) break;
                const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
                const ifd0 = parseIfd(view, tiffStart, firstIfdOffset, littleEndian);
                const make = ifd0.get(0x010f);
                const model = ifd0.get(0x0110);
                const software = ifd0.get(0x0131);
                const orientation = ifd0.get(0x0112);
                if (typeof make === 'string' && make) result.cameraMake = make;
                if (typeof model === 'string' && model) result.cameraModel = model;
                if (typeof software === 'string' && software) result.software = software;
                if (typeof orientation === 'number' && ORIENTATION_LABELS[orientation]) {
                    result.orientation = ORIENTATION_LABELS[orientation];
                }
                const exifPointer = ifd0.get(0x8769);
                if (typeof exifPointer === 'number') {
                    const exifIfd = parseIfd(view, tiffStart, exifPointer, littleEndian);
                    const exposureRaw = parseRationalPair(exifIfd.get(0x829a));
                    const fNumberRaw = parseRationalPair(exifIfd.get(0x829d));
                    const focalRaw = parseRationalPair(exifIfd.get(0x920a));
                    const iso = exifIfd.get(0x8827);
                    const dateOriginal = exifIfd.get(0x9003) ?? ifd0.get(0x0132);
                    const lens = exifIfd.get(0xa434);
                    const colorSpace = exifIfd.get(0xa001);
                    if (exposureRaw) {
                        result.exposureTime = formatExifRationalExposure(exposureRaw[0], exposureRaw[1]);
                    }
                    if (fNumberRaw) {
                        const fVal = fNumberRaw[0] / fNumberRaw[1];
                        result.aperture = `f/${fVal % 1 === 0 ? fVal.toFixed(0) : fVal.toFixed(1)}`;
                    }
                    if (focalRaw) {
                        const fl = focalRaw[0] / focalRaw[1];
                        result.focalLength = `${fl % 1 === 0 ? fl.toFixed(0) : fl.toFixed(1)} mm`;
                    }
                    if (typeof iso === 'number' && iso > 0) {
                        result.iso = `ISO ${iso}`;
                    }
                    if (typeof dateOriginal === 'string' && dateOriginal) {
                        result.dateTaken = formatExifDate(dateOriginal);
                    }
                    if (typeof lens === 'string' && lens) {
                        result.lensModel = lens;
                    }
                    if (typeof colorSpace === 'number') {
                        if (colorSpace === 1) result.colorSpace = 'sRGB';
                        else if (colorSpace === 65535) result.colorSpace = 'Uncalibrated';
                    }
                }
                break;
            }
        }
        offset += 2 + segmentLength;
    }
    return result;
}
function loadHtmlImage(src) {
    return new Promise((resolve, reject)=>{
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = ()=>resolve(img);
        img.onerror = ()=>reject(new Error('Could not decode image'));
        img.src = src;
    });
}
function normalizeDegrees(deg) {
    return (deg % 360 + 360) % 360;
}
async function renderEditedImage(params) {
    const { src, rotation, flipX, flipY, crop, preferredMime } = params;
    const img = await loadHtmlImage(src);
    const normRot = normalizeDegrees(rotation);
    const swapAxes = normRot === 90 || normRot === 270;
    const rotatedW = swapAxes ? img.naturalHeight : img.naturalWidth;
    const rotatedH = swapAxes ? img.naturalWidth : img.naturalHeight;
    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = rotatedW;
    baseCanvas.height = rotatedH;
    const baseCtx = baseCanvas.getContext('2d');
    if (!baseCtx) throw new Error('Canvas 2D context unavailable');
    baseCtx.save();
    baseCtx.translate(rotatedW / 2, rotatedH / 2);
    baseCtx.rotate(normRot * Math.PI / 180);
    baseCtx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    baseCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    baseCtx.restore();
    const cropRect = crop ?? {
        x: 0,
        y: 0,
        width: 1,
        height: 1
    };
    const sx = Math.max(0, Math.round(cropRect.x * rotatedW));
    const sy = Math.max(0, Math.round(cropRect.y * rotatedH));
    const sw = Math.max(1, Math.min(rotatedW - sx, Math.round(cropRect.width * rotatedW)));
    const sh = Math.max(1, Math.min(rotatedH - sy, Math.round(cropRect.height * rotatedH)));
    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = sw;
    outputCanvas.height = sh;
    const outCtx = outputCanvas.getContext('2d');
    if (!outCtx) throw new Error('Canvas 2D context unavailable');
    outCtx.drawImage(baseCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const mimeType = preferredMime === 'image/png' || preferredMime === 'image/webp' || preferredMime === 'image/jpeg' ? preferredMime : 'image/png';
    const quality = mimeType === 'image/png' ? undefined : 0.94;
    const blob = await new Promise((resolve, reject)=>{
        outputCanvas.toBlob((b)=>{
            if (b) resolve(b);
            else reject(new Error('Failed to encode edited image'));
        }, mimeType, quality);
    });
    const dataUrl = URL.createObjectURL(blob);
    return {
        blob,
        dataUrl,
        width: sw,
        height: sh,
        mimeType
    };
}
async function copyImageToClipboard(src) {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        return 'unsupported';
    }
    const img = await loadHtmlImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'unsupported';
    ctx.drawImage(img, 0, 0);
    const pngBlob = await new Promise((resolve)=>canvas.toBlob((b)=>resolve(b), 'image/png'));
    if (!pngBlob) return 'unsupported';
    await navigator.clipboard.write([
        new ClipboardItem({
            'image/png': pngBlob
        })
    ]);
    return 'image';
}
function triggerDownload(url, filename) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

return {formatBytes,formatMegapixels,formatAspectRatio,formatDate,inferFormatLabel,parseExifFromBuffer,renderEditedImage,copyImageToClipboard,triggerDownload}
} )()

export const Movie=(()=>{
function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const total = Math.floor(seconds);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor(total % 3600 / 60);
    const secs = total % 60;
    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${minutes}:${String(secs).padStart(2, '0')}`;
}
function formatTimeRemaining(current, duration) {
    const remaining = Math.max(0, duration - current);
    return `-${formatTime(remaining)}`;
}
function parseTimestamp(raw) {
    const cleaned = raw.trim().replace(',', '.');
    const parts = cleaned.split(':').map((p)=>Number.parseFloat(p));
    if (parts.some((n)=>Number.isNaN(n))) return 0;
    if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
    }
    return parts[0] ?? 0;
}
function parseSubtitleFile(content) {
    const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/^WEBVTT.*?\n\n?/i, '');
    const blocks = normalized.split(/\n{2,}/);
    const cues = [];
    for (const block of blocks){
        const lines = block.split('\n').map((l)=>l.trim()).filter(Boolean);
        if (lines.length === 0) continue;
        let timeLineIndex = -1;
        for(let i = 0; i < Math.min(2, lines.length); i++){
            if (lines[i].includes('-->')) {
                timeLineIndex = i;
                break;
            }
        }
        if (timeLineIndex === -1) continue;
        const timeParts = lines[timeLineIndex].split('-->');
        if (timeParts.length < 2) continue;
        const start = parseTimestamp(timeParts[0].trim().split(' ')[0]);
        const end = parseTimestamp(timeParts[1].trim().split(' ')[0]);
        const text = lines.slice(timeLineIndex + 1).join('\n').replace(/<[^>]+>/g, '').trim();
        if (text && end > start) {
            cues.push({
                start,
                end,
                text
            });
        }
    }
    return cues.sort((a, b)=>a.start - b.start);
}
function findActiveCue(cues, currentTime) {
    for(let i = 0; i < cues.length; i++){
        const cue = cues[i];
        if (currentTime >= cue.start && currentTime <= cue.end) {
            return cue;
        }
    }
    return null;
}
function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

return {formatTime,formatTimeRemaining,parseSubtitleFile,findActiveCue,formatFileSize}
} )()

export const Sky=(()=>{
function describeWeatherCode(code, isDay = true) {
    switch(code){
        case 0:
            return {
                label: 'Clear sky',
                kind: isDay ? 'clear-day' : 'clear-night'
            };
        case 1:
            return {
                label: 'Mainly clear',
                kind: isDay ? 'clear-day' : 'clear-night'
            };
        case 2:
            return {
                label: 'Partly cloudy',
                kind: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night'
            };
        case 3:
            return {
                label: 'Overcast',
                kind: 'overcast'
            };
        case 45:
        case 48:
            return {
                label: 'Fog',
                kind: 'fog'
            };
        case 51:
        case 53:
        case 55:
            return {
                label: 'Drizzle',
                kind: 'drizzle'
            };
        case 56:
        case 57:
            return {
                label: 'Freezing drizzle',
                kind: 'sleet'
            };
        case 61:
        case 63:
            return {
                label: 'Rain',
                kind: 'rain'
            };
        case 65:
            return {
                label: 'Heavy rain',
                kind: 'heavy-rain'
            };
        case 66:
        case 67:
            return {
                label: 'Freezing rain',
                kind: 'sleet'
            };
        case 71:
        case 73:
            return {
                label: 'Snow',
                kind: 'snow'
            };
        case 75:
        case 77:
            return {
                label: 'Heavy snow',
                kind: 'snow'
            };
        case 80:
        case 81:
            return {
                label: 'Rain showers',
                kind: 'rain'
            };
        case 82:
            return {
                label: 'Heavy showers',
                kind: 'heavy-rain'
            };
        case 85:
        case 86:
            return {
                label: 'Snow showers',
                kind: 'snow'
            };
        case 95:
            return {
                label: 'Thunderstorm',
                kind: 'thunderstorm'
            };
        case 96:
        case 99:
            return {
                label: 'Thunderstorm with hail',
                kind: 'thunderstorm'
            };
        default:
            return {
                label: 'Fair',
                kind: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night'
            };
    }
}
function convertTemp(tempC, unit) {
    return unit === 'fahrenheit' ? tempC * 9 / 5 + 32 : tempC;
}
function formatTemp(tempC, unit, includeUnit = false) {
    const rounded = Math.round(convertTemp(tempC, unit));
    if (!includeUnit) return `${rounded}°`;
    return `${rounded}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}
function formatWind(speedKmh, unit) {
    if (unit === 'fahrenheit') {
        return `${Math.round(speedKmh * 0.621371)} mph`;
    }
    return `${Math.round(speedKmh)} km/h`;
}
function formatPressure(pressureHpa, unit) {
    if (unit === 'fahrenheit') {
        return `${(pressureHpa * 0.02953).toFixed(2)} inHg`;
    }
    return `${Math.round(pressureHpa)} hPa`;
}
function formatPrecip(mm, unit) {
    if (unit === 'fahrenheit') {
        return `${(mm * 0.0393701).toFixed(2)} in`;
    }
    return `${mm.toFixed(1)} mm`;
}
function windCompass(degrees) {
    const dirs = [
        'N',
        'NE',
        'E',
        'SE',
        'S',
        'SW',
        'W',
        'NW'
    ];
    const index = Math.round((degrees % 360 + 360) % 360 / 45) % 8;
    return dirs[index];
}
function describeUv(uv) {
    if (uv < 3) return 'Low';
    if (uv < 6) return 'Moderate';
    if (uv < 8) return 'High';
    if (uv < 11) return 'Very high';
    return 'Extreme';
}
function getLocalClock(timezone) {
    try {
        return new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: timezone || undefined
        }).format(new Date());
    } catch  {
        return new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(new Date());
    }
}
function formatTimeFromIso(iso) {
    const match = iso.match(/T(\d{2}):(\d{2})/);
    if (match) return `${match[1]}:${match[2]}`;
    return iso;
}
function formatDayLabel(isoDate, index) {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3) return {
        short: isoDate,
        long: isoDate
    };
    const dateObj = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
    const weekday = new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        timeZone: 'UTC'
    }).format(dateObj);
    const shortDay = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        timeZone: 'UTC'
    }).format(dateObj);
    const monthDay = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC'
    }).format(dateObj);
    if (index === 0) return {
        short: 'Today',
        long: `Today, ${monthDay}`
    };
    if (index === 1) return {
        short: 'Tomorrow',
        long: `Tomorrow, ${monthDay}`
    };
    return {
        short: shortDay,
        long: `${weekday}, ${monthDay}`
    };
}
function tempToColor(tempC) {
    const stops = [
        [
            -15,
            [
                28,
                113,
                216
            ]
        ],
        [
            0,
            [
                53,
                132,
                228
            ]
        ],
        [
            8,
            [
                86,
                194,
                214
            ]
        ],
        [
            16,
            [
                246,
                211,
                45
            ]
        ],
        [
            24,
            [
                255,
                120,
                0
            ]
        ],
        [
            34,
            [
                224,
                27,
                36
            ]
        ]
    ];
    if (tempC <= stops[0][0]) {
        const [r, g, b] = stops[0][1];
        return `rgb(${r}, ${g}, ${b})`;
    }
    const last = stops[stops.length - 1];
    if (tempC >= last[0]) {
        const [r, g, b] = last[1];
        return `rgb(${r}, ${g}, ${b})`;
    }
    for(let i = 0; i < stops.length - 1; i++){
        const [t0, c0] = stops[i];
        const [t1, c1] = stops[i + 1];
        if (tempC >= t0 && tempC <= t1) {
            const ratio = (tempC - t0) / (t1 - t0);
            const r = Math.round(c0[0] + (c1[0] - c0[0]) * ratio);
            const g = Math.round(c0[1] + (c1[1] - c0[1]) * ratio);
            const b = Math.round(c0[2] + (c1[2] - c0[2]) * ratio);
            return `rgb(${r}, ${g}, ${b})`;
        }
    }
    return 'rgb(255, 120, 0)';
}
function buildDailySegments(date, allHourly) {
    const dayHours = allHourly.filter((h)=>h.time.startsWith(date));
    const avgHumidity = dayHours.length > 0 ? Math.round(dayHours.reduce((sum, h)=>sum + h.humidity, 0) / dayHours.length) : null;
    const targets = [
        {
            label: 'Morning',
            hour: 9
        },
        {
            label: 'Afternoon',
            hour: 15
        },
        {
            label: 'Evening',
            hour: 20
        },
        {
            label: 'Night',
            hour: 2
        }
    ];
    const segments = [];
    for (const target of targets){
        const match = dayHours.find((h)=>Number(h.time.slice(11, 13)) === target.hour) ?? dayHours[0];
        if (match) {
            segments.push({
                label: target.label,
                temperatureC: match.temperatureC,
                weatherCode: match.weatherCode,
                isDay: match.isDay,
                precipitationProb: match.precipitationProb
            });
        }
    }
    return {
        segments,
        avgHumidity
    };
}
function normalize(location, data) {
    const hourlyTimes = data.hourly?.time ?? [];
    const allHourly = hourlyTimes.map((timeStr, idx)=>({
            time: timeStr,
            epochMs: new Date(timeStr).getTime(),
            temperatureC: Number(data.hourly.temperature_2m?.[idx] ?? 0),
            apparentTemperatureC: Number(data.hourly.apparent_temperature?.[idx] ?? 0),
            precipitationProb: Number(data.hourly.precipitation_probability?.[idx] ?? 0),
            precipitationMm: Number(data.hourly.precipitation?.[idx] ?? 0),
            weatherCode: Number(data.hourly.weather_code?.[idx] ?? 0),
            isDay: Boolean(data.hourly.is_day?.[idx] ?? 1),
            windSpeedKmh: Number(data.hourly.wind_speed_10m?.[idx] ?? 0),
            humidity: Number(data.hourly.relative_humidity_2m?.[idx] ?? 0),
            uvIndex: Number(data.hourly.uv_index?.[idx] ?? 0)
        }));
    const currentIso = data.current?.time ?? hourlyTimes[0] ?? new Date().toISOString();
    const currentHourPrefix = currentIso.slice(0, 13);
    let startIndex = allHourly.findIndex((h)=>h.time.slice(0, 13) === currentHourPrefix);
    if (startIndex < 0) startIndex = 0;
    const currentUv = allHourly[startIndex]?.uvIndex ?? 0;
    const next24Hours = allHourly.slice(startIndex, startIndex + 24);
    const dailyTimes = data.daily?.time ?? [];
    const daily = dailyTimes.map((dateStr, idx)=>{
        const { segments, avgHumidity } = buildDailySegments(dateStr, allHourly);
        return {
            date: dateStr,
            weatherCode: Number(data.daily.weather_code?.[idx] ?? 0),
            tempMaxC: Number(data.daily.temperature_2m_max?.[idx] ?? 0),
            tempMinC: Number(data.daily.temperature_2m_min?.[idx] ?? 0),
            sunrise: String(data.daily.sunrise?.[idx] ?? ''),
            sunset: String(data.daily.sunset?.[idx] ?? ''),
            uvIndexMax: Number(data.daily.uv_index_max?.[idx] ?? 0),
            precipitationSumMm: Number(data.daily.precipitation_sum?.[idx] ?? 0),
            precipitationProbMax: Number(data.daily.precipitation_probability_max?.[idx] ?? 0),
            windSpeedMaxKmh: Number(data.daily.wind_speed_10m_max?.[idx] ?? 0),
            avgHumidity,
            segments
        };
    });
    return {
        locationId: location.id,
        latitude: data.latitude ?? location.latitude,
        longitude: data.longitude ?? location.longitude,
        timezone: data.timezone ?? location.timezone ?? 'UTC',
        utcOffsetSeconds: Number(data.utc_offset_seconds ?? 0),
        fetchedAt: Date.now(),
        current: {
            time: currentIso,
            temperatureC: Number(data.current?.temperature_2m ?? 0),
            apparentTemperatureC: Number(data.current?.apparent_temperature ?? 0),
            humidity: Number(data.current?.relative_humidity_2m ?? 0),
            precipitationMm: Number(data.current?.precipitation ?? 0),
            weatherCode: Number(data.current?.weather_code ?? 0),
            isDay: Boolean(data.current?.is_day ?? 1),
            cloudCover: Number(data.current?.cloud_cover ?? 0),
            pressureHpa: Number(data.current?.pressure_msl ?? 1013),
            windSpeedKmh: Number(data.current?.wind_speed_10m ?? 0),
            windDirectionDeg: Number(data.current?.wind_direction_10m ?? 0),
            uvIndex: currentUv
        },
        hourly: next24Hours,
        daily
    };
}

return {describeWeatherCode,convertTemp,formatTemp,formatWind,formatPressure,formatPrecip,windCompass,describeUv,getLocalClock,formatTimeFromIso,formatDayLabel,tempToColor,normalize}
} )()
