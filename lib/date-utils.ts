/**
 * MYPGPMS Super Admin Date Utilities
 * Centralized date parsing, formatting, and conversion functions.
 */

export function parseDateString(str?: string | null): Date | null {
  if (!str || !str.trim()) return null;
  const clean = str.trim().split(' ')[0];
  const parts = clean.includes('/') ? clean.split('/') : clean.split('-');

  if (parts.length === 3) {
    if (parts[0].length === 4) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return isNaN(d.getTime()) ? null : d;
    }
    if (parts[2].length === 4) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return isNaN(d.getTime()) ? null : d;
    }
  }

  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDateForApi(d: Date | null): string {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toInputDate(val?: string | Date | null): string {
  if (!val) return '';
  if (val instanceof Date) {
    return isNaN(val.getTime()) ? '' : formatDateForApi(val);
  }
  const str = String(val).trim();
  if (!str) return '';

  const dmYMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmYMatch) {
    const [, d, m, y] = dmYMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymdMatch) {
    const [, y, m, d] = ymdMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return '';
}

export function formatDateToDDMMYYYY(dateInput?: string | Date | null): string {
  if (!dateInput) return '—';

  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return '—';
    const day = String(dateInput.getDate()).padStart(2, '0');
    const month = String(dateInput.getMonth() + 1).padStart(2, '0');
    const year = dateInput.getFullYear();
    return `${day}-${month}-${year}`;
  }

  const clean = String(dateInput).trim();
  if (!clean) return '—';

  const ddmmyyyyMatch = clean.match(/^(\d{2})[-/](\d{2})[-/](\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (ddmmyyyyMatch) {
    const day = ddmmyyyyMatch[1];
    const month = ddmmyyyyMatch[2];
    const year = ddmmyyyyMatch[3];
    const time = ddmmyyyyMatch[4] && ddmmyyyyMatch[5] ? ` ${ddmmyyyyMatch[4]}:${ddmmyyyyMatch[5]}` : '';
    return `${day}-${month}-${year}${time}`;
  }

  const yyyymmddMatch = clean.match(/^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T\s](\d{1,2}):(\d{2}))?/);
  if (yyyymmddMatch) {
    const year = yyyymmddMatch[1];
    const month = yyyymmddMatch[2];
    const day = yyyymmddMatch[3];
    const time = yyyymmddMatch[4] && yyyymmddMatch[5] ? ` ${yyyymmddMatch[4]}:${yyyymmddMatch[5]}` : '';
    return `${day}-${month}-${year}${time}`;
  }

  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  return clean;
}

export function formatDateTimeToDDMMYYYY(
  dateInput?: string | Date | null,
  timeInput?: string | null
): string {
  if (!dateInput && !timeInput) return '—';

  let str = (
    dateInput instanceof Date
      ? dateInput.toISOString()
      : dateInput
      ? String(dateInput)
      : ''
  ).trim();

  if (str === '-' || str === '—' || !str) {
    if (!timeInput) return '—';
    str = '';
  }

  str = str.replace(/•/g, ' ').trim();

  if (timeInput && !str.includes(':')) {
    str = `${str} ${timeInput.trim()}`.trim();
  }

  const ampmMatch = str.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)/i);
  let timeStr = '';
  if (ampmMatch) {
    const hh = ampmMatch[1].padStart(2, '0');
    const mm = ampmMatch[2];
    const ampm = ampmMatch[3].toUpperCase();
    timeStr = `${hh}:${mm} ${ampm}`;
  } else {
    const time24Match = str.match(/(?:[T\s,]|^)(\d{1,2}):(\d{2})(?::\d{2})?(?:\s|$)/);
    if (time24Match && !str.includes('Z')) {
      let hours = parseInt(time24Match[1], 10);
      const mm = time24Match[2];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      timeStr = `${String(hours).padStart(2, '0')}:${mm} ${ampm}`;
    }
  }

  const ddmmyyyy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (ddmmyyyy) {
    const day = ddmmyyyy[1].padStart(2, '0');
    const month = ddmmyyyy[2].padStart(2, '0');
    const year = ddmmyyyy[3];
    return timeStr ? `${day}-${month}-${year}, ${timeStr}` : `${day}-${month}-${year}`;
  }

  const d = new Date(str.includes(',') && !str.match(/[a-zA-Z]/) ? str.replace(',', '') : str);
  if (!isNaN(d.getTime())) {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    if (!timeStr) {
      const hasTime = str.includes('T') || str.match(/\d{1,2}:\d{2}/);
      if (hasTime) {
        let hours = d.getHours();
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        timeStr = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      }
    }
    return timeStr ? `${day}-${month}-${year}, ${timeStr}` : `${day}-${month}-${year}`;
  }

  return str;
}

export function isDateValid(dateInput?: string | Date | null): boolean {
  if (!dateInput) return false;
  if (dateInput instanceof Date) {
    return !isNaN(dateInput.getTime());
  }
  const d = new Date(dateInput);
  return !isNaN(d.getTime());
}

export function formatDate(dateInput?: string | Date | null): string {
  return formatDateToDDMMYYYY(dateInput);
}

export function formatDateTime(dateInput?: string | Date | null): string {
  return formatDateTimeToDDMMYYYY(dateInput);
}

export function formatCurrency(amount?: number | string | null): string {
  if (amount === null || amount === undefined || amount === '') return '₹0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}
