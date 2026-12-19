import { createFocusTrap } from './focusTrap';
import { BUSINESS, formatMxn, type GarmentItem } from '../data/garments';
import type { QuoteSnapshot } from './estimator';

export interface DrawersApi {
  syncOrderDrawer: (
    selectedItems: GarmentItem[],
    quote: QuoteSnapshot,
    waText: string,
    mailtoHref: string,
  ) => void;
}

export function initDrawers(callbacks: {
  onRemoveItem: (id: string) => void;
  onClearItems: () => void;
}): DrawersApi {
  const backdrop = document.getElementById('drawer-backdrop');
  const orderDrawer = document.getElementById('order-drawer');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const openOrderBtn = document.getElementById('open-order-drawer');
  const openMobileBtn = document.getElementById('open-mobile-drawer');

  const headerCountEl = document.getElementById('header-order-count');
  const selectedListEl = document.getElementById('drawer-selected-list');
  const emptyStateEl = document.getElementById('drawer-empty-state');
  const clearBtn = document.getElementById('clear-selection-btn');
  const quoteSummaryEl = document.getElementById('drawer-quote-summary');
  const quoteTotalEl = document.getElementById('drawer-quote-total');
  const waBtn = document.getElementById('drawer-wa-btn') as HTMLAnchorElement | null;
  const mailBtn = document.getElementById('drawer-mail-btn') as HTMLAnchorElement | null;

  let activeDrawer: HTMLElement | null = null;
  let activeTrigger: HTMLElement | null = null;
  let activeTrap: ReturnType<typeof createFocusTrap> | null = null;

  function closeDrawers() {
    if (!activeDrawer) return;
    activeDrawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = '';
    activeTrap?.deactivate();
    activeTrap = null;
    activeTrigger?.setAttribute('aria-expanded', 'false');
    activeTrigger?.focus();
    activeDrawer = null;
    activeTrigger = null;
  }

  function openDrawer(drawer: HTMLElement | null, trigger: HTMLElement | null) {
    if (!drawer) return;
    if (activeDrawer && activeDrawer !== drawer) {
      closeDrawers();
    }
    drawer.hidden = false;
    if (backdrop) backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    activeDrawer = drawer;
    activeTrigger = trigger;
    trigger?.setAttribute('aria-expanded', 'true');
    activeTrap = createFocusTrap(drawer, closeDrawers);
    activeTrap.activate();
  }

  openOrderBtn?.addEventListener('click', () => openDrawer(orderDrawer, openOrderBtn));
  openMobileBtn?.addEventListener('click', () => openDrawer(mobileDrawer, openMobileBtn));
  backdrop?.addEventListener('click', closeDrawers);

  document.querySelectorAll<HTMLElement>('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', closeDrawers);
  });

  clearBtn?.addEventListener('click', () => callbacks.onClearItems());

  selectedListEl?.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-remove-id]');
    if (!btn) return;
    const id = btn.dataset.removeId;
    if (id) callbacks.onRemoveItem(id);
  });

  return {
    syncOrderDrawer(selectedItems, quote, waText, mailtoHref) {
      if (headerCountEl) {
        headerCountEl.textContent = String(selectedItems.length);
      }

      if (selectedListEl) {
        selectedListEl.innerHTML = selectedItems
          .map(
            (item) => `
          <li class="selected-item">
            <div>
              <strong>${item.name}</strong>
              <span>${item.code} · Desde ${formatMxn(item.unitPriceMxn)}</span>
            </div>
            <button type="button" class="remove-item-btn" data-remove-id="${item.id}">
              Quitar
            </button>
          </li>
        `,
          )
          .join('');
      }

      if (emptyStateEl) emptyStateEl.hidden = selectedItems.length > 0;
      if (clearBtn) clearBtn.hidden = selectedItems.length === 0;

      if (quoteSummaryEl) {
        quoteSummaryEl.textContent = `${quote.quantity} × ${quote.garment.name} · ${quote.technique.name} · Entrega ${quote.leadTime} hábiles`;
      }
      if (quoteTotalEl) {
        quoteTotalEl.textContent = `Total: ${formatMxn(quote.total)} · Anticipo 50 %: ${formatMxn(quote.anticipo)}`;
      }
      if (waBtn) {
        waBtn.href = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(waText)}`;
      }
      if (mailBtn) {
        mailBtn.href = mailtoHref;
      }
    },
  };
}
