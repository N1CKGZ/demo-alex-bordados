import '@fontsource-variable/bitter';
import '@fontsource-variable/albert-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';

import './styles/tokens.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/motion.css';

import {
  createIcons,
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Clock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide';

import { BUSINESS, formatMxn, type GarmentItem } from './data/garments';
import { initCatalog, type CatalogApi } from './components/catalog';
import { initEstimator, type EstimatorApi, type QuoteSnapshot } from './components/estimator';
import { initScheduler } from './components/scheduler';
import { initDrawers, type DrawersApi } from './components/drawers';
import { initChoreography } from './motion/choreography';

document.addEventListener('DOMContentLoaded', () => {
  createIcons({
    icons: {
      ArrowRight,
      CalendarCheck,
      CalendarPlus,
      CheckCircle2,
      ClipboardList,
      Clock,
      Mail,
      MapPin,
      Menu,
      MessageCircle,
      Phone,
      X,
    },
  });

  let selectedItems: GarmentItem[] = [];
  let latestQuote: QuoteSnapshot | null = null;
  let catalogRef: CatalogApi | null = null;
  let estimatorRef: EstimatorApi | null = null;
  let drawersRef: DrawersApi | null = null;

  const estWhatsappBtn = document.getElementById('est-whatsapp-btn') as HTMLAnchorElement | null;

  function syncAll() {
    if (!latestQuote || !estimatorRef || !drawersRef) return;
    const names = selectedItems.map((item) => item.name);
    const waText = estimatorRef.buildWhatsAppMessage(names);
    const mailtoHref = estimatorRef.buildMailtoHref(names);

    if (estWhatsappBtn) {
      estWhatsappBtn.href = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(waText)}`;
    }
    drawersRef.syncOrderDrawer(selectedItems, latestQuote, waText, mailtoHref);
  }

  drawersRef = initDrawers({
    onRemoveItem(id) {
      catalogRef?.removeSelection(id);
    },
    onClearItems() {
      catalogRef?.clearSelection();
    },
  });

  catalogRef = initCatalog((items) => {
    selectedItems = items;
    syncAll();
  });

  estimatorRef = initEstimator((quote) => {
    latestQuote = quote;
    syncAll();
  });

  initScheduler(() => {
    if (!latestQuote) return 'Cotización abierta en taller';
    return `${latestQuote.quantity} × ${latestQuote.garment.name} (${latestQuote.technique.shortLabel}) — ${formatMxn(latestQuote.total)}`;
  });

  initChoreography();
  syncAll();
});
