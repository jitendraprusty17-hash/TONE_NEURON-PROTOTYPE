const $ = selector => document.querySelector(selector)
const panel = $('#panel')
const message = $('#message')
const result = $('#result')
const copy = $('#copy')
const choices = document.querySelectorAll('.modes button')
let mode = 'Friendly'
let copyTimer

function update() {
  clearTimeout(copyTimer)
  const [tone, tip, output] = coach(message.value, mode)
  $('#tone').textContent = tone
  $('#tip').textContent = tip
  result.textContent = output
  $('#count').textContent = message.value.length + ' / 1000'
  copy.disabled = !message.value.trim()
  $('#clear').disabled = !message.value
  $('#copy span').textContent = 'Copy rewrite'
}

function selectMode(button) {
  for (const choice of choices) choice.setAttribute('aria-pressed', choice === button)
  mode = button.textContent
  update()
}

for (const button of choices) button.onclick = () => selectMode(button)
$('#clear').onclick = () => {
  message.value = ''
  update()
  message.focus()
}
message.oninput = update
message.value = examples[0].text
update()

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
    message.value = item.text
    selectMode(choices[0])
    panel.close()
    location.hash = 'demo'
    $('#demo').scrollIntoView()
  }
  $('#examples').append(option)
}

const titles = {how:'How it works', menu:'Menu', examples:'Try an example', about:'Tone Neuron'}
for (const button of document.querySelectorAll('[data-open]')) {
  button.onclick = () => {
    const key = button.dataset.open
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
