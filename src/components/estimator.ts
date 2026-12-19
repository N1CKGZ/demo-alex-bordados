import {
  BUSINESS,
  ESTIMATOR_GARMENTS,
  TECHNIQUES,
  formatMxn,
  type EstimatorGarment,
  type TechniqueOption,
} from '../data/garments';

export interface QuoteSnapshot {
  garment: EstimatorGarment;
  technique: TechniqueOption;
  quantity: number;
  discountRate: number;
  unitPrice: number;
  subtotal: number;
  ponchadoCost: number;
  ivaCost: number;
  total: number;
  anticipo: number;
  savings: number;
  leadTime: string;
  includePonchado: boolean;
  includeIva: boolean;
}

export interface EstimatorApi {
  getQuote: () => QuoteSnapshot;
  buildWhatsAppMessage: (selectedGarmentNames: string[]) => string;
  buildMailtoHref: (selectedGarmentNames: string[]) => string;
}

function getDiscountTier(qty: number): { rate: number; label: string } {
  if (qty >= 250) return { rate: 0.22, label: '-22 % mayoreo' };
  if (qty >= 100) return { rate: 0.15, label: '-15 % volumen' };
  if (qty >= 50) return { rate: 0.08, label: '-8 % volumen' };
  return { rate: 0, label: 'Precio base' };
}

function getLeadTime(qty: number): string {
  if (qty >= 250) return '12–16 días';
  if (qty >= 100) return '8–11 días';
  if (qty >= 50) return '5–7 días';
  return '4–5 días';
}

function renderBlueprintSvg(garment: EstimatorGarment, technique: TechniqueOption): string {
  const hasChest = technique.zones.includes('chest');
  const hasBack = technique.zones.includes('back');
  const hasSleeve = technique.zones.includes('sleeve');

  const zoneFill = 'rgba(150, 42, 44, 0.2)';
  const zoneStroke = '#962A2C';
  const inactiveStroke = 'rgba(22, 31, 46, 0.22)';

  if (garment.silhouette === 'cap') {
    return `
      <svg viewBox="0 0 360 175" role="img" aria-label="Diagrama técnico de gorra con zona frontal de bordado">
        <!-- Front cap silhouette -->
        <g transform="translate(26, 14)">
          <path d="M26 98 C26 42, 68 18, 108 18 C148 18, 190 42, 190 98 Z" fill="#FFFFFF" stroke="#161F2E" stroke-width="1.6"/>
          <path d="M108 18 L108 98" stroke="rgba(22,31,46,0.18)" stroke-width="1" stroke-dasharray="3 3"/>
          <path d="M18 98 Q108 124 198 98 L192 114 Q108 138 24 114 Z" fill="#E9E4DA" stroke="#161F2E" stroke-width="1.6"/>
          <circle cx="108" cy="18" r="4" fill="#161F2E"/>
          <!-- Active front stitch zone -->
          <rect x="74" y="48" width="68" height="36" rx="3" fill="${zoneFill}" stroke="${zoneStroke}" stroke-width="1.6" stroke-dasharray="4 2.5"/>
          <path d="M108 58 L116 66 L108 74 L100 66 Z" fill="${zoneStroke}"/>
          <text x="108" y="152" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#485263">FRENTE · 11 × 5.5 CM</text>
        </g>
        <!-- Side/Back detail -->
        <g transform="translate(242, 24)">
          <path d="M12 88 C12 42, 42 20, 74 20 C98 20, 106 46, 106 88 Z" fill="#FFFFFF" stroke="#161F2E" stroke-width="1.5"/>
          <path d="M4 88 L56 88 L46 98 L2 96 Z" fill="#E9E4DA" stroke="#161F2E" stroke-width="1.5"/>
          <rect x="64" y="54" width="26" height="18" rx="2" fill="${hasSleeve || hasBack ? zoneFill : 'none'}" stroke="${hasSleeve || hasBack ? zoneStroke : inactiveStroke}" stroke-width="1.3" stroke-dasharray="3 2"/>
          <text x="56" y="142" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#485263">LATERAL / TRASERO</text>
        </g>
      </svg>
    `;
  }

  const isVest = garment.silhouette === 'vest';

  return `
    <svg viewBox="0 0 360 175" role="img" aria-label="Diagrama técnico de prenda frente y espalda con zonas de bordado">
      <!-- FRONT -->
      <g transform="translate(14, 10)">
        ${
          isVest
            ? `<path d="M52 14 L74 14 L84 36 L94 14 L116 14 L126 42 L124 134 L44 134 L42 42 Z" fill="#FFFFFF" stroke="#161F2E" stroke-width="1.6"/>
               <line x1="84" y1="36" x2="84" y2="134" stroke="rgba(22,31,46,0.28)" stroke-width="1.2"/>`
            : `<path d="M54 14 L72 14 C77 24, 91 24, 96 14 L114 14 L148 36 L136 66 L122 58 L122 134 L46 134 L46 58 L32 66 L20 36 Z" fill="#FFFFFF" stroke="#161F2E" stroke-width="1.6"/>
               <path d="M72 14 C77 24, 91 24, 96 14" fill="none" stroke="#161F2E" stroke-width="1.4"/>
               <line x1="84" y1="22" x2="84" y2="48" stroke="rgba(22,31,46,0.35)" stroke-width="1.2"/>`
        }
        <!-- Chest left zone -->
        <rect x="92" y="42" width="24" height="16" rx="2" fill="${hasChest ? zoneFill : 'none'}" stroke="${hasChest ? zoneStroke : inactiveStroke}" stroke-width="1.6" stroke-dasharray="3.5 2"/>
        ${hasChest ? `<path d="M104 46 L108 50 L104 54 L100 50 Z" fill="${zoneStroke}"/>` : ''}

        <!-- Sleeve zone (only on shirts/polos) -->
        ${
          !isVest
            ? `<rect x="126" y="39" width="14" height="11" rx="1.5" transform="rotate(24 133 44)" fill="${hasSleeve ? zoneFill : 'none'}" stroke="${hasSleeve ? zoneStroke : inactiveStroke}" stroke-width="1.4" stroke-dasharray="3 2"/>`
            : ''
        }
        <text x="84" y="154" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#485263">FRENTE · ${isVest ? 'CHALECO' : 'PECHO IZQ.'}</text>
      </g>

      <!-- BACK -->
      <g transform="translate(184, 10)">
        ${
          isVest
            ? `<path d="M52 14 L116 14 L126 42 L124 134 L44 134 L42 42 Z" fill="#FFFFFF" stroke="#161F2E" stroke-width="1.6"/>`
            : `<path d="M54 14 L114 14 L148 36 L136 66 L122 58 L122 134 L46 134 L46 58 L32 66 L20 36 Z" fill="#FFFFFF" stroke="#161F2E" stroke-width="1.6"/>`
        }
        <!-- Back embroidery/print zone -->
        <rect x="57" y="36" width="54" height="30" rx="2.5" fill="${hasBack ? zoneFill : 'none'}" stroke="${hasBack ? zoneStroke : inactiveStroke}" stroke-width="1.6" stroke-dasharray="4 2.5"/>
        ${hasBack ? `<line x1="65" y1="47" x2="103" y2="47" stroke="${zoneStroke}" stroke-width="1.8"/><line x1="71" y1="55" x2="97" y2="55" stroke="${zoneStroke}" stroke-width="1.4"/>` : ''}
        <text x="84" y="154" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#485263">ESPALDA · ${hasBack ? 'ACTIVA' : 'OPCIONAL'}</text>
      </g>
    </svg>
  `;
}

export function initEstimator(onQuoteChange: (quote: QuoteSnapshot) => void): EstimatorApi {
  const garmentGroup = document.getElementById('est-garment');
  const techniqueGroup = document.getElementById('est-technique');
  const qtyInput = document.getElementById('est-quantity') as HTMLInputElement | null;
  const qtyValueEl = document.getElementById('est-quantity-value');
  const tierBadgeEl = document.getElementById('est-tier-badge');
  const presetsRow = document.getElementById('est-presets');
  const ponchadoCheckbox = document.getElementById('est-ponchado') as HTMLInputElement | null;
  const ivaCheckbox = document.getElementById('est-iva') as HTMLInputElement | null;

  const blueprintCodeEl = document.getElementById('blueprint-code');
  const blueprintDimEl = document.getElementById('blueprint-dim');
  const blueprintContainer = document.getElementById('blueprint-svg-container');

  const unitPriceEl = document.getElementById('est-unit-price');
  const leadTimeEl = document.getElementById('est-lead-time');
  const savingsEl = document.getElementById('est-savings');
  const lineLabelEl = document.getElementById('est-line-label');
  const subtotalEl = document.getElementById('est-subtotal');
  const ponchadoRowEl = document.getElementById('est-ponchado-row');
  const ponchadoCostEl = document.getElementById('est-ponchado-cost');
  const ivaRowEl = document.getElementById('est-iva-row');
  const ivaCostEl = document.getElementById('est-iva-cost');
  const totalEl = document.getElementById('est-total');
  const anticipoEl = document.getElementById('est-anticipo');

  let selectedGarment = ESTIMATOR_GARMENTS[0];
  let selectedTechnique = TECHNIQUES[0];
  let quantity = 50;
  let includePonchado = true;
  let includeIva = false;

  function renderOptionButtons() {
    if (garmentGroup) {
      garmentGroup.innerHTML = ESTIMATOR_GARMENTS.map(
        (g) => `
        <button
          type="button"
          class="choice-card ${g.id === selectedGarment.id ? 'is-active' : ''}"
          role="radio"
          aria-checked="${g.id === selectedGarment.id}"
          data-garment-id="${g.id}"
        >
          <strong>${g.name}</strong>
          <span>${g.fabric} · Desde ${formatMxn(g.basePriceMxn)}</span>
        </button>
      `,
      ).join('');
    }

    if (techniqueGroup) {
      techniqueGroup.innerHTML = TECHNIQUES.map(
        (t) => `
        <button
          type="button"
          class="choice-card ${t.id === selectedTechnique.id ? 'is-active' : ''}"
          role="radio"
          aria-checked="${t.id === selectedTechnique.id}"
          data-tech-id="${t.id}"
        >
          <strong>${t.name}</strong>
          <span>+${formatMxn(t.surchargeMxn)} / pza</span>
        </button>
      `,
      ).join('');
    }
  }

  function computeQuote(): QuoteSnapshot {
    const { rate } = getDiscountTier(quantity);
    const rawUnit = selectedGarment.basePriceMxn + selectedTechnique.surchargeMxn;
    const unitPrice = Math.round(rawUnit * (1 - rate));
    const subtotal = unitPrice * quantity;
    const rawSubtotal = rawUnit * quantity;
    const savings = Math.max(0, rawSubtotal - subtotal);
    const ponchadoCost = includePonchado ? BUSINESS.ponchadoCostMxn : 0;
    const taxableBase = subtotal + ponchadoCost;
    const ivaCost = includeIva ? Math.round(taxableBase * 0.16) : 0;
    const total = taxableBase + ivaCost;
    const anticipo = Math.round(total * 0.5);

    return {
      garment: selectedGarment,
      technique: selectedTechnique,
      quantity,
      discountRate: rate,
      unitPrice,
      subtotal,
      ponchadoCost,
      ivaCost,
      total,
      anticipo,
      savings,
      leadTime: getLeadTime(quantity),
      includePonchado,
      includeIva,
    };
  }

  function updateUI() {
    const quote = computeQuote();
    const { label } = getDiscountTier(quantity);

    if (qtyValueEl) qtyValueEl.textContent = String(quantity);
    if (tierBadgeEl) tierBadgeEl.textContent = label;
    if (qtyInput && Number(qtyInput.value) !== quantity) {
      qtyInput.value = String(quantity);
    }

    presetsRow?.querySelectorAll<HTMLButtonElement>('.preset-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.qty) === quantity);
    });

    if (blueprintCodeEl) {
      blueprintCodeEl.textContent =
        selectedGarment.silhouette === 'cap'
          ? 'ZONA · FRENTE DE GORRA'
          : selectedTechnique.zoneCode;
    }
    if (blueprintDimEl) {
      blueprintDimEl.textContent =
        selectedGarment.silhouette === 'cap'
          ? '11 × 5.5 cm · Bordado estructurado'
          : selectedTechnique.dimensionsLabel;
    }
    if (blueprintContainer) {
      blueprintContainer.innerHTML = renderBlueprintSvg(selectedGarment, selectedTechnique);
    }

    if (unitPriceEl) unitPriceEl.textContent = formatMxn(quote.unitPrice);
    if (leadTimeEl) leadTimeEl.textContent = quote.leadTime;
    if (savingsEl) savingsEl.textContent = quote.savings > 0 ? formatMxn(quote.savings) : '$0 MXN';

    if (lineLabelEl) {
      lineLabelEl.textContent = `${quote.quantity} × ${quote.garment.name} (${quote.technique.shortLabel})`;
    }
    if (subtotalEl) subtotalEl.textContent = formatMxn(quote.subtotal);

    if (ponchadoRowEl) ponchadoRowEl.hidden = !quote.includePonchado;
    if (ponchadoCostEl) ponchadoCostEl.textContent = formatMxn(quote.ponchadoCost);

    if (ivaRowEl) ivaRowEl.hidden = !quote.includeIva;
    if (ivaCostEl) ivaCostEl.textContent = formatMxn(quote.ivaCost);

    if (totalEl) totalEl.textContent = formatMxn(quote.total);
    if (anticipoEl) anticipoEl.textContent = `Anticipo 50 %: ${formatMxn(quote.anticipo)}`;

    onQuoteChange(quote);
  }

  function buildPlainSummary(selectedGarmentNames: string[]): string {
    const q = computeQuote();
    const lines = [
      `Hola equipo de ${BUSINESS.brandName}, me gustaría solicitar una cotización formal:`,
      ``,
      `• Lote estimado: ${q.quantity} piezas de ${q.garment.name}`,
      `• Personalización: ${q.technique.name}`,
      `• Precio unitario de referencia: ${formatMxn(q.unitPrice)}`,
      q.includePonchado ? `• Incluye digitalización de logotipo (ponchado): ${formatMxn(q.ponchadoCost)}` : `• Logotipo ya ponchado / resurtido`,
      q.includeIva ? `• Con factura CFDI 4.0 (+16 % IVA): ${formatMxn(q.ivaCost)}` : `• Sin IVA desglosado por el momento`,
      `• Total estimado: ${formatMxn(q.total)} (Anticipo 50 %: ${formatMxn(q.anticipo)})`,
      `• Entrega estimada: ${q.leadTime} hábiles`,
    ];

    if (selectedGarmentNames.length > 0) {
      lines.push(``, `Prendas adicionales de interés del catálogo:`, ...selectedGarmentNames.map((n) => `- ${n}`));
    }

    lines.push(``, `¿Podrían confirmarme disponibilidad de telas y tallas en Chilpancingo?`);
    return lines.join('\n');
  }

  renderOptionButtons();

  garmentGroup?.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-garment-id]');
    if (!btn) return;
    const found = ESTIMATOR_GARMENTS.find((g) => g.id === btn.dataset.garmentId);
    if (!found) return;
    selectedGarment = found;
    renderOptionButtons();
    updateUI();
  });

  techniqueGroup?.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-tech-id]');
    if (!btn) return;
    const found = TECHNIQUES.find((t) => t.id === btn.dataset.techId);
    if (!found) return;
    selectedTechnique = found;
    renderOptionButtons();
    updateUI();
  });

  qtyInput?.addEventListener('input', () => {
    quantity = Math.max(12, Math.min(500, Number(qtyInput.value) || 12));
    updateUI();
  });

  presetsRow?.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-qty]');
    if (!btn) return;
    quantity = Number(btn.dataset.qty) || 50;
    updateUI();
  });

  ponchadoCheckbox?.addEventListener('change', () => {
    includePonchado = ponchadoCheckbox.checked;
    updateUI();
  });

  ivaCheckbox?.addEventListener('change', () => {
    includeIva = ivaCheckbox.checked;
    updateUI();
  });

  updateUI();

  return {
    getQuote: computeQuote,
    buildWhatsAppMessage: buildPlainSummary,
    buildMailtoHref(selectedGarmentNames: string[]) {
      const subject = encodeURIComponent(`Solicitud de cotización — ${quantity} ${selectedGarment.name}`);
      const body = encodeURIComponent(buildPlainSummary(selectedGarmentNames));
      return `mailto:${BUSINESS.email}?subject=${subject}&body=${body}`;
    },
  };
}
