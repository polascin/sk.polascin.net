# Lokálne vývojárske nástroje

Kontrola kvality PHP kódu **bez Composera** — nástroje sa sťahujú ako samostatné
PHAR súbory (sú v `.gitignore`, na server sa nedeployujú). Projekt **nemá**
`composer.json` zámerne. Ak PHPStan PHAR vypíše NOTE o Turbo / Composer, ignoruj
ho: nie je to chyba ani dôvod pridávať Composer.

## Inštalácia (raz)

```powershell
.\tools\install-dev-tools.ps1
```

Stiahne `phpstan.phar` + `php-cs-fixer.phar` do `tools/` a vygeneruje
`phpstan-baseline.neon` (existujúce nálezy sa ignorujú → hlásia sa len NOVÉ chyby).

## Každodenné použitie

```powershell
.\tools\quality.ps1                         # PHPStan + dry-run formátovania (nič nemení)
.\tools\quality.ps1 -Fix -AllowRenormalize  # až po schválenom `git add --renormalize .`
```

`-Fix` bez `-AllowRenormalize` sa odmietne: na Windows je diff často len CRLF→LF.

## Kontrola živých odkazov na Linuxe

`python3 tools/check-links.py` vykreslí verejné PHP stránky aj z iného pracovného
adresára, z úvodnej stránky na produkcii načíta odkaz na zobrazený citát a overí
kanonickú adresu na stránke citátu. Do kontroly pridá aj ciele zo sitemap, atribúty `cite`, ikony a štartovaciu adresu z webového manifestu a odkaz na
ochranu súkromia v nastaveniach analytiky.
Vyžaduje PHP CLI, Python 3 a curl. Kontroluje miestne súbory a kotvy, číselný
parameter odkazov na citáty, alternatívne texty obrázkov a bezpečné otváranie
odkazov. Pri odkazoch na vlastný web, externých adresách a cieľoch zo sitemap
sleduje presmerovania. Zahrnie aj obrázky pre sociálne siete. Vlastný cieľ
alebo cieľ zo sitemap mimo 2xx, externý HTTP 404 či 410 a chyba miestneho
odkazu ukončia kontrolu s kódom 1. Ostatné externé odpovede posúď samostatne.

`node --test tools/test-clarity.cjs` overí načítanie analytiky po súhlase,
odvolanie v inej karte, uplynutie súhlasu aj odmietnutia v otvorenej karte,
nečitateľnú sprostredkujúcu adresu, zrušenie dialógu a umiestnenie nastavení v pätičke stránky.

`python3 tools/test-refbook.py` overí HTTP stavy 200, 404 a 503 na lokálnom
PHP serveri so syntetickými odpoveďami databázy. Kontroluje aj titulky a nadpisy chybových stránok a údaje
JSON-LD pri chýbajúcom či prázdnom názve knihy. Nepotrebuje prihlasovacie údaje.

## Produkčný smoke (plný browser UA)

```powershell
.\tools\smoke-prod.ps1
```

Kontroluje 200 / 301 / 403 / 404 a **509** na `/.github` (OpenResty edge,
nie chyba `.htaccess`). Na GET `/` overí aj CORP / CSP / nosniff / Referrer-Policy,
počet `kidneybiopsy.en.jpg` (2 strips) a root-absolútne `/styles.css` + `/docs/mel.pdf`.
Na `privacy.php` / `terms.php` overí krížové odkazy (`/terms`, `/privacy`) a odkaz na citát na úvodnej stránke (`/#citat`).
Na `refbook.sk.php?data=1` overí dynamický `<title>` / description, `/styles.css`,
`rel=canonical`; pri `?data=abc` (404) generický title bez canonical. Skip-link
outline `#6a0dad` a `Cache-Control max-age` idú cez versioned `/styles.css?v=`
(holé `/styles.css` môže byť edge-cached). Overí aj jeden Fedora odkaz v pätičke,
`twitter:image:alt`, versioned `/favicon.ico?v=` + apple-touch-icon + versioned
`rel="icon"` 192×192 / 512×512 (`android-chrome-*.png`) a versioned
`/favicon/site.webmanifest.php?v=` (ikony s `?v=filemtime`; rewrite zo `.webmanifest`; Cache-Control len z htaccess; `theme_color` / `background_color` `#f5fffa`,
`start_url`, `id`, `scope`, `lang`, `description`, icon `purpose`, `Content-Type`
`application/manifest+json`, Cache-Control). HEAD `/favicon.ico` → 200. Overí
OG/Twitter na privacy/terms a na `refbook.sk.php` (dynamický `og:title` /
`og:url` pri `?data=1`; 404 bez `og:url` s generickým `og:title`)
a `/js/current.js` (okamžitý
`updateDateTime` pred `setInterval`, `formatToParts`, null-safe DOM, obnovu
`daynumber` v každom ticku, lokálny ISO týždeň bez `getUTCDay`, Cache-Control;
telo JS sa číta výhradne z verziovaného `?v=` URL, bez fallbacku na holé
`/js/current.js` kvôli edge cache) a na homepage verziovaný
`src="/js/current.js?v="` plus vek so zachovanou desatinnou časťou
(`(N<small>.xxx</small>)`), JSON-LD e-mail bez `mailto:` plus `description` /
`inLanguage` / `knowsAbout`, `hreflang` sk/x-default, HTML `Cache-Control:
no-cache, must-revalidate` na PHP, Quotation JSON-LD na refbooku (Book `isbn`
bez textového prefixu `ISBN `, Book aj Quotation `inLanguage` vrátane mapovania
cz→cs), Cache-Control pre `mel.pdf` a `sitemap.xml`, `color-scheme: light`,
`loading=lazy` na odborných obrázkoch (`dial.jpeg`, `klinef.jpeg`, …),
nadpisy bez preskoku úrovní (Amazon knihy `h2`, podsekcie nefamb `h3`),
JSON-LD `@graph` (`WebSite` + `WebPage` + `Person`, `publisher`/`isPartOf`/
`mainEntity` `@id`), `sameAs` vrátane `https://polascin.sk/` a `https://polascin.org/` (assert scoped
do `sameAs`, nie nav `href`), `application-name` / `apple-mobile-web-app-title` podľa manifestu, `mobile-web-app-capable` / `apple-mobile-web-app-capable` / `apple-mobile-web-app-status-bar-style` (zhoda s `display: standalone`), `format-detection` `telephone=no`, `msapplication-TileColor` `#f5fffa`, `msapplication-TileImage` versioned `android-chrome-192x192.png`, `msapplication-config` `none` (bez `/browserconfig.xml`), Lipton TX na homepage vypnutý PHP (nie HTML komentárom), `title` na krížových odkazoch privacy↔terms (+ Microsoft Clarity docs s `noopener`), na `privacy.php` / `terms.php` `@graph`
`WebPage` + `BreadcrumbList` (`isPartOf` `#website`, Domov → právna stránka),
na `refbook.sk.php?data=` `@graph` `WebPage` + `BreadcrumbList` + `Quotation`
(`isPartOf` `#website`, Domov → Citát, `mainEntity` `#quotation`),
viditeľnú navigáciu `aria-label="Navigačná cesta"` (Domov → aktuálna stránka)
na privacy/terms/úspešnom refbooku (nie na refbook 404), breadcrumb oddeľovač
`<li aria-hidden="true">/</li>`, homepage `blockquote.quotebox` `lang="sk"`
s `cite=` na refbook URL (úspešný refbook: `cite=` kanonickej URL citátu),
`meta name="date"` a `og:updated_time` z `filemtime` (ISO-8601 s offsetom)
na home/privacy/terms/refbook, `og:image:type` `image/jpeg`, focus outline Clarity `#6a0dad` (zhoda so skip-link), `main`
`aria-label="Hlavný obsah"`, footer `aria-label="Pätička stránky"`, bio
`title` na kontaktných/Amazon odkazoch, Permissions-Policy
`browsing-topics=()` / `interest-cohort=()`, `robots.txt` s
`Allow: /docs/mel.pdf` pri `Disallow: /docs/`, RFC 9116
`/.well-known/security.txt` (HTTP `/security.txt` → 403; `Contact: mailto:lubomir@polascin.net`,
`text/plain`), vlastnú `404.php` cez `ErrorDocument 404` (UTF-8, noindex), a verziovaný
`clarity-consent.js` s natívnym dialógom, obsluhou udalosti `cancel`,
prístupným názvom a opisom a verziovaným CSS. Správanie pri stlačení Escape
a návrat zamerania na tlačidlo nastavení overuje `tools/test-clarity.cjs`.
Súbor `smoke-prod.ps1` musí ostať UTF-8 s BOM
(Windows PowerShell 5.1 + slovenské znaky). Skrátený UA → 466.
Detaily: `docs/manual-steps-clarity-and-polascin-sk.md` sekcia C.

## Konfigurácia

| Súbor | Účel |
|-------|------|
| `phpstan.neon.dist` | PHPStan — úroveň 4 (postupne zvyšuj k 9) |
| `phpstan-baseline.neon` | zoznam ignorovaných existujúcich nálezov (regeneruje install skript) |
| `.php-cs-fixer.dist.php` | PHP-CS-Fixer — konzervatívna sada nízkorizikových pravidiel |
