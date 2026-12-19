import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { GARMENTS, formatMxn, type GarmentCategory, type GarmentItem } from '../data/garments';

gsap.registerPlugin(Flip);

export interface CatalogApi {
  getSelectedItems: () => GarmentItem[];
  removeSelection: (id: string) => void;
  clearSelection: () => void;
}

export function initCatalog(onSelectionChange: (items: GarmentItem[]) => void): CatalogApi {
  const grid = document.getElementById('catalog-grid');
  const filtersContainer = document.getElementById('catalog-filters');
  const statusEl = document.getElementById('catalog-status');

  const selectedIds = new Set<string>();
  let activeFilter: 'all' | GarmentCategory = 'all';

  function getSelectedItems(): GarmentItem[] {
    return GARMENTS.filter((item) => selectedIds.has(item.id));
  }

  function renderCards() {
    if (!grid) return;

    grid.innerHTML = GARMENTS.map(
      (item) => `
      <article class="garment-card" data-id="${item.id}" data-category="${item.category}">
        <div class="garment-media">
          <img src="${item.image}" alt="${item.alt}" width="1200" height="900" />
        </div>
        <div class="garment-body">
          <div class="garment-meta-top spec-mono">
            <span>${item.code}</span>
            <span>${item.categoryLabel.toUpperCase()}</span>
          </div>
          <h3 class="garment-title">${item.name}</h3>
          <p class="garment-desc">${item.description}</p>
          <div class="garment-specs">
            ${item.specs.map((spec) => `<span class="spec-tag">${spec}</span>`).join('')}
          </div>
          <div class="garment-footer">
            <div class="garment-price">
              <strong>Desde ${formatMxn(item.unitPriceMxn)}</strong>
              <span>Mín. ${item.minQty} piezas</span>
            </div>
            <button type="button" class="select-toggle-btn" data-toggle-id="${item.id}" aria-pressed="false">
              Agregar al pedido
            </button>
          </div>
        </div>
      </article>
    `,
    ).join('');
  }

  function syncCardButtons() {
    if (!grid) return;
    const cards = grid.querySelectorAll<HTMLElement>('.garment-card');
    cards.forEach((card) => {
      const id = card.dataset.id ?? '';
      const isSelected = selectedIds.has(id);
      card.classList.toggle('is-selected', isSelected);
      const btn = card.querySelector<HTMLButtonElement>('.select-toggle-btn');
      if (btn) {
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
        btn.textContent = isSelected ? 'En tu pedido' : 'Agregar al pedido';
      }
    });
  }

  function applyFilter(nextFilter: 'all' | GarmentCategory) {
    if (!grid) return;
    activeFilter = nextFilter;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.garment-card'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = prefersReduced ? null : Flip.getState(cards);

    let visibleCount = 0;
    cards.forEach((card) => {
      const match = activeFilter === 'all' || card.dataset.category === activeFilter;
      card.hidden = !match;
      if (match) visibleCount += 1;
    });

    if (state) {
      Flip.from(state, {
        duration: 0.42,
        ease: 'power2.out',
        scale: false,
        simple: true,
        absolute: false,
      });
    }

    if (statusEl) {
      statusEl.textContent =
        visibleCount === 1 ? '1 línea disponible' : `${visibleCount} líneas disponibles`;
    }
  }

  renderCards();

  filtersContainer?.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('.filter-chip');
    if (!btn) return;
    const next = (btn.dataset.filter ?? 'all') as 'all' | GarmentCategory;
    filtersContainer.querySelectorAll<HTMLButtonElement>('.filter-chip').forEach((chip) => {
      const isCurrent = chip === btn;
      chip.classList.toggle('is-active', isCurrent);
      chip.setAttribute('aria-selected', String(isCurrent));
    });
    applyFilter(next);
  });

  grid?.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-toggle-id]');
    if (!btn) return;
    const id = btn.dataset.toggleId;
    if (!id) return;

    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }
    syncCardButtons();
    onSelectionChange(getSelectedItems());
  });

  return {
    getSelectedItems,
    removeSelection(id: string) {
      selectedIds.delete(id);
      syncCardButtons();
      onSelectionChange(getSelectedItems());
    },
    clearSelection() {
      selectedIds.clear();
      syncCardButtons();
      onSelectionChange(getSelectedItems());
    },
  };
}
