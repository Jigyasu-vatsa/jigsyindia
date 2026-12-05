import { COMPANY_DETAILS, DIRECTORS, SECTORS } from '../data/companyData';
import { CANONICAL_SITE_ORIGIN, getSeoMetadataForView, RouteSeoMetadata } from './seoManager';

export interface StaticRouteDefinition {
  /** Directory path relative to site root, e.g. '' for home, 'about/founder' for /about/founder/ */
  dirPath: string;
  view: string;
  sectorSlug?: string;
  /** Optional override for alias routes (e.g. /about/ canonicalizes to /about/company/) */
  isAlias?: boolean;
  /** Semantic HTML pre-rendered inside #root for instant crawler indexing before React mounts */
  buildStaticBodyHtml: (basePrefix: string) => string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function withBase(basePrefix: string, routePath: string): string {
  const cleanBase = basePrefix && basePrefix !== '/' ? `/${basePrefix.replace(/^\/+|\/+$/g, '')}` : '';
  const cleanRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${cleanBase}${cleanRoute}`;
}

function buildInternalNavHtml(basePrefix: string): string {
  const links: Array<{ label: string; href: string }> = [
    { label: 'Home', href: '/' },
    { label: 'All 6 Corporate Sectors', href: '/sectors/' },
    { label: 'JIGSY Tech', href: '/sectors/tech/' },
    { label: 'JIGSY Consult', href: '/sectors/consult/' },
    { label: 'JIGSY R&D', href: '/sectors/rd/' },
    { label: 'JIGSY DigiTech', href: '/sectors/digitech/' },
    { label: 'JIGSY EduTech', href: '/sectors/edutech/' },
    { label: 'JIGSY Youth', href: '/sectors/youth/' },
    { label: 'About Company', href: '/about/company/' },
    { label: 'Founder — Mr. Jigyasu Vatsa', href: '/about/founder/' },
    { label: 'Board of Directors', href: '/about/directors/' },
    { label: 'How to Engage', href: '/engage/' },
    { label: 'Careers', href: '/careers/' },
    { label: 'Contact Us', href: '/contact/' },
  ];

  const items = links
    .map(
      (link) =>
        `<li><a href="${escapeHtml(withBase(basePrefix, link.href))}">${escapeHtml(link.label)}</a></li>`
    )
    .join('');

  return `<nav aria-label="JIGSY INDIA Site Directory"><ul>${items}</ul></nav>`;
}

function buildStatutoryFooterHtml(): string {
  return `<footer>
    <p><strong>${escapeHtml(COMPANY_DETAILS.name)}</strong> (${escapeHtml(COMPANY_DETAILS.shortName)}) — ${escapeHtml(COMPANY_DETAILS.taglineSanskrit)}</p>
    <p>MCA CIN: ${escapeHtml(COMPANY_DETAILS.cin)} | DPIIT Startup India: ${escapeHtml(COMPANY_DETAILS.dpiit)} | GSTIN: ${escapeHtml(COMPANY_DETAILS.gstin)} | MSME: ${escapeHtml(COMPANY_DETAILS.msme)}</p>
    <p>Registered Office: ${escapeHtml(COMPANY_DETAILS.registeredOffice)} | Email: <a href="mailto:${escapeHtml(COMPANY_DETAILS.officialEmail)}">${escapeHtml(COMPANY_DETAILS.officialEmail)}</a> | Phone: ${escapeHtml(COMPANY_DETAILS.officialPhone)}</p>
  </footer>`;
}

function wrapStaticShell(basePrefix: string, contentHtml: string): string {
  return `<div class="jigsy-ssr-shell" style="max-width:960px;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,-apple-system,sans-serif;line-height:1.65;">
    <header>
      <p><strong>${escapeHtml(COMPANY_DETAILS.name)}</strong> — ${escapeHtml(COMPANY_DETAILS.shortName)}</p>
      ${buildInternalNavHtml(basePrefix)}
    </header>
    <main>${contentHtml}</main>
    ${buildStatutoryFooterHtml()}
  </div>`;
}

function buildSectorBodyHtml(sectorSlug: string, basePrefix: string): string {
  const sector = SECTORS.find((s) => s.slug === sectorSlug) || SECTORS[0];
  const serviceItems = sector.services
    .map(
      (srv) =>
        `<li><h3>${escapeHtml(srv.title.en)}</h3><p>${escapeHtml(srv.description.en)}</p></li>`
    )
    .join('');
  const workItems = sector.featuredProjects
    .map(
      (work) =>
        `<li><strong>${escapeHtml(work.title.en)}</strong> (${escapeHtml(work.status)}): ${escapeHtml(work.shortDescription.en)}</li>`
    )
    .join('');

  return wrapStaticShell(
    basePrefix,
    `<article>
      <h1>${escapeHtml(sector.name)} — ${escapeHtml(COMPANY_DETAILS.shortName)} (${escapeHtml(COMPANY_DETAILS.name)})</h1>
      <p>${escapeHtml(sector.fullDescription.en)}</p>
      <h2>Core Services in ${escapeHtml(sector.name)}</h2>
      <ul>${serviceItems}</ul>
      <h2>Featured Deliverables &amp; Highlights</h2>
      <ul>${workItems}</ul>
      ${
        sector.slug === 'youth'
          ? `<p>Dedicated Student Internship &amp; Youth Exposure Portal: <a href="${escapeHtml(COMPANY_DETAILS.youthPortalUrl)}">${escapeHtml(COMPANY_DETAILS.youthPortalUrl)}</a></p>`
          : `<p><a href="${escapeHtml(withBase(basePrefix, '/contact/'))}">Request a ${escapeHtml(sector.name)} Service Proposal or Institutional MoU</a></p>`
      }
    </article>`
  );
}

/**
 * Complete list of 14 canonical sitemap routes plus non-sitemap alias pages
 * that are pre-rendered into static `dist/<route>/index.html` files during `vite build`.
 * This guarantees HTTP 200 OK (zero 404s, zero redirect chains) on GitHub Pages.
 */
export const STATIC_ROUTES: StaticRouteDefinition[] = [
  {
    dirPath: '',
    view: 'home',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<section>
          <h1>JIGSY INDIA — ${escapeHtml(COMPANY_DETAILS.name)}</h1>
          <p>Official corporate website of <strong>JIGSY</strong> / <strong>JIGSY INDIA</strong> / <strong>JIGS</strong> — <strong>Jigyasu Integrated Global Services Private Limited</strong> (Jigyasu Integrated Global Services Pvt Ltd), an MCA-incorporated and DPIIT Startup India recognized multi-sector enterprise headquartered in Darbhanga, Bihar, India.</p>
          <h2>Six Integrated Corporate Divisions</h2>
          <ul>
            ${SECTORS.map(
              (s) =>
                `<li><a href="${escapeHtml(withBase(base, `/sectors/${s.slug}/`))}"><strong>${escapeHtml(s.name)}</strong></a> — ${escapeHtml(s.shortDescription.en)}</li>`
            ).join('')}
          </ul>
          <h2>Leadership &amp; Official Portals</h2>
          <ul>
            <li><a href="${escapeHtml(withBase(base, '/about/company/'))}">About ${escapeHtml(COMPANY_DETAILS.name)}</a></li>
            <li><a href="${escapeHtml(withBase(base, '/about/founder/'))}">Founder — Mr. Jigyasu Vatsa (M.Tech CSE · MBA · Researcher)</a> (<a href="${escapeHtml(COMPANY_DETAILS.founderPortfolioUrl)}">jigyasu.jigsy.in</a>)</li>
            <li><a href="${escapeHtml(withBase(base, '/about/directors/'))}">Board of Directors — Mr. Subhash Chandra Jha &amp; Mr. Jigyasu Vatsa</a></li>
            <li><a href="${escapeHtml(COMPANY_DETAILS.youthPortalUrl)}">JIGSY Youth Internship Portal (youth.jigsy.in)</a></li>
          </ul>
        </section>`
      ),
  },
  {
    dirPath: 'about/company',
    view: 'about-company',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>About JIGSY INDIA — ${escapeHtml(COMPANY_DETAILS.name)}</h1>
          <p>Conceived on ${escapeHtml(COMPANY_DETAILS.conceptionDate)} and incorporated in ${escapeHtml(COMPANY_DETAILS.incorporationYear)}, ${escapeHtml(COMPANY_DETAILS.name)} (JIGSY INDIA / JIGS Pvt Ltd) is a DPIIT Startup India recognized multi-sector organization uniting technology engineering, statutory business consultancy, applied research, global ISBN publishing, institutional EduTech, and youth exposure.</p>
          <h2>Statutory Registrations &amp; Corporate Identity</h2>
          <ul>
            <li>Legal Name: ${escapeHtml(COMPANY_DETAILS.name)}</li>
            <li>Corporate Identification Number (CIN): ${escapeHtml(COMPANY_DETAILS.cin)}</li>
            <li>DPIIT Startup India Certificate: ${escapeHtml(COMPANY_DETAILS.dpiit)}</li>
            <li>GSTIN: ${escapeHtml(COMPANY_DETAILS.gstin)}</li>
            <li>MSME UDYAM Registration: ${escapeHtml(COMPANY_DETAILS.msme)}</li>
            <li>Sanskrit Motto: ${escapeHtml(COMPANY_DETAILS.taglineSanskrit)}</li>
          </ul>
        </article>`
      ),
  },
  {
    dirPath: 'about/founder',
    view: 'about-founder',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Founder — Mr. Jigyasu Vatsa | ${escapeHtml(COMPANY_DETAILS.shortName)}</h1>
          <p><strong>Mr. Jigyasu Vatsa</strong> (M.Tech (CSE) · MBA · Researcher) is the Founder, Chairperson, Director, and Chief Technology Architect of ${escapeHtml(COMPANY_DETAILS.name)} (JIGSY INDIA).</p>
          <h2>Academic Foundation, Experience &amp; Authorship</h2>
          <ul>
            <li>Completed 12th from Kendriya Vidyalaya (KVS) with Computer Science, followed by B.Tech (CSE with add-on AI/ML) and industry internships at IRCTC (May 2019 – June 2021).</li>
            <li>Pursuing M.Tech (CSE) from Sandip University alongside MBA.</li>
            <li>Author of <em>Mastering DSA Without Fear</em> (Amazon KDP Global ISBN, June 2026) and 5 peer-reviewed research publications across Springer Nature (WoS), Taylor &amp; Francis (Scopus), GTISD, FAIR, and Vedanjali Research Journal.</li>
            <li>Founder’s Official Portfolio: <a href="${escapeHtml(COMPANY_DETAILS.founderPortfolioUrl)}">${escapeHtml(COMPANY_DETAILS.founderPortfolioUrl)}</a></li>
          </ul>
        </article>`
      ),
  },
  {
    dirPath: 'about/directors',
    view: 'about-directors',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Board of Directors — ${escapeHtml(COMPANY_DETAILS.name)}</h1>
          <p>${escapeHtml(COMPANY_DETAILS.shortName)} is governed by two Directors uniting strategic administrative discipline, corporate compliance oversight, and deep computer science leadership.</p>
          <ul>
            ${DIRECTORS.map(
              (d) =>
                `<li><h2>${escapeHtml(d.name)}</h2><p><strong>${escapeHtml(d.role.en)}</strong></p><p>${escapeHtml(d.bio.en)}</p></li>`
            ).join('')}
          </ul>
        </article>`
      ),
  },
  {
    dirPath: 'sectors',
    view: 'sectors',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Corporate Sectors &amp; Services — ${escapeHtml(COMPANY_DETAILS.shortName)}</h1>
          <p>Explore all six integrated operating divisions of ${escapeHtml(COMPANY_DETAILS.name)} (JIGSY INDIA / JIGS Pvt Ltd).</p>
          <ul>
            ${SECTORS.map(
              (s) =>
                `<li><h2><a href="${escapeHtml(withBase(base, `/sectors/${s.slug}/`))}">${escapeHtml(s.name)}</a></h2><p>${escapeHtml(s.fullDescription.en)}</p></li>`
            ).join('')}
          </ul>
        </article>`
      ),
  },
  ...SECTORS.map<StaticRouteDefinition>((sector) => ({
    dirPath: `sectors/${sector.slug}`,
    view: 'sector-detail',
    sectorSlug: sector.slug,
    buildStaticBodyHtml: (base) => buildSectorBodyHtml(sector.slug, base),
  })),
  {
    dirPath: 'engage',
    view: 'how-to-engage',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>How to Engage &amp; Collaborate with ${escapeHtml(COMPANY_DETAILS.shortName)}</h1>
          <p>Partner with ${escapeHtml(COMPANY_DETAILS.name)} for enterprise software engineering, institutional MoUs, academic R&amp;D collaborations, GST &amp; corporate compliance, ISBN publishing, and campus incubation centers.</p>
          <p><a href="${escapeHtml(withBase(base, '/contact/'))}">Open the Official Service Request &amp; MoU Desk</a></p>
        </article>`
      ),
  },
  {
    dirPath: 'careers',
    view: 'careers',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Careers &amp; Talent Pool — ${escapeHtml(COMPANY_DETAILS.shortName)}</h1>
          <p>Explore career opportunities and submit your professional profile to the ${escapeHtml(COMPANY_DETAILS.name)} Talent Pool across Software, Consultancy, R&amp;D, Digital Media, and EduTech divisions.</p>
          <p>Students seeking structured industrial internships and exposure can register directly on our dedicated youth platform at <a href="${escapeHtml(COMPANY_DETAILS.youthPortalUrl)}">${escapeHtml(COMPANY_DETAILS.youthPortalUrl)}</a>.</p>
        </article>`
      ),
  },
  {
    dirPath: 'contact',
    view: 'contact',
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Contact ${escapeHtml(COMPANY_DETAILS.shortName)} — Official Service Request &amp; Corporate Desk</h1>
          <p>Submit project proposals, institutional MoU inquiries, legal/GST consultancy requests, or corporate collaborations directly to ${escapeHtml(COMPANY_DETAILS.name)}.</p>
          <ul>
            <li>Registered Office: ${escapeHtml(COMPANY_DETAILS.registeredOffice)}</li>
            <li>Official Email: <a href="mailto:${escapeHtml(COMPANY_DETAILS.officialEmail)}">${escapeHtml(COMPANY_DETAILS.officialEmail)}</a></li>
            <li>Official Phone: ${escapeHtml(COMPANY_DETAILS.officialPhone)}</li>
          </ul>
        </article>`
      ),
  },
  // Non-sitemap alias routes so legacy/shorthand URLs return HTTP 200 with canonical pointer instead of 404/redirect
  {
    dirPath: 'about',
    view: 'about-company',
    isAlias: true,
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>About ${escapeHtml(COMPANY_DETAILS.shortName)} — ${escapeHtml(COMPANY_DETAILS.name)}</h1>
          <p>Explore the corporate profile, Founder Mr. Jigyasu Vatsa, and Board of Directors of ${escapeHtml(COMPANY_DETAILS.name)}.</p>
          <p><a href="${escapeHtml(withBase(base, '/about/company/'))}">Continue to About Company</a></p>
        </article>`
      ),
  },
  {
    dirPath: 'founder',
    view: 'about-founder',
    isAlias: true,
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Founder — Mr. Jigyasu Vatsa | ${escapeHtml(COMPANY_DETAILS.shortName)}</h1>
          <p>Founder, Chairperson, Director &amp; Chief Technology Architect of ${escapeHtml(COMPANY_DETAILS.name)}.</p>
          <p><a href="${escapeHtml(withBase(base, '/about/founder/'))}">View Complete Founder Profile</a></p>
        </article>`
      ),
  },
  {
    dirPath: 'directors',
    view: 'about-directors',
    isAlias: true,
    buildStaticBodyHtml: (base) =>
      wrapStaticShell(
        base,
        `<article>
          <h1>Board of Directors — ${escapeHtml(COMPANY_DETAILS.shortName)}</h1>
          <p>Mr. Subhash Chandra Jha and Mr. Jigyasu Vatsa — Board of Directors of ${escapeHtml(COMPANY_DETAILS.name)}.</p>
          <p><a href="${escapeHtml(withBase(base, '/about/directors/'))}">View Board of Directors</a></p>
        </article>`
      ),
  },
  {
    dirPath: 'internships',
    view: 'sector-detail',
    sectorSlug: 'youth',
    isAlias: true,
    buildStaticBodyHtml: (base) => buildSectorBodyHtml('youth', base),
  },
];

/** Canonical non-alias routes that belong in sitemap.xml */
export const CANONICAL_SITEMAP_ROUTES = STATIC_ROUTES.filter((r) => !r.isAlias);

function replaceOrInsertTag(html: string, pattern: RegExp, replacement: string): string {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function buildRouteBreadcrumbScript(meta: RouteSeoMetadata): string {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: meta.breadcrumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
  return `<script id="jigsy-dynamic-breadcrumb-ld" type="application/ld+json">${JSON.stringify(payload)}</script>`;
}

/**
 * Transforms the built Vite `index.html` into a route-specific static HTML document
 * with unique `<title>`, `<meta name="description">`, self-referencing `<link rel="canonical">`,
 * OpenGraph/Twitter cards, hreflang links, `BreadcrumbList` JSON-LD, root-relative asset paths,
 * and pre-rendered semantic HTML inside `<div id="root">`.
 */
export function renderStaticHtmlForRoute(
  baseHtml: string,
  route: StaticRouteDefinition,
  basePrefix: string = '/'
): string {
  const meta = getSeoMetadataForView(route.view, route.sectorSlug, 'en', CANONICAL_SITE_ORIGIN);
  const escapedTitle = escapeHtml(meta.title);
  const escapedDesc = escapeHtml(meta.description);
  const escapedKeywords = escapeHtml(meta.keywords);
  const escapedCanonical = escapeHtml(meta.canonicalUrl);
  const escapedRobots = escapeHtml(meta.robots);

  let html = baseHtml;

  // Ensure manifest/favicon paths resolve from site root even in nested directories (/about/founder/)
  const normalizedBase = basePrefix === './' ? '/' : basePrefix.endsWith('/') ? basePrefix : `${basePrefix}/`;
  html = html
    .replace(/href="\.\/site\.webmanifest"/g, `href="${normalizedBase}site.webmanifest"`)
    .replace(/href="\.\/assets\//g, `href="${normalizedBase}assets/`);

  // Replace primary SEO head tags with route-specific values
  html = replaceOrInsertTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapedDesc}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="keywords"[^>]*>/i,
    `<meta name="keywords" content="${escapedKeywords}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${escapedRobots}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="googlebot"[^>]*>/i,
    `<meta name="googlebot" content="${escapedRobots}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="bingbot"[^>]*>/i,
    `<meta name="bingbot" content="${escapedRobots}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapedCanonical}" />`
  );
  html = html
    .replace(
      /<link\s+rel="alternate"\s+hreflang="en-IN"[^>]*>/i,
      `<link rel="alternate" hreflang="en-IN" href="${escapedCanonical}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="hi-IN"[^>]*>/i,
      `<link rel="alternate" hreflang="hi-IN" href="${escapedCanonical}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"[^>]*>/i,
      `<link rel="alternate" hreflang="x-default" href="${escapedCanonical}" />`
    );

  // OpenGraph & Twitter Cards
  html = replaceOrInsertTag(
    html,
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapedCanonical}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapedDesc}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapedTitle}" />`
  );
  html = replaceOrInsertTag(
    html,
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapedDesc}" />`
  );

  // Inject route-specific BreadcrumbList JSON-LD
  const breadcrumbTag = buildRouteBreadcrumbScript(meta);
  if (/<script id="jigsy-dynamic-breadcrumb-ld"[\s\S]*?<\/script>/i.test(html)) {
    html = html.replace(/<script id="jigsy-dynamic-breadcrumb-ld"[\s\S]*?<\/script>/i, breadcrumbTag);
  } else {
    html = html.replace('</head>', `    ${breadcrumbTag}\n  </head>`);
  }

  // Pre-populate #root with unique, crawlable semantic HTML (cleanly replaced on React mount)
  const staticBody = route.buildStaticBodyHtml(normalizedBase);
  html = html.replace(/<div id="root">[\s\S]*?<\/div>/i, `<div id="root">${staticBody}</div>`);

  return html;
}
