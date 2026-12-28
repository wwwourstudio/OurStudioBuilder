import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const icons = {
  logo: 'M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2 4.2 19.8',
  sparkle: 'M12 2c.8 6 3 8.2 9 9-6 .8-8.2 3-9 9-.8-6-3-8.2-9-9 6-.8 8.2-3 9-9Zm7 14v6m-3-3h6',
  monitor: 'M3 4h18v13H3zM8 21h8m-4-4v4',
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2',
  expand: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  collapse: 'M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5',
  refresh: 'M20 7a9 9 0 1 0 1 8m-1-12v5h-5',
  check: 'm5 12 4 4L19 6',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  history: 'M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6m3-5v5l3 2',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  chevron: 'm7 10 5 5 5-5',
  up: 'M12 19V5m-6 6 6-6 6 6',
  diagonal: 'M6 18 18 6M8 6h10v10',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
  close: 'm6 6 12 12M18 6 6 18',
  palette: 'M21 12a9 9 0 1 0-9 9h1.5a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6h2a3 3 0 0 0 3-3ZM7 11h.01M10 7h.01M15 7h.01M7 15h.01',
  text: 'M4 6V4h16v2M12 4v16m-4 0h8',
  plus: 'M12 5v14M5 12h14',
  panel: 'M3 4h18v16H3zM9 4v16',
}

function Icon({ name, size = 18, pathStroke }: { name: keyof typeof icons; size?: number; pathStroke?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={icons[name]} stroke={pathStroke} /></svg>
}

const iconButton = 'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-white'
const pill = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-3 text-sm font-medium transition-colors hover:bg-raised'

const original = {
  title: 'Go where you\nfeel alive.',
  subtitle: 'Small-group adventures to wild places, led by people who know them best.',
  accent: '#e6f66a',
  compact: false,
  about: false,
}
type Site = typeof original
type Version = { site: Site; label: string }
type Message = { prompt: string; reply: string }

const suggestions = [
  { icon: 'palette', label: 'Change colors', prompt: 'Make the accent color lavender.' },
  { icon: 'text', label: 'Refine copy', prompt: 'Make the hero copy shorter.' },
  { icon: 'plus', label: 'Add a section', prompt: 'Add an About section.' },
] as const

const assets = ['alpine-hero.webp', 'journey-0.webp', 'journey-1.webp', 'journey-2.webp']
const journeys = [
  { place: 'ITALY', name: 'The Dolomites', details: '8 days · Hiking', alt: 'Sunlit mountains above an alpine meadow', body: 'Walk beneath limestone spires and stay in mountain huts along the way.' },
  { place: 'CANADA', name: 'The Canadian Rockies', details: '7 days · Hiking', alt: 'A turquoise lake in the Canadian Rockies', body: 'Follow quiet trails past glacier-fed lakes and forests of towering evergreens.' },
  { place: 'ICELAND', name: 'Into the Highlands', details: '6 days · Road trip', alt: 'A road winding through the Icelandic Highlands', body: 'Head inland for volcanic valleys, empty roads, and long northern light.' },
]

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
}

function documentFor(site: Site, images: string[]) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Northline — Guided adventures</title><style>
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
  *{box-sizing:border-box}body{margin:0;color:#20241e;background:#f3f3eb;font:14px Manrope,Arial,sans-serif}a{color:inherit;text-decoration:none}a:focus-visible,summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}h1,h2,h3,p{margin:0}svg{vertical-align:middle;flex-shrink:0}
  header{height:64px;background:#151a16;color:#f8f8f1;padding:0 5%;display:flex;align-items:center;justify-content:space-between;gap:12px}header a,nav a{min-height:44px;display:inline-flex;align-items:center;justify-content:center}.brand{font-size:17px;font-weight:800;letter-spacing:.13em;gap:9px}nav{display:flex;gap:clamp(12px,3vw,32px);font-weight:600;color:#e4e7dd}nav a:hover,.all:hover{text-decoration:underline}.header-cta{border:1px solid #737c70;border-radius:6px;padding:0 13px;font-weight:700;white-space:nowrap}
  .hero{min-height:${site.compact ? 365 : 438}px;position:relative;isolation:isolate;display:flex;align-items:end;color:white;padding:54px 5% 49px;background:#202e29}.hero img,.hero:after{z-index:-1;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 57%}.hero:after{content:"";background:linear-gradient(90deg,rgba(9,19,16,.83),rgba(9,19,16,.43) 56%,rgba(9,19,16,.15)),linear-gradient(0deg,rgba(8,17,15,.48),transparent 66%)}
  .kicker{text-transform:uppercase;font-size:12px;font-weight:800;letter-spacing:.19em;color:${site.accent};display:flex;align-items:center;gap:9px}.kicker:before{content:"";width:18px;height:1px;background:currentColor}h1{font-size:clamp(42px,7.6vw,90px);line-height:.99;letter-spacing:-.075em;font-weight:800;max-width:15ch;margin:17px 0 15px;white-space:pre-line;overflow-wrap:anywhere}.intro{max-width:385px;color:#f0f3eb;line-height:1.55;font-size:15px}.cta{min-height:44px;display:inline-flex;align-items:center;gap:19px;margin-top:23px;padding:0 14px;background:${site.accent};color:#101710;border-radius:6px;font-weight:800}.arrow{font-size:18px;line-height:1}
  section{padding:32px 5% 38px}.section-label{color:#435239;font-size:12px;font-weight:800;letter-spacing:.18em}.section-head{display:flex;align-items:end;justify-content:space-between;gap:12px;margin-bottom:17px}h2{font-size:clamp(27px,4vw,42px);letter-spacing:-.065em;line-height:1.1;margin-top:6px}.all{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:800;text-align:right}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}details{min-width:0;border-radius:8px;overflow:hidden;background:#e5e9da}details img{width:100%;aspect-ratio:1.65;object-fit:cover;display:block;background:#364b40;color:#fff}summary{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}.card-copy{padding:13px;display:block}.card-copy strong{display:block;font-size:17px;margin:3px 0}.card-copy small{font-size:12px}.details{padding:0 13px 14px;line-height:1.55}section p{line-height:1.6;margin-top:10px;max-width:50ch}footer{padding:24px 5%;background:#151a16;color:#f8f8f1;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}footer a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline}
  @media(max-width:620px){nav{display:none}.hero{min-height:410px;padding-bottom:35px}.cards{grid-template-columns:1fr}.section-head{align-items:start}.all{font-size:14px}}
  </style></head><body>
  <header><a class="brand" href="#top"><svg width="25" height="21" viewBox="0 0 30 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m1 21 10-16 6 9 4-6 8 13H1Zm6-9 4 2 3-3"/></svg>NORTHLINE</a><nav aria-label="Website"><a href="#journeys">Journeys</a><a href="${site.about ? '#about' : '#contact'}">Our story</a><a href="#contact">Contact</a></nav><a class="header-cta" href="#journeys">Find a trip <span aria-hidden="true">&nbsp;↗</span></a></header>
  <main><div class="hero" id="top"><img src="${images[0]}" alt="Mountain peaks reflected in a dark alpine lake"><div><p class="kicker">The outdoors is calling</p><h1>${escapeHtml(site.title)}</h1><p class="intro">${escapeHtml(site.subtitle)}</p><a class="cta" href="#journeys">Explore journeys <span class="arrow" aria-hidden="true">↗</span></a></div></div>
  <section id="journeys"><div class="section-head"><div><div class="section-label">01 / THE JOURNEYS</div><h2>Out of the ordinary.</h2></div><a class="all" href="#trip-list">All trips <span aria-hidden="true">↗</span></a></div><div class="cards" id="trip-list">${journeys.map((trip, i) => `<details><summary><img src="${images[i + 1]}" alt="${trip.alt}"><span class="card-copy"><small>${trip.place}</small><strong>${trip.name}</strong>${trip.details} <span aria-hidden="true">+</span></span></summary><p class="details">${trip.body}</p></details>`).join('')}</div></section>
  ${site.about ? '<section id="about"><div class="section-label">02 / OUR STORY</div><h2>Made for the long way home.</h2><p>Northline brings curious people together for small-group journeys led by local guides. Expect good company, wild landscapes, and time to take it all in.</p></section>' : ''}
  </main><footer id="contact"><strong>NORTHLINE</strong><span>Small groups. Wild places.</span><a href="#top">Back to top ↑</a></footer></body></html>`
}

function revise(site: Site, prompt: string): { changes: Partial<Site>; reply: string } {
  const changes: Partial<Site> = {}
  const updates: string[] = []
  const color = prompt.match(/#[\da-f]{6}\b/i)?.[0]
  const palette = [
    [/lavender|purple/i, '#dbc5ff'], [/blue/i, '#a9ddff'], [/pink|rose/i, '#ffb9d4'],
    [/orange|peach/i, '#ffd1a3'], [/green|lime/i, original.accent], [/yellow|gold/i, '#ffe28b'],
  ] as const
  const theme = /\b(color|accent|theme|palette|button|make it)\b/i.test(prompt)
  if (theme) {
    const picked = color || palette.find(([pattern]) => pattern.test(prompt))?.[1]
    if (picked) {
      const rgb = picked.slice(1).match(/../g)!.map(hex => parseInt(hex, 16))
      const light = rgb.map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
      if (.2126 * light[0] + .7152 * light[1] + .0722 * light[2] >= .42) {
        changes.accent = picked
        if (picked !== site.accent) updates.push('updated the accent color')
      } else return { changes: {}, reply: 'That color is too dark for the current design. Try a lighter hex color, or use lavender, blue, pink, peach, lime, or gold.' }
    }
  }
  const title = prompt.match(/(?:headline|title)\s*(?:to\s*|:\s*)["“]([^"”]+)["”]/i)?.[1]
  const subtitle = prompt.match(/(?:subtitle|description)\s*(?:to\s*|:\s*)["“]([^"”]+)["”]/i)?.[1]
  if (title) { changes.title = title.slice(0, 140); if (changes.title !== site.title) updates.push('rewrote the hero headline') }
  if (subtitle) { changes.subtitle = subtitle.slice(0, 250); if (changes.subtitle !== site.subtitle) updates.push('updated the hero description') }
  if (!title && /shorter|concise|refine copy/i.test(prompt)) {
    changes.title = 'Out into\nthe wild.'
    changes.subtitle = 'Guided small-group trips to wild places.'
    if (site.title !== changes.title || site.subtitle !== changes.subtitle) updates.push('tightened the hero copy')
  }
  if (/add.*(section|about|story)|about section/i.test(prompt)) {
    changes.about = !/remove|delete|hide/i.test(prompt)
    if (changes.about !== site.about) updates.push(changes.about ? 'added an About section below the journeys' : 'removed the About section')
  }
  if (/compact|taller hero|larger hero/i.test(prompt)) {
    changes.compact = /compact/i.test(prompt)
    if (changes.compact !== site.compact) updates.push('adjusted the hero height')
  }
  return {
    changes: updates.length ? changes : {},
    reply: updates.length ? `I ${updates.join(' and ')}. You can see the changes in the live preview.` :
      Object.keys(changes).length ? 'The preview already has those settings.' :
        'This local demo can change the accent, edit the headline or subtitle, adjust the hero height, and add an About section. Try one of the suggestions or type: Set headline to “Find your wild.”',
  }
}

function Assistant({ children, avatarStyle = 'border-[#65334a] bg-[#32202a]' }: { children: ReactNode; avatarStyle?: string }) {
  return <div className="flex items-start gap-3">
    <span className={`grid size-8 shrink-0 place-items-center rounded-lg border text-accent ${avatarStyle}`}><Icon name="sparkle" size={16} /></span>
    <div className="min-w-0 flex-1 pt-1"><div className="mb-2 text-sm font-semibold text-white">OurStudio</div>{children}</div>
  </div>
}

export default function App() {
  const [versions, setVersions] = useState<Version[]>([{ site: original, label: 'Initial website' }])
  const [current, setCurrent] = useState(0)
  const [messages, setMessages] = useState<Message[]>([])
  const [prompt, setPrompt] = useState('')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [mobilePanel, setMobilePanel] = useState<'chat' | 'preview'>('preview')
  const [expanded, setExpanded] = useState(false)
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState('')
  const [exporting, setExporting] = useState(false)
  const history = useRef<HTMLDialogElement>(null)
  const chat = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const site = versions[current].site

  useEffect(() => {
    if (messages.length && chat.current) chat.current.scrollTop = chat.current.scrollHeight
  }, [messages, mobilePanel])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const imageUrls = assets.map(file => new URL(`${import.meta.env.BASE_URL}${file}`, window.location.href).href)

  function submit(event: FormEvent) {
    event.preventDefault()
    const text = prompt.trim()
    if (!text) return
    const result = revise(site, text)
    if (Object.keys(result.changes).length) {
      setVersions([...versions, { site: { ...site, ...result.changes }, label: text }])
      setCurrent(versions.length)
    }
    setMessages([...messages, { prompt: text, reply: result.reply }])
    setPrompt('')
    input.current?.focus()
  }

  async function exportSite() {
    setExporting(true)
    try {
      const embedded = await Promise.all(imageUrls.map(async url => {
        const response = await fetch(url)
        if (!response.ok) throw new Error('Image unavailable')
        const image = await response.blob()
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = reject
          reader.readAsDataURL(image)
        })
      }))
      const url = URL.createObjectURL(new Blob([documentFor(site, embedded)], { type: 'text/html' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'northline.html'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setNotice('Northline HTML exported.')
    } catch {
      setNotice('Could not export the site. Try again.')
    } finally {
      setExporting(false)
    }
  }

  return <div className="flex h-dvh min-h-[430px] flex-col overflow-hidden bg-shell text-sm text-ink">
    <header className="flex min-h-[66px] shrink-0 items-center justify-between gap-2 border-b border-line px-3 sm:gap-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="flex shrink-0 items-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 36 36" className="size-8 shrink-0 sm:size-9 border-[0px] border-[rgba(0,_0,_0,_0)] border-none" fill="none">
            <rect x=".5" y=".5" width="35" height="35" rx="10" fill="var(--color-black)" stroke="var(--color-white)" />
            <path
              d="M24.7 10.9a9.8 9.8 0 0 0-15.5 11.4l6.2-6.5H20m-8.7 9.3a9.8 9.8 0 0 0 15.5-11.4l-6.2 6.5H16"
              stroke="var(--color-white)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-kodchasan text-[15px] leading-none font-bold tracking-[-0.04em] text-white">OurStudio</span>
        </div>
        <span className="text-lg text-[#777680]" aria-hidden="true">/</span>
        <button type="button" className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-md text-left font-medium text-white hover:text-accent" onClick={() => history.current?.showModal()} aria-label="Northline project, version history"><span className="truncate text-[12px]">Northline</span><Icon name="chevron" size={15} /></button>
        <span className="hidden items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-1 text-[10px] leading-4 text-muted sm:inline-flex"><span className="size-1.5 rounded-full bg-[#b4df9d]" /> Draft</span>
      </div>
      <div className="flex shrink-0 items-center gap-2 rounded-lg">
        <button type="button" className={`${iconButton} hidden sm:inline-flex`} onClick={() => history.current?.showModal()} title="Version history" aria-label="Version history"><Icon name="history" /></button>
        <button type="button" onClick={exportSite} disabled={exporting} title="Download HTML to publish on your own host" aria-label="Publish: download HTML for hosting" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-solid border-line bg-black px-3 text-[14px] font-bold text-muted hover:border-muted disabled:opacity-70 sm:px-4"><Icon name="globe" size={16} />{exporting ? 'Preparing…' : 'Publish'}</button>
      </div>
    </header>

    <div className="flex shrink-0 gap-1 border-b border-line px-3 py-1 md:hidden" aria-label="Workspace panels">
      {(['chat', 'preview'] as const).map(panel => <button type="button" key={panel} onClick={() => { setMobilePanel(panel); setExpanded(false) }} aria-pressed={mobilePanel === panel} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg font-medium ${mobilePanel === panel ? 'bg-raised text-white' : 'text-muted'}`}><Icon name={panel === 'chat' ? 'sparkle' : 'monitor'} size={16} />{panel === 'chat' ? 'Studio chat' : 'Preview'}</button>)}
    </div>

    <main className={`grid min-h-0 flex-1 grid-cols-1 ${expanded ? '' : 'md:grid-cols-[minmax(300px,28fr)_minmax(0,72fr)]'}`}>
      <aside aria-label="Studio chat" className={`${expanded ? 'hidden' : mobilePanel === 'chat' ? 'flex' : 'hidden md:flex'} min-h-0 min-w-0 flex-col bg-panel md:border-r md:border-line`}>
        <div ref={chat} className="min-h-0 flex-1 overflow-y-auto p-[15px] text-[12px] [&_*]:text-[12px]!">
          <div className="ml-7 mb-5 rounded-xl border border-[#49323d] bg-[#292029] p-3.5 leading-relaxed text-ink">Build a website for Northline, a small-group adventure travel company. Make it bold, cinematic, and easy to explore.</div>
          <div role="log" aria-label="Conversation" className="space-y-5">
            <Assistant avatarStyle="border-line [background-color:var(--tw-gradient-via)]">
              <p className="leading-relaxed text-muted">I built a first draft for Northline with an immersive hero, featured journeys, and a layout that adapts to any screen.</p>
              <button type="button" onClick={() => { setMobilePanel('preview'); setNotice('Viewing the current Northline draft.') }} className="mt-3.5 flex w-full items-center gap-3 rounded-xl border border-line bg-[#1c1c21] p-3 text-left hover:bg-raised">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#292b27] text-[#c8e5ad]"><Icon name="layers" size={17} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold text-white">Website draft</span><span className="block text-sm text-muted">Ready to preview</span></span>
                <span className="text-[#b4df9d]"><Icon name="check" size={17} /></span>
              </button>
              <p className="mt-3.5 leading-relaxed text-muted">What would you like to refine next?</p>
            </Assistant>
            {messages.map((message, i) => <div key={i} className="space-y-4"><p className="ml-7 rounded-xl rounded-tr-sm border border-[#49323d] bg-[#292029] p-3.5 wrap-break-word">{message.prompt}</p><Assistant><p className="leading-relaxed text-muted">{message.reply}</p></Assistant></div>)}
          </div>
        </div>

        <div className="shrink-0 border-t border-line bg-panel px-3 pt-0.5 pb-3 sm:px-4">
          <div className="relative min-w-0">
            <div
              role="group"
              aria-label="Prompt suggestions"
              ref={row => {
                if (!row) return
                const sync = () => { row.dataset.overflow = String(row.scrollWidth - row.clientWidth - row.scrollLeft > 1) }
                const observer = new ResizeObserver(sync)
                observer.observe(row)
                if (row.firstElementChild) observer.observe(row.firstElementChild)
                row.addEventListener('scroll', sync, { passive: true })
                sync()
                return () => {
                  observer.disconnect()
                  row.removeEventListener('scroll', sync)
                }
              }}
              className="peer overflow-x-auto overscroll-x-contain scroll-pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div
                ref={strip => {
                  const scroller = strip?.parentElement
                  if (!strip || !scroller) return
                  const sync = () => { strip.dataset.overflowLeft = String(scroller.scrollLeft > 1) }
                  scroller.addEventListener('scroll', sync, { passive: true })
                  sync()
                  return () => scroller.removeEventListener('scroll', sync)
                }}
                className="group/pills flex w-max flex-nowrap items-center gap-1 px-1"
              >
                <span aria-hidden="true" className="pointer-events-none sticky left-0 z-10 -mr-1 w-0 shrink-0 self-stretch opacity-0 transition-opacity before:absolute before:inset-y-0 before:left-0 before:w-6 before:bg-linear-to-r before:from-panel before:to-transparent group-data-[overflow-left=true]/pills:opacity-100" />
                {([
                  ...suggestions.map(suggestion => ({
                    ...suggestion,
                    label: suggestion.icon === 'palette' ? 'Colors' : suggestion.icon === 'plus' ? 'Add section' : suggestion.label,
                  })),
                  { icon: 'text', label: 'New headline', prompt: 'Set headline to “Find your wild.”' },
                  { icon: 'text', label: 'New subtitle', prompt: 'Set subtitle to “Small groups, local guides, and wild places worth the journey.”' },
                  { icon: 'layers', label: 'Compact hero', prompt: 'Make the hero more compact.' },
                  { icon: 'expand', label: 'Taller hero', prompt: 'Make a taller hero.' },
                ] as const).map(suggestion => (
                  <button
                    type="button"
                    key={suggestion.label}
                    title={suggestion.label}
                    onClick={() => { setPrompt(suggestion.prompt); input.current?.focus() }}
                    className="group inline-flex h-11 min-w-11 shrink-0 items-center rounded-full text-sm leading-4 tracking-tight whitespace-nowrap text-muted focus-visible:outline-offset-[-2px]"
                  >
                    <span className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-shell px-2.5 text-[12px] transition-colors group-hover:border-muted group-hover:bg-raised group-hover:text-ink">
                      <Icon name={suggestion.icon} size={12} />
                      {suggestion.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-linear-to-l from-panel to-transparent opacity-0 transition-opacity peer-data-[overflow=true]:opacity-100" />
          </div>
          <form onSubmit={submit} className="flex min-w-0 items-end rounded-xl border border-[#45434b] bg-[#1d1d22] p-0.5 focus-within:border-accent">
            <label
              className="relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-raised hover:text-white focus-within:ring-2 focus-within:ring-accent"
              onDragOver={event => {
                if (event.dataTransfer.types.includes('Files')) {
                  event.preventDefault()
                  event.dataTransfer.dropEffect = 'copy'
                }
              }}
              onDrop={event => {
                if (!event.dataTransfer.files.length) return
                event.preventDefault()
                const picker = event.currentTarget.querySelector('input')
                if (picker) {
                  picker.files = event.dataTransfer.files
                  picker.focus()
                }
              }}
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round"><path d="m21.4 11.6-8.9 8.9a5 5 0 0 1-7.1-7.1l9.9-9.9a3.3 3.3 0 0 1 4.7 4.7l-9.9 9.9a1.7 1.7 0 0 1-2.4-2.4l8.9-8.9" /></svg>
              <input type="file" multiple aria-label="Attach files or images (local only)" title="Attach files or images (local only)" className="absolute inset-0 size-full cursor-pointer opacity-0 file:cursor-pointer" />
            </label>
            <textarea ref={input} aria-label="Describe a website change" value={prompt} maxLength={1000} onChange={event => setPrompt(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} rows={1} className="field-sizing-content max-h-28 min-h-11 min-w-0 flex-1 resize-none px-0.5 py-3 text-[12px] leading-5 focus-visible:outline-none" />
            <button type="submit" aria-label="Send prompt" title="Send prompt" disabled={!prompt.trim()} className="group grid size-11 shrink-0 place-items-center rounded-lg">
              <span className="grid size-8 place-items-center rounded-lg bg-accent text-[#24111a] transition-colors group-enabled:group-hover:bg-[#ff91ad] group-disabled:bg-raised group-disabled:text-muted"><Icon name="up" size={17} /></span>
            </button>
          </form>
        </div>
      </aside>

      <section aria-label="Live website preview" className={`${mobilePanel === 'preview' || expanded ? 'flex' : 'hidden md:flex'} min-h-0 min-w-0 flex-col bg-[#131318]`}>
        <div className="flex h-fit shrink-0 items-center justify-between gap-2 border-b border-line bg-panel pt-0 pr-2 pb-0 pl-2 sm:grid sm:grid-cols-[1fr_auto_1fr]">
          <button
            type="button"
            title="Edit with Studio chat"
            onClick={() => {
              setExpanded(false)
              setMobilePanel('chat')
              requestAnimationFrame(() => input.current?.focus())
            }}
            className="group inline-flex min-h-11 shrink-0 items-center justify-self-start rounded-lg text-sm font-medium text-muted"
          >
            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent bg-[rgba(255,115,155,0.17)] px-2.5 transition-colors group-hover:border-muted group-hover:bg-raised group-hover:text-ink">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="m5 3 14 10-6.4 1.4L9.7 20 5 3Z" /></svg>
              Edit
            </span>
          </button>
          <div role="group" aria-label="Preview device" className="relative isolate flex items-center before:absolute before:inset-x-0 before:inset-y-1 before:-z-10 before:rounded-lg before:border before:border-line before:bg-shell">
            {(['desktop', 'mobile'] as const).map(mode => {
              const label = mode === 'desktop' ? 'Desktop' : 'Mobile'
              return <button type="button" key={mode} aria-label={`${label} preview`} title={`${label} preview`} aria-pressed={device === mode} onClick={() => setDevice(mode)} className={`group grid min-h-11 min-w-11 place-items-center rounded-lg text-muted ${mode === 'desktop' ? 'pt-2 pr-1 pb-2 pl-1' : 'p-1.5'}`}>
                <span className={`flex h-8 w-full min-w-8 items-center justify-center gap-1.5 border transition-colors lg:px-2 ${mode === 'desktop' ? 'rounded-md border-line bg-[rgba(40,40,48,0.5)] shadow-none group-hover:border-muted group-aria-pressed:border-[#8f576e]' : 'rounded-lg border-transparent group-hover:bg-raised group-hover:text-white group-aria-pressed:border-[#6a3e52] group-aria-pressed:bg-[#34232e] group-aria-pressed:text-[#ffd4e1]'}`}>
                  <Icon name={mode === 'desktop' ? 'monitor' : 'phone'} size={16} pathStroke={mode === 'desktop' ? 'var(--color-muted)' : undefined} />
                  <span className={`hidden text-xs font-medium lg:inline ${mode === 'desktop' ? 'text-muted' : ''}`}>{label}</span>
                </span>
              </button>
            })}
          </div>
          <div role="group" aria-label="Preview actions" className="flex items-center justify-self-end">
            <button type="button" aria-label="Reload preview" title="Reload preview" className={iconButton} onClick={() => { setRevision(revision + 1); setNotice('Preview refreshed.') }}><Icon name="refresh" size={16} /></button>
            <button type="button" aria-label={expanded ? 'Exit expanded preview' : 'Expand preview'} title={expanded ? 'Exit expanded preview' : 'Expand preview'} aria-pressed={expanded} className={`${iconButton} hidden aria-pressed:bg-raised aria-pressed:text-white md:inline-flex`} onClick={() => setExpanded(!expanded)}><Icon name={expanded ? 'collapse' : 'expand'} size={16} /></button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 justify-center bg-[radial-gradient(ellipse_at_top,#23232b_0%,#141419_65%)] p-2 sm:p-4 xl:p-5">
          <div className={`flex min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#393941] bg-panel shadow-[0_12px_45px_#0007] ${device === 'mobile' ? 'max-w-[390px]' : ''}`}>
            <iframe key={revision} title="Northline website preview" sandbox="" srcDoc={documentFor(site, imageUrls)} className="min-h-0 w-full flex-1 bg-[#202e29]" />
          </div>
        </div>
        <footer className="flex min-h-9 shrink-0 items-center justify-between gap-3 border-t border-line bg-panel px-3 text-xs text-muted sm:px-5"><span className="w-full border-none border-transparent text-right">Version {current + 1} <span aria-hidden="true">·</span> Local session</span></footer>
      </section>
    </main>

    <dialog ref={history} aria-labelledby="versions-title" className="fixed inset-0 m-auto max-h-[80dvh] w-[min(92vw,450px)] rounded-xl border border-[#45434b] bg-panel p-5 text-ink backdrop:bg-black/65">
      <div className="flex items-center justify-between gap-2"><h2 id="versions-title" className="text-lg font-bold">Version history</h2><button type="button" autoFocus aria-label="Close version history" className={iconButton} onClick={() => history.current?.close()}><Icon name="close" /></button></div>
      <p className="mb-4 text-muted">Switch between drafts from this session.</p>
      <ul className="space-y-2">{versions.map((version, i) => <li key={i}><button type="button" aria-current={current === i ? 'true' : undefined} onClick={() => { setCurrent(i); history.current?.close(); setNotice(`Viewing version ${i + 1}.`) }} className={`${pill} w-full justify-between py-2 text-left ${current === i ? 'bg-raised' : ''}`}><span className="min-w-0 wrap-break-word"><strong>V{i + 1}</strong> · {version.label}</span>{current === i && <Icon name="check" size={16} />}</button></li>)}</ul>
    </dialog>
    <div role="status" className={notice ? 'fixed right-3 bottom-12 z-10 max-w-[calc(100%-1.5rem)] rounded-lg border border-line bg-raised px-4 py-3 text-sm text-white shadow-xl' : 'sr-only'}>{notice}</div>
  </div>
}
