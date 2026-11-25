export function formatRupiah(value: number): string {
  if (isNaN(value)) return 'Rp 0';
  const isNegative = value < 0;
  const absVal = Math.abs(value);
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(absVal);
  return isNegative ? `(Rp ${formatted})` : `Rp ${formatted}`;
}

export function formatRupiahDecimal(value: number): string {
  if (isNaN(value)) return 'Rp 0';
  const isNegative = value < 0;
  const absVal = Math.abs(value);
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absVal);
  return isNegative ? `(Rp ${formatted})` : `Rp ${formatted}`;
}

export function formatTanggal(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const parts = dateStr.split('T')[0].split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function formatWaktu(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
}

export function hitungUmurHari(dateStr: string, refDateStr = '2026-10-14'): number {
  try {
    const d1 = new Date(dateStr.split('T')[0]);
    const d2 = new Date(refDateStr);
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  } catch {
    return 0;
  }
}
