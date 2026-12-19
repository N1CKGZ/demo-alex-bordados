import { BUSINESS } from '../data/garments';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getNextBusinessDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  if (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const local = new Date(y, m - 1, d);
  return local.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buildIcsContent(params: {
  name: string;
  org: string;
  purpose: string;
  date: string;
  time: string;
  notes: string;
}): string {
  const [y, m, d] = params.date.split('-').map(Number);
  const [hh, mm] = params.time.split(':').map(Number);

  const startStamp = `${y}${pad2(m)}${pad2(d)}T${pad2(hh)}${pad2(mm)}00`;
  const endHour = hh + 1;
  const endStamp = `${y}${pad2(m)}${pad2(d)}T${pad2(endHour)}${pad2(mm)}00`;
  const now = new Date();
  const dtStamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

  const details = [
    `Cita en ${BUSINESS.brandName}`,
    `Motivo: ${params.purpose}`,
    `Solicitante: ${params.name}${params.org ? ` (${params.org})` : ''}`,
    params.notes ? `Notas: ${params.notes}` : '',
    `Tel: ${BUSINESS.phoneDisplay}`,
  ]
    .filter(Boolean)
    .join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Alex Bordados//Chilpancingo//ES',
    'BEGIN:VEVENT',
    `UID:alex-bordados-${Date.now()}@chilpancingo.mx`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=America/Mexico_City:${startStamp}`,
    `DTEND;TZID=America/Mexico_City:${endStamp}`,
    `SUMMARY:Cita en ${BUSINESS.brandName} — ${params.purpose}`,
    `LOCATION:${BUSINESS.address}`,
    `DESCRIPTION:${details}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function initScheduler(getQuoteSummary: () => string) {
  const form = document.getElementById('agenda-form') as HTMLFormElement | null;
  const dateInput = document.getElementById('ag-date') as HTMLInputElement | null;
  const errorEl = document.getElementById('agenda-error');
  const feedbackEl = document.getElementById('agenda-feedback');
  const summaryEl = document.getElementById('agenda-feedback-summary');
  const downloadBtn = document.getElementById('download-ics-btn');
  const waLink = document.getElementById('agenda-wa-link') as HTMLAnchorElement | null;
  const mailLink = document.getElementById('agenda-mail-link') as HTMLAnchorElement | null;

  if (dateInput) {
    const defaultDate = getNextBusinessDate();
    dateInput.min = defaultDate;
    dateInput.value = defaultDate;
  }

  let latestIcs = '';
  let latestFilename = 'cita-alex-bordados.ics';

  function showError(message: string) {
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    if (feedbackEl) {
      feedbackEl.hidden = true;
    }
  }

  function clearError() {
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearError();

    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const org = String(data.get('org') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const purpose = String(data.get('purpose') ?? '').trim();
    const date = String(data.get('date') ?? '').trim();
    const time = String(data.get('time') ?? '09:30').trim();
    const notes = String(data.get('notes') ?? '').trim();

    if (!name || !phone || !date) {
      showError('Por favor completa tu nombre, teléfono de contacto y fecha preferida.');
      return;
    }

    const [y, m, d] = date.split('-').map(Number);
    const chosenDay = new Date(y, m - 1, d).getDay();

    if (chosenDay === 0) {
      showError('Los domingos el taller permanece cerrado. Elige un día de lunes a sábado.');
      return;
    }

    const hourNum = Number(time.split(':')[0]);
    if (chosenDay === 6 && hourNum >= 14) {
      showError('Los sábados atendemos hasta las 14:00 h. Selecciona un horario matutino (09:30, 11:00 o 12:30 h).');
      return;
    }

    const readableDate = formatReadableDate(date);
    latestIcs = buildIcsContent({ name, org, purpose, date, time, notes });
    latestFilename = `cita-alex-bordados-${date}.ics`;

    if (summaryEl) {
      summaryEl.textContent = `${name}${org ? ` (${org})` : ''} · ${purpose} · ${readableDate} a las ${time} h en Col. Centro.`;
    }

    const msgLines = [
      `Hola ${BUSINESS.brandName}, me gustaría confirmar una cita en taller:`,
      `• Nombre: ${name}${org ? ` (${org})` : ''}`,
      `• Teléfono: ${phone}`,
      `• Motivo: ${purpose}`,
      `• Fecha y hora: ${readableDate} a las ${time} h`,
      notes ? `• Notas: ${notes}` : '',
      ``,
      `Referencia del cotizador:`,
      getQuoteSummary(),
    ]
      .filter(Boolean)
      .join('\n');

    if (waLink) {
      waLink.href = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(msgLines)}`;
    }
    if (mailLink) {
      const subject = encodeURIComponent(`Cita en taller — ${name} (${date})`);
      mailLink.href = `mailto:${BUSINESS.email}?subject=${subject}&body=${encodeURIComponent(msgLines)}`;
    }

    if (feedbackEl) {
      feedbackEl.hidden = false;
    }
  });

  downloadBtn?.addEventListener('click', () => {
    if (!latestIcs) return;
    const blob = new Blob([latestIcs], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = latestFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
}
