import { css, cx } from '@emotion/css'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import marcPortrait from './assets/marc-veens.jpeg'

type Listing = {
  id: string
  title: string
  description: string
  priceInCents: number | null
  location: string
  seller: string
  url: string
  imageUrl: string | null
  emoji?: string
  tone?: string
  category?: string
}

const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

const demoListings: Listing[] = [
  {
    id: 'demo-1',
    title: 'Retro racefiets — klaar voor de zomer',
    description: 'Licht frame, soepel geschakeld en door Marc persoonlijk goedgekeurd.',
    priceInCents: 24500,
    location: 'Amersfoort',
    seller: 'Fietsen van Frits',
    url: 'https://www.marktplaats.nl/',
    imageUrl: assetUrl('demo/fiets.jpg'),
    category: 'Fietsen',
  },
  {
    id: 'demo-2',
    title: 'Partij keukenspullen — alles in één koop',
    description: 'Pannen, schalen en keukengerei. Gebruikt, maar nog prima voor een starter.',
    priceInCents: 3500,
    location: 'Utrecht',
    seller: 'Keukenopruiming',
    url: 'https://www.marktplaats.nl/',
    imageUrl: assetUrl('demo/keukenspullen.jpg'),
    category: 'Huis',
  },
  {
    id: 'demo-3',
    title: 'Oude auto — rijdt nog, vraag niet hoe',
    description: 'Gebruikt exemplaar met karakter. Ideaal als klusauto of bijzonder project.',
    priceInCents: 85000,
    location: 'Zwolle',
    seller: 'Autohandel De Meuk',
    url: 'https://www.marktplaats.nl/',
    imageUrl: assetUrl('demo/auto.jpg'),
    category: 'Hobby',
  },
  {
    id: 'demo-4',
    title: 'Losse stoel, zit verrassend goed',
    description: 'Heeft wat gebruikssporen, maar kan zonder problemen nog een ronde mee.',
    priceInCents: 2500,
    location: 'Haarlem',
    seller: 'Mooi Gevonden',
    url: 'https://www.marktplaats.nl/',
    imageUrl: assetUrl('demo/stoel.jpg'),
    category: 'Huis',
  },
  {
    id: 'demo-5',
    title: 'Compacte analoge camera',
    description: 'Makkelijk mee te nemen, inclusief leren etui en nieuw rolletje.',
    priceInCents: 7400,
    location: 'Rotterdam',
    seller: 'Klik & Klaar',
    url: 'https://www.marktplaats.nl/',
    imageUrl: assetUrl('demo/camera.jpg'),
    category: 'Hobby',
  },
  {
    id: 'demo-6',
    title: 'Doos oude platen — ongesorteerd',
    description: 'Van alles wat. Niet getest en alleen als complete doos op te halen.',
    priceInCents: 5500,
    location: 'Deventer',
    seller: 'Oud & Goud',
    url: 'https://www.marktplaats.nl/',
    imageUrl: assetUrl('demo/platen.jpg'),
    category: 'Audio',
  },
]

const categories = ['Alles', 'Fietsen', 'Huis', 'Audio', 'Hobby', 'Verzamelen']

const formatPrice = (priceInCents: number | null) => {
  if (priceInCents === null) return 'Bieden'
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: priceInCents % 100 === 0 ? 0 : 2,
  }).format(priceInCents / 100)
}

const Logo = () => (
  <a className={classes.logo} href="#top" aria-label="Marcplaats, terug naar boven">
    <span className={classes.logoMark} aria-hidden="true">
      <span className={classes.logoArc} />
      <span className={classes.logoDot} />
    </span>
    <span>
      <strong>marc</strong>plaats
    </span>
    <img className={classes.logoPortrait} src={marcPortrait} alt="Marc Veens" />
  </a>
)

function App() {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Alles')
  const [listings, setListings] = useState<Listing[]>(demoListings)
  const [isLoading, setIsLoading] = useState(false)
  const [isDemo, setIsDemo] = useState(true)

  useEffect(() => {
    if (!submittedQuery) return

    const controller = new AbortController()
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
    setIsLoading(true)

    if (!apiBaseUrl && import.meta.env.BASE_URL !== '/') {
      const normalizedQuery = submittedQuery.toLocaleLowerCase('nl-NL')
      const filteredDemoListings = demoListings.filter((listing) =>
        `${listing.title} ${listing.description} ${listing.category}`
          .toLocaleLowerCase('nl-NL')
          .includes(normalizedQuery),
      )
      setListings(filteredDemoListings.length > 0 ? filteredDemoListings : demoListings)
      setIsDemo(true)
      setIsLoading(false)
      return
    }

    fetch(`${apiBaseUrl ?? '/api'}/listings?q=${encodeURIComponent(submittedQuery)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('API unavailable')
        return response.json()
      })
      .then(({ listings: apiListings }: { listings: Listing[] }) => {
        setListings(apiListings.length > 0 ? apiListings : demoListings)
        setIsDemo(apiListings.length === 0)
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        const normalizedQuery = submittedQuery.toLocaleLowerCase('nl-NL')
        const filteredDemoListings = demoListings.filter((listing) =>
          `${listing.title} ${listing.description} ${listing.category}`
            .toLocaleLowerCase('nl-NL')
            .includes(normalizedQuery),
        )
        setListings(filteredDemoListings.length > 0 ? filteredDemoListings : demoListings)
        setIsDemo(true)
      })
      .finally(() => setIsLoading(false))

    return () => controller.abort()
  }, [submittedQuery])

  const visibleListings = useMemo(() => {
    if (activeCategory === 'Alles' || !isDemo) return listings
    return listings.filter((listing) => listing.category === activeCategory)
  }, [activeCategory, isDemo, listings])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmedQuery = query.trim()
    if (trimmedQuery) {
      setActiveCategory('Alles')
      setSubmittedQuery(trimmedQuery)
    }
  }

  return (
    <div id="top">
      <header className={classes.header}>
        <div className={classes.headerRibbon} />
        <div className={classes.utilityBar}>
          <div>
            <span>Help en info</span>
            <span>Voorwaarden</span>
            <span>Veiligheidscentrum</span>
          </div>
          <div>
            <span>♡ Favorieten</span>
            <span>Berichten</span>
            <span>Meldingen</span>
          </div>
        </div>
        <div className={classes.headerInner}>
          <Logo />
          <nav className={classes.nav} aria-label="Hoofdnavigatie">
            <a href="#vondsten">Inloggen</a>
            <a className={classes.placeAdLink} href="https://www.marktplaats.nl/plaats">
              Plaats advertentie
            </a>
          </nav>
        </div>
        <form className={classes.headerSearch} onSubmit={handleSubmit}>
          <select aria-label="Categorie">
            <option>Alle categorieën</option>
            <option>Huis en Inrichting</option>
            <option>Fietsen en Brommers</option>
            <option>Audio, Tv en Foto</option>
          </select>
          <label className={classes.visuallyHidden} htmlFor="header-search">
            Zoekterm
          </label>
          <input
            id="header-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Wat zoek je?"
          />
          <input aria-label="Postcode" placeholder="Postcode" />
          <select aria-label="Afstand">
            <option>Alle afstanden</option>
            <option>10 km</option>
            <option>25 km</option>
            <option>50 km</option>
          </select>
          <button type="submit" aria-label="Zoeken">⌕</button>
        </form>
      </header>

      <main>
        <section className={classes.hero}>
          <div className={classes.heroContent}>
            <div className={classes.heroCopy}>
              <div className={classes.eyebrow}>De plek van Marc</div>
              <h1>Welkom op<br /><strong>Marcplaats</strong></h1>
              <p>
                Marcs opvallendste advertenties, koopjes en tweedehands parels.
                Rechtstreeks gevonden op Marktplaats.
              </p>
              <form className={classes.search} onSubmit={handleSubmit}>
                <label className={classes.visuallyHidden} htmlFor="search">
                  Waar ben je naar op zoek?
                </label>
                <input
                  id="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Zoek in Marcs vondsten"
                />
                <button type="submit">Zoeken</button>
              </form>
            </div>
            <div className={classes.heroPortrait}>
              <span className={classes.heroSticker}>Marc selecteert</span>
              <img src={marcPortrait} alt="Marc Veens" />
              <div className={classes.heroPortraitCaption}>
                <strong>Marc Veens</strong>
                <span>Topverkoper • Actief sinds vandaag</span>
              </div>
            </div>
          </div>
        </section>

        <section className={classes.listingSection} id="vondsten">
          <div className={classes.sectionHeading}>
            <div>
              <h2>Ontdek de nieuwste vondsten</h2>
              <span className={classes.sectionSubline}>Advertenties die Marc voor jou heeft uitgezocht</span>
            </div>
            <span className={classes.count}>
              {isLoading ? 'Zoeken…' : `${visibleListings.length} vondsten`}
            </span>
          </div>

          <div className={classes.categories} aria-label="Filter op categorie">
            {categories.map((category) => (
              <button
                className={cx(classes.categoryButton, {
                  [classes.categoryButtonActive]: activeCategory === category,
                })}
                key={category}
                onClick={() => setActiveCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>

          {isDemo && (
            <div className={classes.demoNotice}>
              Voorbeeldweergave — voeg een Marktplaats OAuth-token toe om live advertenties
              te tonen.
            </div>
          )}

          <div className={cx(classes.grid, { [classes.gridLoading]: isLoading })}>
            {visibleListings.map((listing, index) => (
              <article className={classes.card} key={listing.id}>
                <a href={listing.url} target="_blank" rel="noreferrer">
                  <div
                    className={classes.cardVisual}
                    style={{ background: listing.tone ?? '#e8edf2' }}
                  >
                    {listing.imageUrl ? (
                      <img src={listing.imageUrl} alt="" />
                    ) : (
                      <span aria-hidden="true">{listing.emoji ?? '📦'}</span>
                    )}
                    {index < 2 && (
                      <span className={classes.featured}>
                        <img src={marcPortrait} alt="" /> Tip van Marc
                      </span>
                    )}
                    <button
                      className={classes.favorite}
                      type="button"
                      aria-label={`Bewaar ${listing.title}`}
                      onClick={(event) => event.preventDefault()}
                    >
                      ♡
                    </button>
                  </div>
                  <div className={classes.cardBody}>
                    <div className={classes.cardMeta}>
                      <span>{listing.location}</span>
                      <span>Vandaag</span>
                    </div>
                    <h3>{listing.title}</h3>
                    <p>{listing.description}</p>
                    <div className={classes.cardFooter}>
                      <strong>{formatPrice(listing.priceInCents)}</strong>
                      <span>{listing.seller}</span>
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className={classes.about} id="over-marc">
          <div className={classes.aboutPortraitWrap}>
            <img src={marcPortrait} alt="Marc Veens" />
            <span className={classes.aboutBadge}>✓ Geverifieerde Marc</span>
          </div>
          <div className={classes.aboutCopy}>
            <span className={classes.kicker}>Over de verkoper</span>
            <h2>Marc Veens</h2>
            <div className={classes.sellerStats}>
              <span>★★★★★ 5,0</span>
              <span>6 advertenties</span>
              <span>Vandaag actief</span>
            </div>
            <p>
              Ik zie de parels tussen de spullen. Daarom verzamel ik hier mijn leukste
              Marktplaats-vondsten: van designklassieker tot koopje waar je direct blij
              van wordt.
            </p>
            <a href="#vondsten">Bekijk Marcs vondsten <span>→</span></a>
          </div>
        </section>
      </main>

      <footer className={classes.footer}>
        <div className={classes.footerLinks}>
          <div>
            <strong>Over Marcplaats</strong>
            <a href="#over-marc">Over Marc</a>
            <a href="#vondsten">Marcs vondsten</a>
            <a href="#top">Hoe het werkt</a>
          </div>
          <div>
            <strong>Populaire categorieën</strong>
            <a href="#vondsten">Fietsen</a>
            <a href="#vondsten">Huis en inrichting</a>
            <a href="#vondsten">Auto's</a>
          </div>
          <div>
            <strong>Veilig handelen</strong>
            <a href="https://www.marktplaats.nl/">Kopen via Marktplaats</a>
            <a href="https://www.marktplaats.nl/">Veiligheidscentrum</a>
            <a href="https://www.marktplaats.nl/">Help en info</a>
          </div>
        </div>
        <div className={classes.footerBottom}>
          <div className={classes.footerIdentity}>
            <img src={marcPortrait} alt="" />
            <Logo />
          </div>
          <p>Marcplaats is een onafhankelijke fanpagina en niet verbonden aan Marktplaats.</p>
          <span>© {new Date().getFullYear()} Marcplaats</span>
        </div>
      </footer>
    </div>
  )
}

const classes = {
  header: css({
    position: 'sticky',
    top: 0,
    zIndex: 20,
    background: 'var(--mp-background)',
    borderBottom: '1px solid var(--mp-border-soft)',
  }),
  headerRibbon: css({
    height: 5,
    background: 'var(--mp-brand)',
  }),
  utilityBar: css({
    width: 'min(991px, calc(100% - 32px))',
    height: 30,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    color: 'var(--mp-text-secondary)',
    fontSize: 12,
    '> div': {
      display: 'flex',
      gap: 18,
    },
    '@media (max-width: 700px)': {
      display: 'none',
    },
  }),
  headerInner: css({
    width: 'min(991px, calc(100% - 32px))',
    height: 54,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  }),
  logo: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: 'var(--mp-text)',
    fontFamily: '"Bree Serif", serif',
    fontSize: 28,
    fontWeight: 400,
    letterSpacing: '-.5px',
    textDecoration: 'none',
    strong: {
      color: 'var(--mp-brand-hover)',
      fontWeight: 400,
    },
  }),
  logoMark: css({
    position: 'relative',
    width: 38,
    height: 38,
    display: 'inline-block',
  }),
  logoArc: css({
    position: 'absolute',
    inset: '5px 2px 3px',
    border: '5px solid var(--mp-brand)',
    borderBottomColor: 'transparent',
    borderRadius: '50%',
    transform: 'rotate(-14deg)',
  }),
  logoDot: css({
    position: 'absolute',
    width: 8,
    height: 8,
    right: 1,
    bottom: 3,
    borderRadius: '50%',
    background: 'var(--mp-text)',
  }),
  logoPortrait: css({
    width: 54,
    height: 54,
    marginLeft: 7,
    border: '3px solid var(--mp-surface)',
    borderRadius: '50%',
    objectFit: 'cover',
    boxShadow: '0 0 0 2px var(--mp-brand)',
  }),
  nav: css({
    display: 'flex',
    alignItems: 'center',
    gap: 24,
    color: 'var(--mp-text)',
    fontSize: 12,
    fontWeight: 400,
    a: {
      textDecoration: 'none',
      transition: 'color 160ms ease',
      ':hover': { color: 'var(--mp-link)', textDecoration: 'underline' },
    },
    '@media (max-width: 720px)': {
      'a:not(:last-child)': { display: 'none' },
    },
  }),
  placeAdLink: css({
    padding: '10px 18px',
    color: 'var(--mp-text)',
    background: 'var(--mp-brand)',
    borderRadius: 4,
    boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.12)',
    ':hover': {
      color: 'var(--mp-text) !important',
      background: 'var(--mp-brand-hover)',
      textDecoration: 'none !important',
    },
  }),
  headerSearch: css({
    width: 'min(991px, calc(100% - 32px))',
    height: 36,
    margin: '0 auto 16px',
    display: 'grid',
    gridTemplateColumns: '190px minmax(180px, 1fr) 125px 160px 54px',
    border: '1px solid var(--mp-border)',
    borderRadius: 4,
    overflow: 'hidden',
    background: 'var(--mp-background)',
    input: {
      minWidth: 0,
      padding: '0 14px',
      border: 0,
      borderLeft: '1px solid var(--mp-border-soft)',
      outline: 0,
      color: 'var(--mp-text)',
      background: 'var(--mp-background)',
    },
    select: {
      minWidth: 0,
      padding: '0 12px',
      border: 0,
      borderLeft: '1px solid var(--mp-border-soft)',
      background: 'var(--mp-background)',
      color: 'var(--mp-text)',
    },
    button: {
      border: 0,
      borderLeft: '1px solid var(--mp-border)',
      background: 'var(--mp-background)',
      color: 'var(--mp-link)',
      cursor: 'pointer',
      fontSize: 26,
    },
    '@media (max-width: 800px)': {
      gridTemplateColumns: '1fr 52px',
      'select, input[aria-label="Postcode"]': { display: 'none' },
      input: { borderLeft: 0 },
    },
  }),
  hero: css({
    padding: '24px 16px',
    background: 'var(--mp-background)',
  }),
  heroContent: css({
    position: 'relative',
    width: 'min(1180px, 100%)',
    minHeight: 330,
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '1.1fr .9fr',
    alignItems: 'center',
    overflow: 'hidden',
    border: '1px solid var(--mp-border-soft)',
    borderRadius: 4,
    background: 'linear-gradient(110deg, var(--mp-surface) 0%, var(--mp-surface) 55%, #fdf6f0 55%, var(--mp-brand) 100%)',
    '@media (max-width: 760px)': {
      gridTemplateColumns: '1fr',
      paddingTop: 38,
    },
  }),
  heroCopy: css({
    padding: '48px 54px',
    h1: {
      margin: '12px 0 18px',
      color: 'var(--mp-text)',
      fontFamily: '"Bree Serif", serif',
      fontSize: 'clamp(40px, 5vw, 58px)',
      fontWeight: 400,
      lineHeight: 1,
      letterSpacing: '-2.5px',
      strong: {
        color: 'var(--mp-brand-hover)',
        fontWeight: 400,
      },
    },
    p: {
      maxWidth: 540,
      margin: '0 0 26px',
      color: 'var(--mp-text-secondary)',
      fontSize: 16,
      lineHeight: 1.5,
    },
    '@media (max-width: 760px)': {
      padding: '24px 26px 35px',
      textAlign: 'center',
    },
  }),
  eyebrow: css({
    color: 'var(--mp-link)',
    fontSize: 14,
    fontWeight: 700,
  }),
  search: css({
    maxWidth: 520,
    height: 48,
    display: 'flex',
    alignItems: 'center',
    border: '1px solid var(--mp-border)',
    borderRadius: 4,
    overflow: 'hidden',
    background: 'var(--mp-background)',
    input: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      padding: '0 15px',
      color: 'var(--mp-text)',
      background: 'var(--mp-background)',
      border: 0,
      outline: 0,
      fontSize: 16,
    },
    button: {
      height: '100%',
      padding: '0 24px',
      border: 0,
      borderLeft: '1px solid var(--mp-link)',
      background: 'var(--mp-link)',
      color: 'var(--mp-background)',
      cursor: 'pointer',
      fontWeight: 700,
      transition: 'background 160ms ease',
      ':hover': { background: 'var(--mp-link-hover)' },
    },
    '@media (max-width: 760px)': { margin: '0 auto' },
  }),
  heroPortrait: css({
    position: 'relative',
    alignSelf: 'stretch',
    minHeight: 330,
    display: 'grid',
    placeItems: 'end center',
    img: {
      width: 'min(430px, 96%)',
      height: 315,
      objectFit: 'cover',
      objectPosition: 'center',
      filter: 'saturate(.95) contrast(1.03)',
      clipPath: 'polygon(7% 0, 100% 0, 100% 100%, 0 100%)',
    },
    '@media (max-width: 760px)': {
      minHeight: 320,
      img: { height: 310 },
    },
  }),
  heroSticker: css({
    position: 'absolute',
    zIndex: 2,
    top: 30,
    right: 28,
    padding: '11px 15px',
    borderRadius: 3,
    background: 'var(--mp-brand)',
    color: 'var(--mp-text)',
    fontSize: 13,
    fontWeight: 800,
    transform: 'rotate(3deg)',
    boxShadow: '0 4px 10px rgba(0,0,0,.18)',
  }),
  heroPortraitCaption: css({
    position: 'absolute',
    right: 24,
    bottom: 20,
    left: 24,
    zIndex: 2,
    padding: '13px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 3,
    background: 'rgba(251,251,250,.95)',
    color: 'var(--mp-text)',
    boxShadow: '0 2px 8px rgba(0,0,0,.18)',
    strong: { color: 'var(--mp-link)' },
    span: { color: 'var(--mp-text-secondary)', fontSize: 12 },
  }),
  visuallyHidden: css({
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
  }),
  listingSection: css({
    width: 'min(1180px, calc(100% - 40px))',
    margin: '0 auto',
    padding: '32px 0 64px',
  }),
  sectionHeading: css({
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 20,
    h2: {
      margin: 0,
      color: 'var(--mp-text)',
      fontFamily: '"Bree Serif", serif',
      fontSize: 32,
      fontWeight: 400,
      letterSpacing: '-.3px',
    },
  }),
  sectionSubline: css({
    display: 'block',
    marginTop: 7,
    color: 'var(--mp-text-secondary)',
    fontSize: 14,
  }),
  kicker: css({
    color: 'var(--mp-link)',
    fontSize: 12,
    fontWeight: 700,
  }),
  count: css({
    paddingBottom: 7,
    color: 'var(--mp-text-secondary)',
    fontSize: 14,
  }),
  categories: css({
    margin: '22px 0',
    display: 'flex',
    gap: 0,
    overflowX: 'auto',
    border: '1px solid var(--mp-border-soft)',
    borderRadius: 4,
    background: 'var(--mp-surface)',
  }),
  categoryButton: css({
    padding: '13px 20px',
    border: 0,
    borderRight: '1px solid var(--mp-border-soft)',
    borderRadius: 0,
    background: 'var(--mp-surface)',
    color: 'var(--mp-link)',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 400,
    whiteSpace: 'nowrap',
    ':hover': { background: '#eaf7fe' },
  }),
  categoryButtonActive: css({
    background: '#e0f3fd',
    color: 'var(--mp-link-active)',
    boxShadow: 'inset 0 -2px 0 var(--mp-link)',
  }),
  demoNotice: css({
    marginBottom: 22,
    padding: '12px 15px',
    border: '1px solid var(--mp-border-soft)',
    borderLeft: '4px solid var(--mp-brand)',
    borderRadius: 4,
    background: '#fdf6f0',
    color: 'var(--mp-text-secondary)',
    fontSize: 13,
  }),
  grid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 24,
    transition: 'opacity 180ms ease',
    '@media (max-width: 900px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
    '@media (max-width: 580px)': {
      gridTemplateColumns: '1fr',
    },
  }),
  gridLoading: css({
    opacity: 0.42,
    pointerEvents: 'none',
  }),
  card: css({
    overflow: 'hidden',
    border: '1px solid var(--mp-border-soft)',
    borderRadius: 4,
    background: 'var(--mp-surface)',
    transition: 'border-color 160ms ease, box-shadow 160ms ease',
    a: {
      minHeight: 390,
      display: 'flex',
      flexDirection: 'column',
      color: 'inherit',
      textDecoration: 'none',
    },
    ':hover': {
      borderColor: 'var(--mp-border)',
      boxShadow: '0 4px 8px -2px rgba(10,13,18,.10)',
      h3: { color: 'var(--mp-link-hover)' },
    },
    '@media (max-width: 660px)': {
      a: { minHeight: 380 },
    },
  }),
  cardVisual: css({
    position: 'relative',
    height: 220,
    minHeight: 220,
    display: 'grid',
    placeItems: 'center',
    overflow: 'hidden',
    borderBottom: '1px solid var(--mp-border-soft)',
    '> span:not([class])': {
      fontSize: 72,
      filter: 'drop-shadow(0 10px 12px rgba(31,42,68,.13))',
      transition: 'transform 200ms ease',
    },
    img: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
    '@media (max-width: 660px)': {
      height: 220,
    },
  }),
  featured: css({
    position: 'absolute',
    left: 10,
    top: 10,
    padding: '4px 9px 4px 5px',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    border: '1px solid var(--mp-border-soft)',
    borderRadius: 4,
    background: 'var(--mp-background)',
    color: 'var(--mp-text)',
    fontSize: 11,
    fontWeight: 700,
    boxShadow: '0 1px 4px rgba(0,0,0,.14)',
    img: {
      width: 28,
      height: 28,
      borderRadius: '50%',
      objectFit: 'cover',
      boxShadow: '0 0 0 2px var(--mp-brand)',
    },
  }),
  favorite: css({
    position: 'absolute',
    width: 38,
    height: 38,
    right: 12,
    top: 12,
    display: 'grid',
    placeItems: 'center',
    border: '1px solid var(--mp-border-soft)',
    borderRadius: 4,
    background: 'var(--mp-background)',
    color: 'var(--mp-link)',
    cursor: 'pointer',
    fontSize: 23,
    boxShadow: '0 1px 3px rgba(0,0,0,.12)',
  }),
  cardBody: css({
    position: 'relative',
    flex: 1,
    padding: 16,
    h3: {
      margin: '8px 0',
      color: 'var(--mp-text)',
      fontFamily: '"Bree Serif", serif',
      fontSize: 20,
      fontWeight: 400,
      lineHeight: 1.3,
    },
    '> p': {
      maxWidth: '100%',
      height: 44,
      margin: 0,
      overflow: 'hidden',
      color: 'var(--mp-text-secondary)',
      fontSize: 14,
      lineHeight: 1.55,
    },
    '@media (max-width: 660px)': {
      h3: { marginRight: 0 },
    },
  }),
  cardMeta: css({
    display: 'flex',
    gap: 14,
    color: 'var(--mp-text-secondary)',
    fontSize: 12,
  }),
  cardFooter: css({
    marginTop: 18,
    paddingTop: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderTop: '1px solid var(--mp-border-soft)',
    strong: {
      position: 'static',
      color: 'var(--mp-text)',
      fontSize: 19,
      fontWeight: 500,
    },
    span: {
      overflow: 'hidden',
      color: 'var(--mp-link)',
      fontSize: 13,
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  }),
  about: css({
    width: 'min(1180px, calc(100% - 40px))',
    margin: '0 auto 70px',
    padding: '32px',
    display: 'grid',
    gridTemplateColumns: '390px 1fr',
    alignItems: 'center',
    gap: 48,
    overflow: 'hidden',
    border: '1px solid var(--mp-border-soft)',
    borderRadius: 4,
    background: 'var(--mp-background-secondary)',
    color: 'var(--mp-text)',
    '@media (max-width: 820px)': {
      padding: 22,
      gridTemplateColumns: '1fr',
      gap: 30,
      textAlign: 'center',
    },
  }),
  aboutPortraitWrap: css({
    position: 'relative',
    width: 360,
    height: 338,
    margin: '0 auto',
    img: {
      position: 'relative',
      width: '100%',
      height: '100%',
      borderRadius: 2,
      objectFit: 'cover',
      boxShadow: '0 4px 8px -2px rgba(10,13,18,.1)',
    },
    '@media (max-width: 440px)': {
      width: '100%',
    },
  }),
  aboutBadge: css({
    position: 'absolute',
    right: 12,
    bottom: 12,
    padding: '9px 12px',
    borderRadius: 4,
    background: 'var(--mp-background)',
    color: 'var(--mp-link)',
    fontSize: 12,
    fontWeight: 700,
    boxShadow: '0 1px 5px rgba(0,0,0,.24)',
  }),
  aboutCopy: css({
    h2: {
      margin: '7px 0 8px',
      color: 'var(--mp-text)',
      fontFamily: '"Bree Serif", serif',
      fontSize: 'clamp(34px, 4vw, 48px)',
      fontWeight: 500,
      letterSpacing: '-1.5px',
    },
    p: {
      maxWidth: 600,
      margin: '18px 0 24px',
      color: 'var(--mp-text-secondary)',
      fontSize: 16,
      lineHeight: 1.6,
    },
    a: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 9,
      padding: '11px 16px',
      border: '1px solid var(--mp-link)',
      borderRadius: 4,
      color: 'var(--mp-link)',
      fontWeight: 500,
      textDecoration: 'none',
      span: { color: 'var(--mp-brand-hover)', fontSize: 20 },
      ':hover': { background: '#eaf7fe' },
    },
  }),
  sellerStats: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px 18px',
    color: 'var(--mp-text-secondary)',
    fontSize: 13,
    'span:first-child': { color: 'var(--mp-brand-hover)' },
  }),
  footer: css({
    padding: '0 max(20px, calc((100% - 1180px) / 2))',
    borderTop: '1px solid var(--mp-border-soft)',
    background: 'var(--mp-background-secondary)',
    p: {
      maxWidth: 420,
      color: 'var(--mp-text-secondary)',
      fontSize: 12,
      textAlign: 'center',
    },
    '> span': {
      color: 'var(--mp-text-secondary)',
      fontSize: 12,
    },
  }),
  footerLinks: css({
    padding: '48px 0',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 48,
    '> div': {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    },
    strong: {
      marginBottom: 4,
      color: 'var(--mp-text)',
      fontFamily: '"Bree Serif", serif',
      fontSize: 18,
      fontWeight: 400,
    },
    a: {
      color: 'var(--mp-link)',
      fontSize: 14,
      textDecoration: 'none',
      ':hover': {
        color: 'var(--mp-link-hover)',
        textDecoration: 'underline',
      },
    },
    '@media (max-width: 700px)': {
      gridTemplateColumns: '1fr',
      gap: 28,
    },
  }),
  footerBottom: css({
    minHeight: 120,
    padding: '22px 0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
    borderTop: '1px solid var(--mp-border)',
    '@media (max-width: 760px)': {
      flexDirection: 'column',
      textAlign: 'center',
    },
  }),
  footerIdentity: css({
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    '> img': {
      width: 82,
      height: 82,
      border: '3px solid var(--mp-background)',
      borderRadius: '50%',
      objectFit: 'cover',
      boxShadow: '0 0 0 2px var(--mp-brand)',
    },
  }),
}

export default App
