export interface Project {
  /** URL id: #projects/<slug>. */
  slug: string
  name: string
  /** One line for the banner, 28 characters at most. */
  tag: string
  /** What it is, in one or two plain sentences. */
  description: string
  /** What was built: short facts the code or the live site proves. */
  built: string[]
  /** Years of work, from the commits. Left out when unknown. */
  years?: string
  /** The live site. Left out when there is none. */
  link?: string
  /** Public source code. */
  repo?: string
  /** Screens of the live site, by scripts/shoot-projects.mjs; the first desktop one is the splash. Alt texts, in file order. */
  shots?: { alt: string; phone?: boolean }[]
  /** Tech ids from tech.ts, the main ones first (a banner shows three). Only what the code or the live site proves. */
  stack: string[]
  /** Hidden until it has real content (placeholder text or a link that isn't the project's). */
  draft?: boolean
  /** Brand colour (hex): tints the project's lobby banner and detail panel. */
  accent?: string
}

/** In display order: the first one stands in the centre of the lobby. Facts checked on 2026-12-26 against the live
 *  sites and the repositories' manifests (docs/DECISIONS.md → Project facts). */
export const projects: Project[] = [
  {
    slug: 'sam-medicale',
    name: 'Sam Médicale',
    tag: 'Respiratory equipment store',
    description:
      'The online store of a Tunisian company that supplies CPAP, BiPAP and oxygen equipment for home use. Visitors browse the catalogue, order or ask for a quote, and track their order.',
    built: [
      'Catalogue by category, with grid and list views and brand filters',
      'Quote requests beside the cart, for products sold without a public price',
      'French and English interface, in light and dark themes',
      'Order tracking, buying guides and a consent banner that gates analytics',
      'A Next.js front end on a NestJS API, with PostgreSQL, Redis and MinIO storage',
    ],
    years: '2026',
    link: 'https://sammedicale.com.tn/',
    shots: [
      { alt: 'Home page: a sleeping woman wearing a mask, with buttons to talk to an advisor and to see the catalogue' },
      { alt: 'Catalogue page: search, sorting, brand filter and a grid of oxygen concentrators and BiPAP machines' },
      { alt: 'Home page on a phone', phone: true },
    ],
    stack: ['nextjs', 'nestjs', 'postgresql', 'redis', 'minio', 'prisma', 'typescript', 'tailwind', 'docker'],
    accent: '#14B39A',
  },
  {
    slug: 'mondas-ol',
    name: 'Mondas Öl',
    tag: 'Olive oil shop, 3 languages',
    description:
      'The storefront of an olive oil brand from Dougga, Tunisia. Brand pages sit beside a small shop with cart and checkout, in English, German and French.',
    built: [
      'Shop, product, cart, wishlist and checkout pages',
      'Three languages, with a switcher on every page',
      'Brand pages: story, gallery, recipes and questions',
      'Stripe on the checkout page',
      'A NestJS and PostgreSQL back end for products, orders and reviews',
    ],
    years: '2026',
    link: 'https://mondas-ol.vercel.app/',
    shots: [
      { alt: 'Home page: two bottles of olive oil against a stone wall, with buttons to shop the collection and to discover Dougga' },
      { alt: 'Further down the home page: olive branches beside a short text about the oil' },
      { alt: 'Home page on a phone', phone: true },
    ],
    stack: ['nextjs', 'nestjs', 'postgresql', 'prisma', 'typescript', 'tailwind'],
    accent: '#F2A900',
  },
  {
    slug: 'planify',
    name: 'PlanIfy',
    tag: 'Meeting scheduling app',
    description: 'A web app for booking meetings: set your availability and event types, then share a link where other people pick a time.',
    built: [
      'A public booking page per person and event, with its own calendar and time-slot table',
      'A dashboard to create and edit event types, set availability and see meetings',
      'Calendar accounts connected through the Nylas API',
      'Sign-in with Auth.js, and forms validated with Zod',
      'A PostgreSQL data model managed with Prisma',
    ],
    years: '2024',
    repo: 'https://github.com/abdelmatine/planify',
    stack: ['nextjs', 'postgresql', 'prisma', 'typescript', 'tailwind'],
    accent: '#2E9AA6',
  },
  {
    slug: 'fixed-app',
    name: 'Fixed App',
    tag: 'Field sales mobile app',
    description: 'My end-of-studies internship project: a mobile app for advisors who sell fixed internet offers in the field.',
    built: [
      'An Ionic and Angular app, packaged with Capacitor for Android and iOS',
      'Screens to prospect, reserve and activate offers',
      'A separate area for subcontractors: requests, planning and jobs',
      'Maps with Leaflet and the device location',
      'Sign-in with a route guard; signature and scan screens',
    ],
    years: '2023–24',
    repo: 'https://github.com/abdelmatine/FixedApp-front-end',
    stack: ['ionic', 'angular', 'typescript'],
    accent: '#E05A4E',
  },
  {
    slug: 'vehicool',
    name: 'VEHICOOL',
    tag: 'Car marketplace front end',
    description: 'The front end of a marketplace to buy, sell or rent cars: search, sign-in and a form to add a listing. It runs on sample data.',
    built: [
      'A home page with search by condition, brand and price, and body types to browse',
      'A carousel fed by sample cars',
      'Sign-in through Clerk',
      'An add-listing form made of reusable fields',
    ],
    years: '2025',
    link: 'https://vehicool.vercel.app/',
    shots: [
      { alt: 'Home page: car search by condition, brand and price above a white electric car' },
      { alt: 'Home page on a phone', phone: true },
    ],
    repo: 'https://github.com/abdelmatine/cargo',
    stack: ['react', 'javascript', 'tailwind'],
    accent: '#7F93A8',
  },
  {
    slug: 'electrocute',
    name: 'ELECTROCUTE',
    tag: 'Electronics store front end',
    description: 'A one-page front end for an electronics store, built in React with sample products.',
    built: [
      'Slider, categories, services, products and blog cards on one page',
      'Light and dark themes',
      'A cart popup',
      'Scroll animations on a responsive Tailwind CSS layout',
    ],
    years: '2024',
    link: 'https://electrocuute.vercel.app',
    shots: [
      { alt: 'Home page: a product slider above category cards for earphones, watches and laptops' },
      { alt: 'Home page on a phone', phone: true },
    ],
    repo: 'https://github.com/abdelmatine/Electrocute',
    stack: ['react', 'javascript', 'tailwind'],
    accent: '#E3261C',
  },
  {
    slug: 'zinine-gym',
    name: 'Zinine Gym',
    tag: 'Gym website front end',
    description: 'A multi-page front end for a gym, filled with sample content: trainers, programmes, membership plans and events.',
    built: [
      'Pages for trainers, programmes, membership and events',
      'A trainer list with filters by discipline',
      'A membership page that compares three plans',
      'A theme switch in the header',
    ],
    link: 'https://zininegym.netlify.app',
    shots: [
      { alt: 'Home page: a dark gym behind the title and two buttons' },
      { alt: 'Trainers page: discipline filters above trainer cards' },
      { alt: 'Home page on a phone', phone: true },
    ],
    stack: ['react'],
    accent: '#9AA3AD',
  },
  {
    slug: 'glimmer-grace',
    name: 'Glimmer & Grace',
    tag: 'Fashion accessories store',
    description: 'An online store for jewellery, bags, sunglasses and scarves, with product pages, a cart, a wishlist and customer accounts.',
    built: [
      'Category pages with price filters and sorting, and product pages',
      'Cart, wishlist and checkout pages',
      'Registration, sign-in and profile pages',
      'API routes for products, collections, orders and reviews',
      'A Supabase database',
    ],
    years: '2025',
    link: 'https://glimmergrace.vercel.app/',
    stack: ['nextjs', 'supabase', 'typescript', 'tailwind'],
    accent: '#E8DCC8',
  },
  // Hidden until its live page holds only its own content.
  {
    slug: 'mono',
    name: 'MONO',
    tag: 'Fashion store front end',
    description: 'A front end for a minimalist fashion store, with product, collection and wishlist pages.',
    built: ['Home, products, collections and wishlist pages', 'Light and dark themes'],
    link: 'https://monoo.lovable.app',
    stack: ['react'],
    accent: '#4FD1D9',
    draft: true,
  },
  // Hidden: no real link or text yet.
  { slug: 'e-books', name: 'E Books', tag: 'Ebook store', description: 'Placeholder.', built: [], stack: ['spring-boot', 'angular'], draft: true },
  { slug: 'e-commerce', name: 'E Commerce', tag: 'Online marketplace', description: 'Placeholder.', built: [], stack: ['spring-boot', 'angular', 'postgresql'], draft: true },
]
