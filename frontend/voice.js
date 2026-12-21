// Web Audio runs locally. Only the sample and selected files go to the speakers.
;(() => {
  const stage = $('#voice-stage')
  const portrait = $('.portrait')
  const canvas = $('#wave')
  const pen = canvas.getContext('2d')
  const picker = $('#audio-file')
  const stopButton = $('#stop-voice')
  let session

  function draw(samples) {
    pen.clearRect(0, 0, canvas.width, canvas.height)
    pen.fillStyle = '#2867a1'
    for (let i = 0; i < 72; i++) {
      const height = samples ? Math.min(114, 5 + Math.abs(samples[i * 9]) * 410) : 5
      pen.fillRect(10 * i, 60 - height / 2, 5, height)
    }
  }

  function show(mood, tip) {
    stage.dataset.mood = mood
    $('#expression').textContent = mood
    $('#voice-tip').textContent = tip
  }

  function controls(active) {
    for (const button of [$('#listen'), $('#play-sample'), $('#choose-file')]) button.hidden = active
    stopButton.hidden = !active
  }

  function stop() {
    const active = session
    if (!active) return
    session = null
    cancelAnimationFrame(active.frame)
    active.stream?.getTracks().forEach(track => track.stop())
    active.node?.disconnect()
    active.context?.close()
    controls(false)
    draw()
    $('#input-name').textContent = 'Stopped'
    $('#volume').textContent = '— dBFS'
    $('#pitch').textContent = '— Hz'
    const summary = [...active.moods].join(' → ')
    show('Session complete', summary ? 'Neuro reacted to your delivery. ' + summary : 'Try the voice sample or speak near your microphone.')
  }

  // Estimate the fundamental from repetitions in a short, voiced audio window.
  function pitchOf(samples, rate) {
    let best = 0.66
    let period = 0
    const size = Math.min(1024, samples.length - Math.ceil(rate / 75))
    for (let lag = Math.floor(rate / 410); lag < rate / 75; lag += 2) {
      let product = 0
      let energy = 0
      for (let i = 0; i < size; i += 3) {
        const a = samples[i]
        const b = samples[i + lag]
        product += a * b
        energy += a * a + b * b
      }
      const similarity = 2 * product / energy
      if (similarity > best) {
        period = lag
        best = similarity + 0.015
      }
    }
    return period ? Math.round(rate / period) : 0
  }

  function monitor(active, analyser) {
    const samples = new Float32Array(analyser.fftSize)
    let lastFrame = -100
    let lastChange = -500
    let volume = -65
    let baseline = 0
    const tips = {
      Soft: 'Quiet delivery. Move a little closer or project your next sentence.',
      Steady: 'Even delivery. Pause briefly before your main point.',
      Bright: 'Your pitch lifted. That can help a key word stand out.',
      Animated: 'Strong emphasis. Try a softer ending to balance the energy.',
      Surprised: 'A sudden jump in volume caught Neuro’s attention.',
      Listening: 'Waiting for sound…'
    }
    function tick(time) {
      if (active !== session) return
      active.frame = requestAnimationFrame(tick)
      if (time - lastFrame < 65) return
      lastFrame = time
      analyser.getFloatTimeDomainData(samples)
      draw(samples)
      const db = Math.max(-90, 10 * Math.log10(samples.reduce((sum, x) => sum + x*x, 0) / samples.length))
      const pitch = db > -55 ? pitchOf(samples, active.context.sampleRate) : 0
      $('#volume').textContent = Math.round(db) + ' dBFS'
      $('#pitch').textContent = pitch ? pitch + ' Hz' : '— Hz'
      const jump = db - volume
      volume = volume * .6 + db * .4
      let mood = 'Steady'
      if (db > -21 && jump > 14) mood = 'Surprised'
      else if (volume < -54) mood = 'Listening'
      else if (volume < -34) mood = 'Soft'
      else if (volume > -25) mood = 'Animated'
      else if (baseline && pitch > baseline * 1.2) mood = 'Bright'
      if (pitch) baseline = baseline ? baseline * .9 + pitch * .1 : pitch
      if (time - lastChange > 430 && stage.dataset.mood !== mood) {
        show(mood, tips[mood])
        if (mood !== 'Listening') active.moods.add(mood)
        lastChange = time
      }
    }
    active.frame = requestAnimationFrame(tick)
  }

  async function start(kind, file) {
    stop()
    const active = { moods: new Set() }
    session = active
    controls(true)
    show('Listening', kind === 'Mic' ? 'Allow microphone access to start.' : 'Opening audio…')
    $('#input-name').textContent = kind
    try {
      const context = active.context = new AudioContext()
      await context.resume()
      if (active !== session) return
      const analyser = context.createAnalyser()
      analyser.fftSize = 4096
      if (kind === 'Mic') {
        const stream = await navigator.mediaDevices.getUserMedia({audio:true})
        if (active !== session) {
          stream.getTracks().forEach(track => track.stop())
          return
        }
        active.stream = stream
        stream.getAudioTracks()[0].onended = () => { if (session === active) stop() }
        active.node = context.createMediaStreamSource(stream)
        active.node.connect(analyser)
        show('Listening', 'Say a few words. Try changing your emphasis.')
      } else {
        const bytes = file ? await file.arrayBuffer() : Uint8Array.from(atob(sampleWave), c => c.charCodeAt(0)).buffer
        const buffer = await context.decodeAudioData(bytes)
        if (active !== session) return
        active.node = context.createBufferSource()
        active.node.buffer = buffer
        active.node.connect(analyser).connect(context.destination)
        active.node.onended = () => { if (active === session) stop() }
        active.node.start()
      }
      monitor(active, analyser)
    } catch {
      if (active !== session) return
      stop()
      show('Try again', kind === 'Mic' ? 'Microphone unavailable. Check browser permissions or play the sample.' : 'Unable to play this clip. Try a WAV or MP3 file.')
    }
  }

  $('#listen').onclick = () => start('Mic')
  $('#play-sample').onclick = () => start('Sample')
  $('#choose-file').onclick = () => picker.click()
  picker.onchange = () => {
    const file = picker.files[0]
    if (file) start('File', file)
    picker.value = ''
  }
  stopButton.onclick = stop
  for (const button of document.querySelectorAll('[data-open="voice"]')) {
    button.addEventListener('click', () => {
      stage.append(portrait)
      show('Talk to Neuro', 'Speak softly, then add emphasis. Watch Neuro react to your volume and pitch.')
      $('#input-name').textContent = 'Ready'
      draw()
    })
  }
  panel.addEventListener('close', () => {
    stop()
    if (stage.contains(portrait)) $('.footline').before(portrait)
  })
  window.addEventListener('pagehide', stop)
  if (location.hash === '#voice') $('.intro [data-open="voice"]').click()
})()
