import { useEffect, useState, useCallback } from 'react'
import './index.css'

/* ─── HOOKS ───────────────────────────── */
function useScrollReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) {
        const d = parseFloat(e.target.dataset.delay || 0)
        setTimeout(() => e.target.classList.add('in'), d * 1000)
        io.unobserve(e.target)
      }
    }), { threshold: 0.08 })
    document.querySelectorAll('.rv,.sl,.sr').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function useCounters() {
  useEffect(() => {
    const anim = el => {
      const target = +el.dataset.target, suf = el.dataset.suffix || ''
      const start = performance.now(), dur = 2000
      const tick = now => {
        const p = Math.min((now - start) / dur, 1)
        const ease = 1 - Math.pow(1 - p, 4)
        el.textContent = Math.floor(ease * target) + suf
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { anim(e.target); io.unobserve(e.target) }
    }), { threshold: 0.5 })
    document.querySelectorAll('[data-target]').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function useParticles() {
  useEffect(() => {
    const cv = document.getElementById('ptc')
    if (!cv || window.innerWidth < 768) return
    const ctx = cv.getContext('2d')
    let id
    const pts = Array.from({ length: 45 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 1.1 + 0.3,
      vx: (Math.random() - .5) * .16, vy: (Math.random() - .5) * .16,
      a: Math.random() * .28 + .04,
    }))
    const resize = () => { cv.width = innerWidth; cv.height = innerHeight }
    resize(); window.addEventListener('resize', resize)
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = cv.width; if (p.x > cv.width) p.x = 0
        if (p.y < 0) p.y = cv.height; if (p.y > cv.height) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.fill()
      })
      id = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize) }
  }, [])
}

function useCursor() {
  useEffect(() => {
    if (window.innerWidth < 768) return
    const d = document.getElementById('cur-dot'), r = document.getElementById('cur-ring')
    if (!d || !r) return
    let fx = 0, fy = 0, cx = 0, cy = 0
    window.addEventListener('mousemove', e => { cx = e.clientX; cy = e.clientY })
    const tick = () => {
      fx += (cx - fx) * .1; fy += (cy - fy) * .1
      d.style.left = cx + 'px'; d.style.top = cy + 'px'
      r.style.left = fx + 'px'; r.style.top = fy + 'px'
      requestAnimationFrame(tick)
    }
    tick()
    const expand = () => d.classList.add('x'), shrink = () => d.classList.remove('x')
    setTimeout(() => {
      document.querySelectorAll('a,button,.gc,.htag,.tech-pill,.pil,.ptr,.faq-q').forEach(el => {
        el.addEventListener('mouseenter', expand); el.addEventListener('mouseleave', shrink)
      })
    }, 800)
  }, [])
}

function useScrollProgress() {
  useEffect(() => {
    const bar = document.getElementById('sp-bar'), btt = document.getElementById('btt')
    if (!bar) return
    const fn = () => {
      const pct = scrollY / (document.body.scrollHeight - innerHeight)
      bar.style.width = (pct * 100) + '%'
      if (btt) btt.classList.toggle('on', scrollY > 500)
    }
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
}

/* ─── BTN ──────────────────────────────── */
function Btn({ href, cls, children, ext, style }) {
  const click = useCallback(e => {
    const btn = e.currentTarget, rect = btn.getBoundingClientRect()
    const r = document.createElement('span')
    r.className = 'rpl'
    r.style.cssText = `width:100px;height:100px;left:${e.clientX - rect.left - 50}px;top:${e.clientY - rect.top - 50}px`
    btn.appendChild(r); setTimeout(() => r.remove(), 600)
    if (!ext && href?.startsWith('#')) {
      e.preventDefault()
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [href, ext])
  return <a href={href} className={`btn ${cls}`} onClick={click} style={style} target={ext ? '_blank' : undefined} rel={ext ? 'noopener' : undefined}>{children}</a>
}

/* ═══════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [['#services', 'Services'], ['#processus', 'Processus'], ['#technologies', 'Technologies'], ['#partenaires', 'Partenaires'], ['#faq', 'FAQ'], ['#contact', 'Contact']]
  useEffect(() => {
    const fn = () => setScrolled(scrollY > 60)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  const go = (e, id) => { e.preventDefault(); setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <>
      <nav className={`nb${scrolled ? ' scrolled' : ''}`}>
        <div className="nb-inner">
          <a href="#accueil" className="nb-logo" onClick={e => go(e, 'accueil')}>
            <img src="/logo.png" alt="E-LaunchIT" /><span>Launch<span className="grad-text">IT</span></span>
          </a>
          <div className="nb-links">{links.map(([h, l]) => <a key={h} href={h} onClick={e => go(e, h.slice(1))}>{l}</a>)}</div>
          <a href="#contact" className="nb-cta" onClick={e => go(e, 'contact')}>Programmer un échange →</a>
          <button className="hbg" onClick={() => setMenuOpen(true)} aria-label="Menu"><span /><span /><span /></button>
        </div>
      </nav>
      <div className={`mmenu${menuOpen ? ' open' : ''}`}>
        <button className="mx-btn" onClick={() => setMenuOpen(false)}>×</button>
        {links.map(([h, l]) => <a key={h} href={h} onClick={e => go(e, h.slice(1))}>{l}</a>)}
      </div>
    </>
  )
}

/* ═══════════════════════════════════════════
   HERO — CENTERED
═══════════════════════════════════════════ */
function Hero() {
  const stats = [{ n: 25, s: '+', l: 'Projets Livrés' }, { n: 98, s: '%', l: 'Clients Satisfaits' }, { n: 15, s: '+', l: 'Experts' }, { n: 2, s: '+', l: "Ans d'Excellence" }]
  return (
    <section className="hero" id="accueil">
      <div className="hero-eyebrow rv" data-delay="0.1">
        <span className="dot-live" /> Studio digital fondé en Corse <span className="hl">· Disponible maintenant</span>
      </div>
      <h1 className="h1 hero-title rv" data-delay="0.25">
        <span className="l1">Nous</span>
        <span className="l2">Bâtissons</span>
        <span className="l3 shimmer">L'Avenir.</span>
      </h1>
      <p className="hero-desc rv" data-delay="0.4">
        Studio d'élite en conception et production digitale.<br />
        De l'idée au lancement — <strong style={{ color: 'var(--w70)', fontWeight: 600 }}>précis, rapide, sans compromis.</strong>
      </p>
      <div className="hero-btns rv" data-delay="0.55">
        <Btn href="#contact" cls="btn-main">Lancer mon projet →</Btn>
        <Btn href="#services" cls="btn-ghost">Explorer nos services</Btn>
      </div>
      <div className="hero-tags rv" data-delay="0.7">
        {['🌐 Sites Web', '📱 Apps Mobile', '💻 SaaS', '⚡ Automation', '🛒 E-commerce'].map(p => (
          <span key={p} className="htag">{p}</span>
        ))}
      </div>

      {/* Stat Ribbon */}
      <div className="ribbon">
        <div className="ribbon-in rv" data-delay="0.3">
          {stats.map(({ n, s, l }) => (
            <div key={l} className="ri">
              <span className="ri-num" data-target={n} data-suffix={s}>0{s}</span>
              <span className="ri-lbl">{l}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   MARQUEE
═══════════════════════════════════════════ */
function MarqueeSection() {
  const clients = ['Frog Tech', 'Participate', 'Khosmos', 'PDFSmart', 'Ekaton', 'Artizeo']
  const d = [...clients, ...clients]
  return (
    <div className="mq">
      <div className="mq-label">Ils Nous Choisissent</div>
      <div className="mq-track">
        <div className="mq-inner">{d.map((c, i) => <span key={i} className="mq-item">{c}<span className="mq-dot" style={{ marginLeft: 24 }}>●</span></span>)}</div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   SERVICES — BENTO
═══════════════════════════════════════════ */
const SVC = [
  { tag: '🌐 Site Internet', num: '01', title: 'Votre Présence en Ligne, Réinventée.', desc: <>Sites vitrine ou applications web complexes — <strong>rapides, modernes, sur mesure</strong>, conçus pour convertir.</>, scope: 'UI/UX · Développement · SEO · Hébergement', badge: '⚡ Live en 2–4 semaines' },
  { tag: '📱 App Mobile', num: '02', title: 'iOS & Android. Un Code.', desc: <>Applications Flutter cross-platform. <strong>Deux stores, une base de code.</strong></>, scope: 'Flutter · API · App Store · Google Play', badge: '📲 Cross-platform' },
  { tag: '🛒 E-Commerce', num: '03', title: 'Des Boutiques Qui Vendent.', desc: <>Optimisées pour la <strong>conversion max</strong> avec Stripe, PayPal et analytics.</>, scope: 'Catalogue · Paiement · SEO · Analytics', badge: '💳 Stripe & PayPal' },
  { tag: '⚡ SaaS & Logiciel', num: '04', title: 'Automatisez. Dominez.', desc: <>Logiciels métier qui <strong>éliminent les frictions</strong> et scalent sans refonte.</>, scope: 'Laravel · Node · Firebase · AWS · Make.com', badge: '🚀 MVP en 4 semaines' },
]

function Services() {
  return (
    <section className="sec" id="services">
      <div className="wrap">
        <div className="sec-head rv" data-delay="0">
          <div className="badge">Nos Services</div>
          <h2 className="h2">Résultats Concrets.<br /><span className="grad-text">Pas des Promesses.</span></h2>
          <p className="sub">Solutions taillées pour la croissance — deadlines claires, ROI mesurable dès le premier mois.</p>
        </div>
        <div className="bento stag">
          {SVC.map((s, i) => (
            <div key={s.num} className={`gc b-item b${i + 1} rv`} data-delay={0.08 * (i + 1)}>
              <div className="b-ghost">{s.num}</div>
              <div className="b-badge">{s.tag}</div>
              <h3 className="b-title">{s.title}</h3>
              <p className="b-desc">{s.desc}</p>
              <div className="b-scope">{s.scope}</div>
              <div className="b-foot">
                <span className="b-badge" style={{ marginBottom: 0 }}>{s.badge}</span>
                <span className="b-arr">→</span>
              </div>
            </div>
          ))}
          <div className="cta-bar rv" data-delay="0.45">
            <p className="cta-bar-text">Vous ne savez pas par où commencer ?</p>
            <Btn href="#contact" cls="btn-main">Conseil gratuit en 30 min →</Btn>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   PILLARS
═══════════════════════════════════════════ */
const PLR = [
  { icon: '🎯', num: '01', title: 'Consulting', desc: "Un expert dès le premier jour — gratuit — pour cadrer votre projet, choisir la stack et anticiper les risques." },
  { icon: '🎨', num: '02', title: 'Conception', desc: "Interfaces qui captivent et convertissent. Chaque pixel a une raison d'être et un objectif business." },
  { icon: '🏗️', num: '03', title: 'Production', desc: "Sprints hebdomadaires, demo live chaque vendredi. Vous validez — nous exécutons. Zéro surprise." },
  { icon: '📈', num: '04', title: 'Évolutivité', desc: "Architecture scalable dès le MVP. Corrections garanties sous 24h. Votre croissance ne vous ralentira pas." },
]

function Pillars() {
  return (
    <section className="sec pil-sec">
      <div className="wrap">
        <div className="rv" data-delay="0">
          <div className="badge">Notre ADN</div>
          <h2 className="h2">Quatre Piliers. <span className="grad-text">Un Seul Standard.</span></h2>
          <p className="sub">Chaque pilier est un engagement. Pas un slogan — une méthode éprouvée.</p>
        </div>
      </div>
      <div className="pil-grid stag" style={{ padding: '0 32px' }}>
        {PLR.map((p, i) => (
          <div key={p.title} className="pil rv" data-delay={0.08 * (i + 1)}>
            <div className="pil-icon-wrap">
              <span className="pil-icon">{p.icon}</span>
            </div>
            <div className="pil-num">Étape {p.num}</div>
            <h3 className="pil-title">{p.title}</h3>
            <p className="pil-desc">{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   PROCESS
═══════════════════════════════════════════ */
const PROC = [
  { n: '01', tag: 'Consultation', title: 'Comprendre Votre Vision', desc: "30 min gratuit. On écoute, on pose les bonnes questions, on cadre la roadmap vers votre objectif." },
  { n: '02', tag: 'Conception', title: 'Prototyper Avant de Coder', desc: "Wireframes et prototypes interactifs livrés en premier. Vous voyez le résultat avant le développement." },
  { n: '03', tag: 'Production', title: 'Sprints, Démos, Livraison', desc: "Développement agile. Démo live chaque vendredi. Vous validez, on exécute. Zéro déviation budgétaire." },
  { n: '04', tag: 'Validation', title: 'Tests Avant Tout', desc: "QA multi-device, tests de charge, sécurité, accessibilité. On ne livre que ce qui est prêt à performer." },
  { n: '05', tag: 'Scalabilité', title: 'Bâti Pour Grandir', desc: "Architecture pensée pour scaler. Du MVP au million d'utilisateurs — sans refonte coûteuse." },
  { n: '06', tag: 'Maintenance', title: 'On Reste. On Protège.', desc: "Monitoring 24/7, corrections sous 24h, mises à jour proactives. Votre partenaire long terme." },
]

function Process() {
  return (
    <section className="sec" id="processus">
      <div className="wrap">
        <div className="sec-head rv" data-delay="0">
          <div className="badge">Notre Processus</div>
          <h2 className="h2">De l'Idée <span className="grad-text">au Succès.</span></h2>
          <p className="sub">Une méthode éprouvée sur 25+ projets. Zéro improvisation — 100% de maîtrise.</p>
        </div>
        <div className="proc-grid stag">
          {PROC.map((s, i) => (
            <div key={s.n} className="gc proc-card rv" data-delay={0.07 * (i + 1)}>
              <div className="proc-num">{s.n}</div>
              <div className="proc-tag">{s.tag}</div>
              <h3 className="proc-title">{s.title}</h3>
              <p className="proc-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   TECHNOLOGIES
═══════════════════════════════════════════ */
const R1 = ['⚛️ React', '💚 Vue.js', '🐦 Flutter', '🎨 Figma', '🟣 Alpine.js', '🌀 Tailwind CSS', '🔴 Laravel', '🟢 Node.js']
const R2 = ['🔥 Firebase', '☁️ AWS', '🐧 Ubuntu', '💳 Stripe', '🅿️ PayPal', '⚙️ Make.com', '📝 Notion', '🐱 GitHub']

function Technologies() {
  const dbl = a => [...a, ...a]
  return (
    <section className="sec" id="technologies">
      <div className="wrap">
        <div className="sec-head rv" data-delay="0">
          <div className="badge">Stack Technique</div>
          <h2 className="h2">Les Meilleurs Outils. <span className="grad-text">Zéro Compromis.</span></h2>
          <p className="sub">Chaque technologie est choisie pour sa fiabilité, ses performances et sa capacité à scaler avec votre business.</p>
        </div>
      </div>
      <div className="tech-rows rv" data-delay="0.15" style={{ marginTop: 48 }}>
        <div className="tech-row tech-r"><div className="tech-track">{dbl(R1).map((t, i) => <span key={i} className="tech-pill">{t}</span>)}</div></div>
        <div className="tech-row tech-l"><div className="tech-track">{dbl(R2).map((t, i) => <span key={i} className="tech-pill">{t}</span>)}</div></div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   PARTNERS
═══════════════════════════════════════════ */
const PRTS = [
  { name: 'Frog Tech', ind: 'Tech & Développement' },
  { name: 'Khosmos', ind: 'Innovation Produit' },
  { name: 'PDFSmart', ind: 'SaaS & Outils Pro' },
  { name: 'Participate', ind: 'Communauté & Engagement' },
  { name: 'Ekaton', ind: 'E-commerce & Retail' },
  { name: 'Artizeo', ind: 'Créatif & Culture' },
]

function Partners() {
  return (
    <section className="sec" id="partenaires">
      <div className="wrap">
        <div className="sec-head rv" data-delay="0">
          <div className="badge">Nos Partenaires</div>
          <h2 className="h2">Ils Nous Font Confiance.<br /><span className="grad-text">Ils Continuent.</span></h2>
          <p className="sub">Des partenariats qui durent — parce que nos résultats parlent mieux que nos promesses.</p>
        </div>
        <div className="ptr-grid rv" data-delay="0.1">
          {PRTS.map(p => (
            <div key={p.name} className="ptr">
              <span className="ptr-name">{p.name}</span>
              <span className="ptr-ind">{p.ind}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   TEAM
═══════════════════════════════════════════ */
function Team() {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="team-split">
          <div className="team-left rv" data-delay="0">
            <div className="badge">L'Équipe Dirigeante</div>
            <h2 className="h2">Baptiste & Louis,<br /><span className="grad-text">À Votre Service.</span></h2>
            <p className="team-p">Deux développeurs qui ont co-fondé LaunchIT avec une obsession : livrer de la valeur réelle, pas des slides. Nous avons bâti des produits pour des entrepreneurs qui ont levé des millions.</p>
            <div className="team-badge">
              <span>✦</span>
              <span>Plus de <strong>25 projets livrés</strong> — aucun hors délai.</span>
            </div>
            <Btn href="#contact" cls="btn-main" style={{ width: 'fit-content' }}>Parler à Baptiste ou Louis →</Btn>
          </div>
          <div className="rv" data-delay="0.2">
            <div className="gc book-card" style={{ animation: 'float 6s ease-in-out infinite' }}>
              <div className="book-hd">
                <div className="book-av">B</div>
                <div className="book-av" style={{ marginLeft: -8 }}>L</div>
                <span className="book-avail">● Disponibles cette semaine</span>
              </div>
              <h3 className="book-title">Réserver un appel stratégique</h3>
              <p className="book-sub">30 minutes · 100% gratuit · Zéro engagement · Vrai conseil.</p>
              <div className="book-rows">
                <div className="book-row">📧 contact@launchit.fr</div>
                <div className="book-row">📱 +33 6 25 93 15 48</div>
                <div className="book-row">📍 Paris · Corse · Remote</div>
              </div>
              <Btn href="#contact" cls="btn-main" style={{ width: '100%', justifyContent: 'center' }}>Réserver mon créneau →</Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   FAQ
═══════════════════════════════════════════ */
const FAQS = [
  { q: 'Comment se déroule le premier échange ?', a: "Un appel de 30 min gratuit avec Baptiste ou Louis. On écoute votre projet, on vous donne un premier avis honnête sur la faisabilité, les délais et le budget — sans engagement de votre côté." },
  { q: 'Quels sont vos délais de livraison ?', a: "Un site vitrine en 2 à 3 semaines. Un MVP SaaS ou une app mobile en 4 à 8 semaines. Sprints hebdomadaires avec démos régulières — vous voyez l'avancement à tout moment." },
  { q: 'Travaillez-vous avec des clients hors de France ?', a: "Absolument. 100% remote avec des clients en Europe, au Maghreb et au Canada. Notre process asynchrone (Notion + Slack + démos vidéo) est conçu pour les équipes distribuées." },
  { q: 'Que se passe-t-il après la livraison ?', a: "Nous restons. Maintenance proactive, monitoring continu, corrections sous 24h et évolutions selon votre roadmap. Livrer n'est pas une fin — c'est le début de notre partenariat." },
]

function FAQ() {
  const [open, setOpen] = useState(null)
  return (
    <section className="sec" id="faq">
      <div className="wrap">
        <div className="sec-head cen rv" data-delay="0">
          <div className="badge">FAQ</div>
          <h2 className="h2">Toutes Vos Questions.<br /><span className="grad-text">Réponses Nettes.</span></h2>
          <p className="sub cen">Pas de jargon. Des réponses directes pour vous aider à décider.</p>
        </div>
        <div className="faq-list rv" data-delay="0.1" style={{ marginTop: 48 }}>
          {FAQS.map((f, i) => (
            <div key={i} className={`faq-item${open === i ? ' open' : ''}`}>
              <button className="faq-q" onClick={() => setOpen(open === i ? null : i)}>
                <span>{f.q}</span><span className="faq-icon">+</span>
              </button>
              <div className="faq-ans"><p>{f.a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   CONTACT CTA
═══════════════════════════════════════════ */
function Contact() {
  return (
    <section className="sec" id="contact">
      <div className="wrap">
        <div className="gc cta-sec rv" data-delay="0">
          <div className="cta-glow" />
          <div className="badge">Passons à l'Action</div>
          <h2 className="cta-title">
            Votre Projet Mérite<br />
            <span className="shimmer">Mieux Que l'Ordinaire.</span>
          </h2>
          <p className="cta-sub">
            Dites-nous ce que vous voulez construire.<br />
            Premier échange gratuit · Sans engagement · Réponse sous 24h 🇫🇷
          </p>
          <div className="cta-btns">
            <Btn href="mailto:contact@launchit.fr" cls="btn-main">Programmer un échange →</Btn>
            <a href="tel:+33625931548" className="btn btn-ghost">📞 +33 6 25 93 15 48</a>
          </div>
          <a href="https://wa.me/33625931548" className="wa" target="_blank" rel="noopener">💬 Écrire sur WhatsApp</a>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════ */
function Footer() {
  const go = (e, id) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ft-grid">
          <div className="ft-brand">
            <a href="#accueil" className="nb-logo" onClick={e => go(e, 'accueil')}>
              <img src="/logo.png" alt="LaunchIT" /><span>Launch<span className="grad-text">IT</span></span>
            </a>
            <p className="ft-desc">Studio d'élite en conception et production de solutions numériques. Fièrement fondé en Corse 🇫🇷</p>
            <div className="ft-soc">
              {[['in', 'LinkedIn'], ['𝕏', 'X'], ['⌥', 'GitHub'], ['◎', 'Instagram']].map(([v, l]) => (
                <a key={l} href="#" className="ft-soc-link" aria-label={l}>{v}</a>
              ))}
            </div>
          </div>
          <div className="ft-col">
            <h4 className="ft-col-title">Navigation</h4>
            <ul className="ft-col-links">
              {[['accueil', 'Accueil'], ['services', 'Services'], ['processus', 'Processus'], ['technologies', 'Technologies'], ['faq', 'FAQ'], ['contact', 'Contact']].map(([id, l]) => (
                <li key={id}><a href={`#${id}`} className="ft-link" onClick={e => go(e, id)}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div className="ft-col">
            <h4 className="ft-col-title">Services</h4>
            <ul className="ft-col-links">
              {['Développement Web', 'Application Mobile', 'E-commerce', 'Logiciel SaaS', 'Automatisation'].map(s => (
                <li key={s}><a href="#services" className="ft-link" onClick={e => go(e, 'services')}>{s}</a></li>
              ))}
            </ul>
          </div>
          <div className="ft-col">
            <h4 className="ft-col-title">Contact</h4>
            <ul className="ft-col-links">
              <li><a href="mailto:contact@launchit.fr" className="ft-link">contact@launchit.fr</a></li>
              <li><a href="tel:+33625931548" className="ft-link">+33 6 25 93 15 48</a></li>
              <li><span className="ft-link">Paris · Corse · Remote</span></li>
              <li><a href="https://wa.me/33625931548" className="ft-link" target="_blank" rel="noopener">WhatsApp</a></li>
            </ul>
          </div>
        </div>
        <div className="ft-bottom">
          <span>© 2024 LaunchIT. Tous droits réservés.</span>
          <div className="ft-legal">
            {['Mentions Légales', 'Confidentialité', 'CGV'].map(l => (
              <a key={l} href="#">{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ═══════════════════════════════════════════
   APP ROOT
═══════════════════════════════════════════ */
export default function App() {
  useScrollReveal()
  useCounters()
  useParticles()
  useCursor()
  useScrollProgress()

  return (
    <>
      <div className="sp-bar" id="sp-bar" />
      <div className="cur-dot" id="cur-dot" />
      <div className="cur-ring" id="cur-ring" />
      <div className="ambient" aria-hidden="true">
        <div className="amb-orb amb-1" />
        <div className="amb-orb amb-2" />
        <div className="amb-orb amb-3" />
      </div>
      <canvas id="ptc" aria-hidden="true" />
      <button className="btt" id="btt" aria-label="Retour en haut" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
      <Navbar />
      <main>
        <Hero />
        <MarqueeSection />
        <div className="sec-divider" />
        <Services />
        <div className="sec-divider" />
        <Pillars />
        <div className="sec-divider" />
        <Process />
        <div className="sec-divider" />
        <Technologies />
        <div className="sec-divider" />
        <Partners />
        <div className="sec-divider" />
        <Team />
        <div className="sec-divider" />
        <FAQ />
        <div className="sec-divider" />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
