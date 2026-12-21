const $ = selector => document.querySelector(selector)
const panel = $('#panel')
const message = $('#message')
const result = $('#result')
const copy = $('#copy')
const choices = document.querySelectorAll('.modes button')
let mode = 'Friendly'
const endpoint = document.querySelector('meta[name="coach-api"]')?.content
for (const link of document.querySelectorAll('[data-dashboard]')) {
  if (!location.pathname.startsWith('/studio/')) link.href = 'http://127.0.0.1:8000/'
  if (location.protocol === 'file:') link.remove()
}
const review = $('#review-button')
let copyTimer
let pending
let revision = 0
let analysis
let previous = ''
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const highlights = $('#highlights')
const editor = $('.editor')
const replay = $('#rescan')
const stages = ['Reading the message…', 'Checking tone and sarcasm…', 'Comparing three rewrites…']

function matchScroll() {
  highlights.style.width = message.clientWidth + 'px'
  highlights.scrollTop = message.scrollTop
}
message.addEventListener('scroll', matchScroll)
new ResizeObserver(matchScroll).observe(message)

function showHighlights(text, hits) {
  highlights.replaceChildren()
  let cursor = 0
  for (const hit of hits) {
    const mark = document.createElement('mark')
    mark.textContent = text.slice(hit.start, hit.end)
    highlights.append(text.slice(cursor, hit.start), mark)
    cursor = hit.end
  }
  highlights.append(text.slice(cursor) + '\n')
  matchScroll()
}

function showStage(label, percent) {
  $('#stage').textContent = label
  $('#bar').style.width = percent + '%'
}

function showFindings() {
  const findings = $('#findings')
  findings.replaceChildren()
  const hits = analysis?.hits ?? []
  showHighlights(message.value, hits)
  if (!analysis) {
    showStage(message.value.trim() ? 'Waiting for a pause…' : 'Ready to scan', 0)
    return
  }
  const count = hits.length
  showStage('Scan complete · ' + count + (count === 1 ? ' flag' : ' flags'), 100)
  for (const label of new Set(hits.map(hit => hit.label))) {
    const tag = document.createElement('button')
    tag.textContent = label
    tag.title = 'Locate the phrase in your message'
    tag.onclick = () => {
      const hit = hits.find(item => item.label === label)
      message.focus()
      message.setSelectionRange(hit.start, hit.end)
      const mark = highlights.querySelectorAll('mark')[hits.indexOf(hit)]
      message.scrollTop = mark.offsetTop - message.clientHeight / 2
    }
    findings.append(tag)
  }
}

function render() {
  clearTimeout(copyTimer)
  const busy = Boolean(message.value.trim() && !analysis)
  editor.classList.toggle('scanning', busy)
  replay.disabled = !analysis
  $('#tone').textContent = analysis?.tone ?? (busy ? '' : 'Ready when you are')
  $('#tip').textContent = analysis?.tip ?? (busy ? '' : 'Start typing to see how your message might sound.')
  result.textContent = analysis?.rewrites[mode] ?? (busy ? '' : 'Your rewrite will appear here.')
  $('#count').textContent = message.value.length + ' / 1000'
  copy.disabled = review.disabled = !analysis
  $('#clear').disabled = !message.value
  $('#undo').hidden = !previous
  $('#copy span').textContent = 'Copy rewrite'
}

async function getAnalysis(text) {
  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(1500)
      })
      if (!response.ok) throw new Error('API unavailable')
      const data = await response.json()
      if (data?.tone && data.tip && Array.isArray(data.hits) &&
          Array.from(choices).every(choice => data.rewrites?.[choice.textContent])) {
        return { data, source: 'Analysis runs on the local server.' }
      }
    } catch {
      // The presenter can carry on if the local service stops.
    }
  }
  const source = endpoint ? 'Offline mode · Analysis runs in your browser.' : 'Analysis runs in your browser.'
  return { data: analyze(text), source }
}

function update(delay = 0, duration = 1950) {
  const text = message.value
  const current = ++revision
  clearTimeout(pending)
  analysis = null
  render()
  showFindings()
  if (!text.trim()) return
  if (reduced.matches) duration = 0
  pending = setTimeout(async () => {
    const request = getAnalysis(text)
    if (duration) {
      for (const [index, stage] of stages.entries()) {
        showStage(stage, [24, 61, 91][index])
        if (index === 1) showHighlights(text, scanPhrases(text))
        await new Promise(resolve => setTimeout(resolve, duration / stages.length))
        if (current !== revision) return
      }
    }
    const { data, source } = await request
    if (current !== revision) return
    analysis = data
    $('#source').textContent = source
    showFindings()
    render()
  }, delay)
}

function selectMode(button) {
  for (const choice of choices) choice.setAttribute('aria-pressed', choice === button)
  mode = button.textContent
  render()
}

for (const button of choices) button.onclick = () => selectMode(button)
$('#clear').onclick = () => {
  previous = message.value
  message.value = ''
  update()
  message.focus()
}
$('#undo').onclick = () => {
  message.value = previous
  previous = ''
  update()
  message.focus()
}
message.oninput = () => {
  previous = ''
  update(350, 930)
}
$('#keep').onclick = () => panel.close()
$('#apply').onclick = () => {
  previous = message.value
  message.value = result.textContent
  panel.close()
  update()
  message.focus()
}
message.value = examples[0].text
update(0, 0)
replay.onclick = () => update()
// Begin the first presentation scan as the editor comes into view.
const firstVisit = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return
  firstVisit.disconnect()
  if (revision === 1 && !reduced.matches) update()
}, { threshold: 0.25 })
firstVisit.observe($('.draft'))

copy.onclick = async () => {
  const label = $('#copy span')
  try {
    await navigator.clipboard.writeText(result.textContent)
    label.textContent = 'Copied!'
  } catch {
    // A local file can open in a browser without the Clipboard API.
    const range = document.createRange()
    range.selectNodeContents(result)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    if (document.execCommand('copy')) {
      label.textContent = 'Copied!'
      selection.removeAllRanges()
    } else label.textContent = 'Select Copy to finish'
  }
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => { label.textContent = 'Copy rewrite' }, 2400)
}

for (const item of examples) {
  const option = document.createElement('button')
  const sample = document.createElement('span')
  option.textContent = item.name
  sample.textContent = item.text
  option.append(sample)
  option.onclick = () => {
    previous = message.value
    message.value = item.text
    selectMode(choices[0])
    update()
    panel.close()
    location.hash = 'demo'
    $('#demo').scrollIntoView()
  }
  $('#examples').append(option)
}

// A presentation-only account lives in memory until sign-out or reload.
let applied = 0
function accountStep(step, title) {
  for (const section of ['register', 'verify', 'signed-in']) {
    $('#' + section).hidden = section !== step
  }
  titles.account = title
  $('#panel-title').textContent = title
}

function newCode() {
  $('#code').textContent = String(100000 + Math.floor(Math.random() * 900000))
  $('#otp').value = ''
  $('#code-error').textContent = ''
  $('#otp').focus()
}

$('#register').onsubmit = event => {
  event.preventDefault()
  accountStep('verify', 'Verify email')
  $('#destination').textContent = 'Signing in as ' + $('#email').value
  newCode()
}
$('#resend').onclick = newCode
$('#edit-account').onclick = () => accountStep('register', 'Demo sign-in')
$('#verify').onsubmit = event => {
  event.preventDefault()
  if ($('#otp').value !== $('#code').textContent) {
    $('#code-error').textContent = 'Enter the six digits shown above.'
    $('#otp').select()
    return
  }
  const name = $('#nickname').value.trim()
  $('#profile').textContent = 'My session'
  $('#welcome').textContent = 'Welcome, ' + name + '!'
  applied = 0
  $('#progress').textContent = 'Rewrites applied this session · 0'
  accountStep('signed-in', 'My session')
}
$('#apply').addEventListener('click', () => {
  if (!$('#signed-in').hidden) {
    applied += 1
    $('#progress').textContent = 'Rewrites applied this session · ' + applied
  }
})
$('#logout').onclick = () => {
  $('#register').reset()
  $('#verify').reset()
  $('#profile').textContent = 'Demo sign-in'
  for (const id of ['code', 'destination', 'welcome', 'progress']) $('#' + id).textContent = ''
  accountStep('register', 'Demo sign-in')
}

const titles = {voice:'Voice demo', how:'How it works', menu:'Menu', examples:'Try an example', about:'Tone Neuron', review:'Review draft', account:'Demo sign-in'}
for (const button of document.querySelectorAll('[data-open]')) {
  button.onclick = () => {
    const key = button.dataset.open
    if (key === 'review') {
      $('#review-tone').textContent = analysis.tone
      $('#review-tip').textContent = analysis.tip
      $('#original').textContent = message.value
      $('#review-mode').textContent = mode + ' rewrite'
      $('#suggestion').textContent = result.textContent
      const remaining = scanPhrases(result.textContent).length
      $('#comparison').textContent = 'Tone flags · Original ' + analysis.hits.length + ' → Rewrite ' + remaining
      $('#apply').disabled = result.textContent.length > message.maxLength
      $('#apply').textContent = $('#apply').disabled ? 'Over 1000 characters' : 'Use rewrite'
    }
    for (const section of panel.querySelectorAll(':scope > div')) section.hidden = section.id !== key
    $('#panel-title').textContent = titles[key]
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
    $('.close').focus({preventScroll:true})
  }
}
$('.close').onclick = () => panel.close()
panel.onclick = event => {
  if (event.target.closest('a')) panel.close()
  if (event.target !== panel) return
  const box = panel.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) panel.close()
}

// Use the original felt pupils and glints inside fixed eye sockets.
const gaze = document.querySelectorAll('.pupil')
const eyelids = $('#blink')
const still = matchMedia('(prefers-reduced-motion: reduce)')
let lastBlink = 0
let blinking = false
let direction = -1

function blink() {
  if (blinking || still.matches || document.hidden || panel.open || window.scrollY > innerHeight * .8) return
  blinking = true
  lastBlink = performance.now()
  function draw(time) {
    const progress = Math.min(1, (time - lastBlink) / 215)
    const closed = Math.sin(progress * Math.PI)
    // Each aperture closes from both sides, ending on a curved seam.
    let mask = 'M380 405H750V550H380Z'
    let seams = ''
    for (const [x,y] of [[457,487],[677,472]]) {
      const top = y - 78 + 111 * closed
      const bottom = y + 73 - 40 * closed
      const edge = y + 6
      const curve = 'M' + (x-60) + ' ' + edge + ' C' + (x-60) + ' ' + top + ' ' + (x+60) + ' ' + top + ' ' + (x+60) + ' ' + edge
      mask += curve + ' C' + (x+60) + ' ' + bottom + ' ' + (x-60) + ' ' + bottom + ' ' + (x-60) + ' ' + edge + 'Z'
      seams += curve
    }
    $('#shutters').setAttribute('d',mask)
    $('#lashes').setAttribute('d',seams)
    eyelids.setAttribute('visibility', progress === 1 ? 'hidden' : 'visible')
    if (progress < 1) requestAnimationFrame(draw)
    else blinking = false
  }
  requestAnimationFrame(draw)
}

function look(x, y) {
  if (still.matches || panel.open) return
  const rect = $('#eyes').getBoundingClientRect()
  const dx = (x - rect.left - rect.width * .5) / rect.width
  const dy = (y - rect.top - rect.height * .343) / rect.height
  const next = Math.abs(dx) > .16 ? Math.sign(dx) : direction
  if (next !== direction && performance.now() - lastBlink > 1000) blink()
  direction = next
  const horizontal = 24 * Math.tanh(dx * 3.4)
  const vertical = 12 * Math.tanh(dy * 4)
  gaze.forEach(pupil => { pupil.style.transform = 'translate(' + horizontal + 'px,' + vertical + 'px)' })
}
$('#home').onpointermove = event => look(event.clientX, event.clientY)
$('.portrait').onpointerdown = event => { look(event.clientX, event.clientY); blink() }
function idleBlink() {
  setTimeout(() => {
    if (performance.now() - lastBlink > 2400) blink()
    idleBlink()
  }, 3800 + Math.random() * 3400)
}
idleBlink()
