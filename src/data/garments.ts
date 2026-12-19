export type GarmentCategory = 'empresarial' | 'institucional' | 'bordado' | 'publicidad';

export interface GarmentItem {
  id: string;
  code: string;
  category: GarmentCategory;
  categoryLabel: string;
  name: string;
  description: string;
  specs: string[];
  unitPriceMxn: number;
  minQty: number;
  image: string;
  alt: string;
}

export interface EstimatorGarment {
  id: 'polo' | 'camisa' | 'chaleco' | 'gorra' | 'deportivo';
  name: string;
  fabric: string;
  basePriceMxn: number;
  silhouette: 'shirt' | 'vest' | 'cap';
}

export interface TechniqueOption {
  id: 'pecho' | 'pecho-espalda' | 'pecho-manga' | 'serigrafia';
  name: string;
  shortLabel: string;
  surchargeMxn: number;
  zoneCode: string;
  dimensionsLabel: string;
  zones: Array<'chest' | 'back' | 'sleeve' | 'cap-front'>;
}

export const BUSINESS = {
  brandName: 'Alex Bordados',
  legalName: 'Distribuidora y Multiservicios Textiles Alex S. de R.L. M.I.',
  rfc: 'DMT070903NQ6',
  phoneDisplay: '747 166 5796',
  whatsappNumber: '527471665796',
  email: 'alex-bordados@hotmail.com',
  address: 'Calle Dr. Raymundo Abarca Alarcón #6, Col. Centro, C.P. 39000, Chilpancingo de los Bravo, Gro.',
  ponchadoCostMxn: 350,
} as const;

export const GARMENTS: GarmentItem[] = [
  {
    id: 'polo-pique',
    code: 'EMP-01',
    category: 'empresarial',
    categoryLabel: 'Empresarial',
    name: 'Polo Piqué Empresarial Bordada',
    description:
      'Tejido piqué peinado con cuello tejido resistente a lavadas continuas y bordado de logotipo al pecho.',
    specs: ['Piqué 220 g/m²', '50% Algodón / 50% Poliéster', 'XS – 3XL'],
    unitPriceMxn: 195,
    minQty: 12,
    image: './images/prenda-polo.webp',
    alt: 'Tres playeras polo de tejido piqué en azul marino, blanco y gris piedra dobladas sobre lino natural',
  },
  {
    id: 'camisa-oxford',
    code: 'EMP-02',
    category: 'empresarial',
    categoryLabel: 'Empresarial',
    name: 'Camisa Oxford Ejecutiva Manga Larga',
    description:
      'Corte ejecutivo para oficina, atención al cliente y equipo comercial, con cuello abotonado y bordado fino.',
    specs: ['Oxford 60/40', 'Corte dama y caballero', 'Fácil planchado'],
    unitPriceMxn: 310,
    minQty: 12,
    image: './images/prenda-camisa.webp',
    alt: 'Camisas ejecutivas de tela Oxford en azul claro y blanco junto a un chaleco de gabardina azul marino',
  },
  {
    id: 'chaleco-gabardina',
    code: 'INS-01',
    category: 'institucional',
    categoryLabel: 'Institucional',
    name: 'Chaleco Institucional de Gabardina',
    description:
      'Ideal para trabajo de campo, brigadas y dependencias públicas. Gabardina gruesa con bolsas utilitarias.',
    specs: ['Gabardina 8 oz', 'Bolsas reforzadas', 'Pecho y espalda'],
    unitPriceMxn: 360,
    minQty: 12,
    image: './images/prenda-camisa.webp',
    alt: 'Chaleco estructurado de gabardina azul marino oscuro sobre mesa de madera y lino natural',
  },
  {
    id: 'gorra-sarga',
    code: 'BOR-01',
    category: 'bordado',
    categoryLabel: 'Bordado',
    name: 'Gorra Estructurada de Sarga 6 Gajos',
    description:
      'Gorra de algodón peinado con frente armado para bordado plano o en alto relieve con hilos de alta solidez.',
    specs: ['Sarga 100% algodón', 'Broche metálico', 'Bordado frontal'],
    unitPriceMxn: 115,
    minQty: 24,
    image: './images/prenda-gorras.webp',
    alt: 'Tres gorras estructuradas de sarga en azul marino, caqui y vino junto a carretes de hilo de bordado',
  },
  {
    id: 'uniforme-deportivo',
    code: 'INS-02',
    category: 'institucional',
    categoryLabel: 'Institucional',
    name: 'Uniforme Deportivo y Escolar Dry-Fit',
    description:
      'Conjuntos frescos de microfibra transpirable para escuelas, torneos locales y jornadas institucionales.',
    specs: ['Dry-Fit Micro-Mesh', 'Costura plana', 'Tallas infantiles y adulto'],
    unitPriceMxn: 175,
    minQty: 15,
    image: './images/prenda-deportivo.webp',
    alt: 'Playeras deportivas transpirables y polos escolares en azul marino, blanco y vivos color vino sobre lino',
  },
  {
    id: 'maquila-bordado',
    code: 'BOR-02',
    category: 'bordado',
    categoryLabel: 'Bordado',
    name: 'Bordado Computarizado en Prenda Propia',
    description:
      'Servicio de maquila para negocios, talleres y marcas locales. Trae tus prendas listas para bordar.',
    specs: ['Desde 12 piezas', 'Hilo poliéster/rayón', 'Muestra previa'],
    unitPriceMxn: 58,
    minQty: 12,
    image: './images/tecnica-bordado.webp',
    alt: 'Detalle cercano de bordadora industrial multicabezal bordando un emblema geométrico sobre sarga azul marino',
  },
  {
    id: 'paquete-publicidad',
    code: 'PUB-01',
    category: 'publicidad',
    categoryLabel: 'Publicidad',
    name: 'Kit Promocional (Playera + Gorra + Impresión)',
    description:
      'Paquete publicitario para campañas, ferias y eventos en Chilpancingo con serigrafía o impresión DTF.',
    specs: ['Serigrafía / DTF', 'Entrega rápida', 'Descuento por volumen'],
    unitPriceMxn: 215,
    minQty: 25,
    image: './images/prenda-gorras.webp',
    alt: 'Gorras de sarga y conos de hilo listos para producción publicitaria textil',
  },
  {
    id: 'confeccion-especial',
    code: 'INS-03',
    category: 'institucional',
    categoryLabel: 'Institucional',
    name: 'Confección Especial y Lotes para Dependencias',
    description:
      'Patronaje y corte a medida en colores institucionales con respaldo fiscal completo y entrega programada.',
    specs: ['Patronaje propio', 'Facturación CFDI 4.0', 'Padrón IEPC Gro.'],
    unitPriceMxn: 290,
    minQty: 30,
    image: './images/taller-confeccion.webp',
    alt: 'Mesa de patronaje y corte textil con rollos de gabardina azul marino y algodón natural',
  },
];

export const ESTIMATOR_GARMENTS: EstimatorGarment[] = [
  { id: 'polo', name: 'Polo Piqué 220 g', fabric: '50/50 algodón peinado', basePriceMxn: 195, silhouette: 'shirt' },
  { id: 'camisa', name: 'Camisa Oxford', fabric: '60/40 corte ejecutivo', basePriceMxn: 310, silhouette: 'shirt' },
  { id: 'chaleco', name: 'Chaleco Gabardina', fabric: 'Gabardina 8 oz reforzada', basePriceMxn: 360, silhouette: 'vest' },
  { id: 'gorra', name: 'Gorra Sarga 6 Gajos', fabric: 'Algodón estructurado', basePriceMxn: 115, silhouette: 'cap' },
  { id: 'deportivo', name: 'Playera Dry-Fit', fabric: 'Microfibra transpirable', basePriceMxn: 155, silhouette: 'shirt' },
];

export const TECHNIQUES: TechniqueOption[] = [
  {
    id: 'pecho',
    name: 'Bordado pecho izquierdo',
    shortLabel: 'Bordado pecho',
    surchargeMxn: 30,
    zoneCode: 'ZONA · PECHO IZQ.',
    dimensionsLabel: '9 × 6 cm · ~8,500 puntadas',
    zones: ['chest'],
  },
  {
    id: 'pecho-espalda',
    name: 'Bordado pecho + espalda',
    shortLabel: 'Pecho y espalda',
    surchargeMxn: 85,
    zoneCode: 'ZONAS · PECHO + ESPALDA',
    dimensionsLabel: '9 × 6 cm + 24 × 12 cm',
    zones: ['chest', 'back'],
  },
  {
    id: 'pecho-manga',
    name: 'Bordado pecho + manga',
    shortLabel: 'Pecho y manga',
    surchargeMxn: 58,
    zoneCode: 'ZONAS · PECHO + MANGA',
    dimensionsLabel: '9 × 6 cm + 7 × 5 cm',
    zones: ['chest', 'sleeve'],
  },
  {
    id: 'serigrafia',
    name: 'Serigrafía / DTF publicitario',
    shortLabel: 'Serigrafía / DTF',
    surchargeMxn: 24,
    zoneCode: 'IMPRESIÓN · FRENTE + ESPALDA',
    dimensionsLabel: 'Tinta textil alta duración',
    zones: ['chest', 'back'],
  },
];

export const CRAFT_CAPTIONS: string[] = [
  'Bastidor industrial tensado en sarga azul marino — densidad calibrada para contornos limpios.',
  'Corte sobre mesa de patronaje con rollos de gabardina y algodón revisados antes de confección.',
  'Control final, doblado por talla y empaque listo para entrega puntual en Chilpancingo.',
];

export function formatMxn(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-MX')} MXN`;
}
