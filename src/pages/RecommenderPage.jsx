import { useState, useRef, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'

// ─── Eyeglass image map by frame style keyword ────────────────────────────────
// Uses Unsplash Source — free, no API key needed
const FRAME_IMAGES = {
  'rectangular': 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&q=80',
  'rectangle':   'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&q=80',
  'round':       'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=400&q=80',
  'oval':        'https://images.unsplash.com/photo-1577803645773-f96470509666?w=400&q=80',
  'square':      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=400&q=80',
  'cat':         'https://images.unsplash.com/photo-1625591342274-013866180fcd?w=400&q=80',
  'cat-eye':     'https://images.unsplash.com/photo-1625591342274-013866180fcd?w=400&q=80',
  'aviator':     'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&q=80',
  'wayfarer':    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80',
  'browline':    'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=400&q=80',
  'rimless':     'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&q=80',
  'semi-rimless':'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&q=80',
  'geometric':   'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=400&q=80',
  'vintage':     'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=400&q=80',
  'classic':     'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&q=80',
  'default':     'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&q=80',
}

function getFrameImage(frameName) {
  const lower = frameName.toLowerCase()
  for (const [key, url] of Object.entries(FRAME_IMAGES)) {
    if (lower.includes(key)) return url
  }
  return FRAME_IMAGES['default']
}

// ─── Parse the raw Gemini response into labeled sections ──────────────────────
function parseResponse(text) {
  const sections = {
    faceShape:  '',
    skinTone:   '',
    ageProfile: '',
    topFrames:  [],
    colors:     '',
    avoid:      '',
    closing:    '',
  }

  // All known section headers
  const HEADERS = [
    'FACE SHAPE ANALYSIS',
    'SKIN TONE ANALYSIS',
    'AGE & STYLE PROFILE',
    'TOP 3 RECOMMENDED FRAMES',
    'COLORS TO CHOOSE',
    'STYLES TO AVOID',
    'CLOSING MESSAGE',
  ]

  // Build a pattern that matches any header
  const headerPattern = HEADERS.map(h => h.replace(/[&]/g, '\\&')).join('|')

  const extract = (label) => {
    // Escape special regex characters in label
    const escaped = label.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&')
    const regex = new RegExp(
      `${escaped}[:\\s]*([\\s\\S]*?)(?=${headerPattern}|$)`,
      'i'
    )
    const match = text.match(regex)
    return match ? match[1].trim() : ''
  }

  sections.faceShape  = extract('FACE SHAPE ANALYSIS')
  sections.skinTone   = extract('SKIN TONE ANALYSIS')
  sections.ageProfile = extract('AGE & STYLE PROFILE')
  sections.colors     = extract('COLORS TO CHOOSE')
  sections.avoid      = extract('STYLES TO AVOID')
  sections.closing    = extract('CLOSING MESSAGE')

  // ── Parse top 3 frames ──
  const framesRaw = extract('TOP 3 RECOMMENDED FRAMES')
  const lines = framesRaw.split('\n').map(l => l.trim()).filter(Boolean)

  const frames = []
  let current = null

  for (const line of lines) {
    // Match: "1. **Classic Rectangular**" or "1. Classic Rectangular:" or "**Classic Rectangular**"
    const numbered = line.match(/^\d+[\.\)]\s*\*{0,2}([A-Za-z][A-Za-z\s\-"']+?)\*{0,2}[:\-]?\s*(.*)/)
    const bolded   = line.match(/^\*{1,2}([A-Za-z][A-Za-z\s\-"']+?)\*{1,2}[:\-]?\s*(.*)/)

    if (numbered) {
      if (current) frames.push(current)
      current = {
        name: numbered[1].trim(),
        desc: numbered[2].trim(),
      }
    } else if (bolded && frames.length < 3) {
      if (current) frames.push(current)
      current = {
        name: bolded[1].trim(),
        desc: bolded[2].trim(),
      }
    } else if (current) {
      // Append continuation lines
      const clean = line.replace(/^[-•*]\s*/, '')
      current.desc += (current.desc ? ' ' : '') + clean
    }
  }

  if (current) frames.push(current)

  // Fallback: if still only 1 frame, try splitting by double newline
  if (frames.length <= 1 && framesRaw) {
    const blocks = framesRaw.split(/\n{2,}/).filter(Boolean)
    if (blocks.length > 1) {
      frames.length = 0
      for (const block of blocks.slice(0, 3)) {
        const firstLine = block.split('\n')[0].replace(/^[\d\.\)\*\s]+/, '').trim()
        const rest = block.split('\n').slice(1).join(' ').trim()
        frames.push({ name: firstLine || 'Recommended Frame', desc: rest || block })
      }
    }
  }

  sections.topFrames = frames.slice(0, 3).length > 0
    ? frames.slice(0, 3)
    : [{ name: 'Recommended Frames', desc: framesRaw }]

  return sections
}

// ─── Info Card ────────────────────────────────────────────────────────────────
function InfoCard({ icon, title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{icon}</span>
        <h3 className="font-bold text-sot-dark text-[15px]">{title}</h3>
      </div>
      <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{children}</p>
    </div>
  )
}

// ─── Frame Card with real image ───────────────────────────────────────────────
function FrameCard({ frame, index }) {
  const [imgError, setImgError] = useState(false)
  const imageUrl = getFrameImage(frame.name)

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row">
      {/* Glass image */}
      <div className="w-full md:w-48 h-44 md:h-auto bg-gray-50 flex-shrink-0 overflow-hidden">
        {!imgError ? (
          <img
            src={imageUrl}
            alt={`${frame.name} eyeglasses`}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/5">
            <span className="text-5xl">👓</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col justify-center">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded-full">
            Frame {index + 1}
          </span>
        </div>
        <h4 className="font-bold text-sot-dark text-lg mb-2">{frame.name}</h4>
        <p className="text-gray-500 text-sm leading-relaxed">{frame.desc}</p>
      </div>
    </div>
  )
}

// ─── Upload Zone ──────────────────────────────────────────────────────────────
function UploadZone({ preview, onFile, onClear }) {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) onFile(file)
  }, [onFile])

  if (preview) {
    return (
      <div className="relative group rounded-2xl overflow-hidden border-2 border-primary/30 shadow-lg max-w-sm mx-auto">
        <img src={preview} alt="Your uploaded photo" className="w-full object-cover max-h-80" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={onClear}
            className="bg-white text-sot-dark font-semibold px-4 py-2 rounded-lg text-sm hover:bg-gray-100 transition-colors"
          >
            Change Photo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={() => inputRef.current.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 max-w-sm mx-auto ${
        dragging ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-gray-200 hover:border-primary/50 hover:bg-primary/5'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={e => { if (e.target.files[0]) onFile(e.target.files[0]) }}
      />
      <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
        </svg>
      </div>
      <p className="font-semibold text-sot-dark mb-1">Drop your photo here</p>
      <p className="text-gray-400 text-sm mb-3">or click to browse</p>
      <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">JPG, PNG, WEBP accepted</span>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function RecommenderPage() {
  const { t } = useLanguage()
  const [file, setFile]       = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)
  const [error, setError]     = useState(null)
  const resultsRef            = useRef(null)

  function handleFile(f) {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
    setError(null)
  }

  function handleClear() {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
  }

  async function analyze() {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload  = () => resolve(reader.result.split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      const mediaType = file.type === 'image/png' ? 'image/png'
                      : file.type === 'image/webp' ? 'image/webp'
                      : 'image/jpeg'

      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mediaType }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err?.error || 'API request failed')
      }

      const data   = await response.json()
      const parsed = parseResponse(data.text)
      setResult(parsed)

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)

    } catch (e) {
      console.error('[SOT Recommender]', e)
      setError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>AI Eyeglass Recommender — Sun Optical Technologies</title>
        <meta name="description" content="Upload your photo and get personalized eyeglass frame recommendations powered by AI. Find the perfect frames for your face shape, skin tone, and style at SOT." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/recommender" />
        <meta property="og:title" content="AI Frame Recommender — SOT" />
        <meta property="og:description" content="Get AI-powered eyeglass recommendations tailored to your face shape and style." />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/recommender" />
      </Helmet>

      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-primary/10 via-white to-white border-b border-gray-100">
        <div className="container-sot py-14 md:py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-semibold mb-5">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
            </svg>
            Powered by Gemini AI
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-sot-dark mb-4 leading-tight">
            {t('recommender.hero.title')}
          </h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            {t('recommender.hero.subtitle')}
          </p>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-sot-gray border-b border-gray-100">
        <div className="container-sot py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: '📸', step: '1', label: t('recommender.how_it_works.step1') },
              { icon: '🤖', step: '2', label: t('recommender.how_it_works.step2') },
              { icon: '👓', step: '3', label: t('recommender.how_it_works.step3') },
            ].map(item => (
              <div key={item.step} className="flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-2xl">
                  {item.icon}
                </div>
                <div>
                  <div className="text-xs font-bold text-primary uppercase tracking-widest mb-0.5">Step {item.step}</div>
                  <div className="text-sm font-medium text-sot-dark">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Upload Section ── */}
      <section className="bg-white section-padding">
        <div className="container-sot">
          <div className="max-w-xl mx-auto">

            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-sot-dark mb-2">{t('recommender.upload.title')}</h2>
              <p className="text-gray-500 text-sm">{t('recommender.upload.instruction')}</p>
            </div>

            <UploadZone preview={preview} onFile={handleFile} onClear={handleClear} />

            {!preview && (
              <div className="mt-6 bg-sot-gray rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">📋 Tips for best results</p>
                <ul className="text-xs text-gray-500 space-y-1">
                  <li>• Face the camera directly — front-facing photo only</li>
                  <li>• Good lighting makes the analysis more accurate</li>
                  <li>• Remove any glasses you currently wear</li>
                  <li>• Tie back or pin hair away from your face</li>
                </ul>
              </div>
            )}

            {file && !loading && !result && (
              <button onClick={analyze} className="btn-primary w-full mt-6 py-4 text-base">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                </svg>
                {t('recommender.upload.analyze_button')}
              </button>
            )}

            {loading && (
              <div className="mt-6 bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
                <div className="spinner w-10 h-10 mx-auto mb-4" />
                <p className="font-semibold text-sot-dark mb-1">{t('recommender.upload.analyzing')}</p>
                <p className="text-gray-400 text-sm">This usually takes 5–10 seconds</p>
              </div>
            )}

            {error && (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd"/>
                </svg>
                <div>
                  <p className="font-semibold text-red-700 text-sm">Analysis failed</p>
                  <p className="text-red-600 text-sm mt-0.5">{error}</p>
                  <button onClick={analyze} className="text-red-600 text-sm underline mt-2 hover:no-underline">Try again</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      {result && (
        <section ref={resultsRef} className="bg-sot-gray section-padding">
          <div className="container-sot">
            <div className="max-w-3xl mx-auto">

              {/* Header */}
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 rounded-full px-4 py-2 text-sm font-semibold mb-4">
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                  Analysis Complete
                </div>
                <h2 className="text-3xl font-bold text-sot-dark mb-2">Your Personalized Recommendations</h2>
                <p className="text-gray-500">Based on your unique features, here's what our AI recommends.</p>
              </div>

              {/* Uploaded photo */}
              <div className="flex justify-center mb-10">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white shadow-lg">
                  <img src={preview} alt="Your photo" className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Face + Skin + Age analysis cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {result.faceShape && (
                  <InfoCard icon="🔷" title={t('recommender.results.face_shape')}>
                    {result.faceShape}
                  </InfoCard>
                )}
                {result.skinTone && (
                  <InfoCard icon="🎨" title={t('recommender.results.skin_tone')}>
                    {result.skinTone}
                  </InfoCard>
                )}
                {result.ageProfile && (
                  <InfoCard icon="✨" title={t('recommender.results.age_profile')}>
                    {result.ageProfile}
                  </InfoCard>
                )}
              </div>

              {/* Top 3 frames with images */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-sot-dark mb-4 flex items-center gap-2">
                  <span className="text-2xl">👓</span>
                  {t('recommender.results.top_frames')}
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {result.topFrames.map((frame, i) => (
                    <FrameCard key={i} frame={frame} index={i} />
                  ))}
                </div>
              </div>

              {/* Colors + Avoid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {result.colors && (
                  <InfoCard icon="🎨" title={t('recommender.results.colors')}>
                    {result.colors}
                  </InfoCard>
                )}
                {result.avoid && (
                  <InfoCard icon="🚫" title={t('recommender.results.avoid')}>
                    {result.avoid}
                  </InfoCard>
                )}
              </div>

              {/* Closing message */}
              {result.closing && (
                <div className="bg-white rounded-2xl border border-primary/20 p-6 text-center mb-8">
                  <span className="text-3xl mb-3 block">💙</span>
                  <p className="text-gray-700 leading-relaxed italic">"{result.closing}"</p>
                  <p className="text-xs text-gray-400 mt-2">— Your SOT AI Optical Consultant</p>
                </div>
              )}

              {/* Try again */}
              <div className="text-center mb-4">
                <button onClick={handleClear} className="btn-ghost text-sm">
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd"/>
                  </svg>
                  Try Another Photo
                </button>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="bg-primary">
        <div className="container-sot py-14 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            {result ? t('recommender.results.visit_cta') : t('recommender.cta.title')}
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-md mx-auto">
            {t('recommender.cta.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/booking" className="bg-white text-primary font-bold px-8 py-4 rounded-lg hover:bg-primary-50 transition-colors shadow-lg">
              {t('recommender.cta.button')}
            </Link>
            <Link to="/branches" className="border-2 border-white/50 text-white font-semibold px-8 py-4 rounded-lg hover:bg-white/10 transition-colors">
              Find Nearest Branch
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
