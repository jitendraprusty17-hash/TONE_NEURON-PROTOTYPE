// The showcase examples are hand-written. Other messages use lightweight English rules.
const examples = [
  {
    name: 'Following up',
    text: 'I already asked twice. Send me the report today.',
    tone: 'Sounds impatient',
    tip: '“Already asked twice” puts the focus on the delay. Lead with what you need and keep the deadline.',
    Friendly: 'Hey, could you send me the report today? Thanks so much!',
    Professional: 'I’m following up on my earlier requests. Please send me the report by the end of today.',
    Direct: 'Please send me the report today.'
  },
  {
    name: 'Sarcasm · Missed deadline',
    text: 'Great job missing the deadline again!',
    Friendly: 'We missed the deadline again. Can we figure out what got in the way together?',
    Professional: 'We missed another deadline. Could you share what caused the delay and propose a revised delivery date?',
    Direct: 'We missed the deadline again. Please send a revised delivery date.'
  },
  {
    name: 'Sarcasm · Another meeting',
    text: 'Oh great, another meeting that could have been an email. 🙄',
    Friendly: 'Could we try an email update next time? It might save us all a little time.',
    Professional: 'For future updates like this, could we use email and reserve meetings for decisions?',
    Direct: 'Please send the next update by email.'
  },
  {
    name: 'Sarcasm · Late reply',
    text: 'Wow, thanks for finally replying. I only waited three days.',
    Friendly: 'Thanks for getting back to me. Could you give me a quick heads-up next time if you need a few days?',
    Professional: 'Thank you for replying. The three-day wait affected my planning. Could you confirm receipt sooner next time?',
    Direct: 'I waited three days for a reply. Please confirm receipt sooner next time.'
  },
  {
    name: 'Giving feedback',
    text: 'This makes no sense. You need to redo the introduction.',
    tone: 'Sounds critical',
    tip: '“Makes no sense” may feel dismissive. Point to the part that’s unclear and suggest a next step.',
    Friendly: 'I got a little lost in the introduction. Could you give it another pass? Thanks!',
    Professional: 'The introduction is difficult to follow. Could you revise it to clarify the main point?',
    Direct: 'Please rewrite the introduction to make it clearer.'
  },
  {
    name: 'Making a request',
    text: 'Sorry to bother you, but maybe we could move our meeting to Friday?',
    tone: 'Sounds hesitant',
    tip: 'The apology and “maybe” soften the same request twice. A single polite question is enough.',
    Friendly: 'Hey, would Friday work for our meeting instead?',
    Professional: 'Would it be possible to reschedule our meeting for Friday?',
    Direct: 'Can we move our meeting to Friday?'
  },
  {
    name: 'Setting a boundary',
    text: 'Stop texting me after work. It’s really annoying.',
    tone: 'Sounds frustrated',
    tip: '“Really annoying” could start an argument. Focus on when you’re available.',
    Friendly: 'Hey, I’m trying to switch off after work. Could we keep texts to working hours?',
    Professional: 'Please limit messages to working hours so I can keep my evenings free.',
    Direct: 'Please only text me during work hours.'
  },
  {
    name: 'Email · Urgent correction',
    text: "You clearly didn't understand the instructions. Fix this immediately.",
    tone: 'Sounds accusatory',
    tip: '“You clearly” assigns blame. Focus on the correction and explain how soon you need it.',
    Friendly: 'I think we may have read the instructions differently. Could you take another look and make the changes as soon as you can?',
    Professional: 'There may have been a misunderstanding about the instructions. Could you review them and make the necessary changes as soon as possible?',
    Direct: 'Please review the instructions and correct this immediately.'
  },
  {
    name: 'Meeting · Disagreement',
    text: 'That will never work. You missed the whole point.',
    tone: 'Sounds dismissive',
    tip: '“Never work” can shut down the discussion. State your concern and invite the other person to respond.',
    Friendly: 'I’m not sure this solves the problem we started with. Could we walk through it together?',
    Professional: 'I’m concerned this approach may miss our main objective. Could we revisit how it addresses that objective?',
    Direct: 'I don’t think this meets our goal. Let’s revisit the approach.'
  },
  {
    name: 'Global team · Time zones',
    text: 'Can you send me the figures by EOD?',
    tone: 'Deadline may be unclear',
    tip: '“EOD” can mean different times across offices. Confirm whose working day sets the deadline.',
    Friendly: 'Could you send me the figures by the end of your workday today? Thanks!',
    Professional: 'Please send the figures by the end of your working day today and confirm your time zone.',
    Direct: 'Send me the figures by the end of your workday today.'
  }
]

function sarcasmCue(text) {
  const patterns = [
    [/\b(?:oh[,\s]+great[!,.…\s]+just what (?:i|we) needed|thanks a lot for that[.!]*\s*🙄|just what (?:i|we) needed[!,.…\s]+another)\b/iu,
      'This reaction may express frustration indirectly. Describe the issue and ask for a next step.'],
    [/\b(?:great|good|nice|amazing|fantastic|brilliant|excellent|perfect|awesome|wonderful)(?: (?:job|work|timing))?\b(?=[\s\S]{0,55}\b(?:missed|missing|forgot|forgetting|failed|failing|broke|breaking|ruined|ruining|late again|another (?:delay|meeting|bug|outage|problem|error)|messed up|messing up)\b)/i,
      'Praise next to a setback can sound like a dig. Name the problem and suggest a next step.'],
    [/\b(?:thanks|thank you)(?: a lot| so much)? for (?:nothing|finally|ignoring|wasting|making me wait|not (?:replying|responding|showing up|helping))\b/i,
      'The thank-you can read as a complaint. Describe the impact and ask for what you need.'],
    [/\b(?:yeah[ ,]+right|just what (?:i|we) needed|what a surprise|so much for that|slow clap|i (?:just )?love (?:it )?when)\b(?=[\s\S]{0,90}(?:🙄|another|again|late|wait|ignore|miss|cancel|forget|fail|break|never|hours|delay|crash|stuck|don['’]t))|\byeah[ ,]+right\b(?!\s+(?:now|here|there|away|after|before|on|at|next|in)\b)/i,
      'This phrase can imply the opposite of its literal meaning. Say what you disagree with or want changed.'],
    [/🙄|(?:^|\s)\/s(?=\s|$)/iu,
      'This cue can make a sincere sentence sound ironic. Make the concern explicit so the reader can respond.']
  ]
  for (const [pattern, tip] of patterns) {
    const match = text.match(pattern)
    if (match) return { start: match.index, end: match.index + match[0].length, tip }
  }
}

function rephraseSarcasm(text, mode) {
  let point = text.replace(/🙄|(?:^|\s)\/s(?=\s|$)/gu, '').trim()
    .replace(/^(?:oh|wow|well)[,\s!]+/i, '')
    .replace(/^(?:great|good|nice|amazing|fantastic|brilliant|excellent|perfect|awesome|wonderful)(?: (?:job|work|timing))?(?: (?:on|at))?[\s,!.…:-]+/i, '')
    .replace(/^(?:yeah[ ,]+right|just what (?:i|we) needed|what a surprise|so much for that|slow clap)[\s,!.…:-]*/i, '')
    .replace(/^like (?:that|this) (?:will|would|could) work\b/i, 'I’m concerned this approach may fall short')
    .replace(/^i (?:just )?love (?:it )?when /i, 'It’s frustrating when ')
    .replace(/^(?:thanks|thank you)(?: a lot| so much)? for nothing\b/i, 'I still need help')
    .replace(/^(?:thanks|thank you)(?: a lot| so much)? for finally /i, 'I would have appreciated an earlier response. Thanks for ')
    .replace(/^(?:thanks|thank you)(?: a lot| so much)? for /i, 'I’m concerned about ')
    .replace(/^missing /i, 'We missed ')
    .replace(/^breaking /i, 'We broke ')
    .replace(/^forgetting /i, 'We forgot ')
    .replace(/^another /i, 'We have another ')
    .replace(/[.!?…]+$/, '').trim()
  if (!point || /^(?:great|perfect|awesome|brilliant|nice|thanks|sure|fantastic|wonderful)(?: job)?$/i.test(point)) {
    point = 'I have concerns about this'
  }
  const followUp = {
    Friendly: 'Could we talk through this together?',
    Professional: 'Could we agree on how to address this?',
    Direct: 'Let’s decide what to do next.'
  }
  return capitalize(point) + '. ' + followUp[mode]
}

function toneOf(text) {
  const signals = [
    [/\b(?:EOD|COB|end of (?:the )?day|close of business)\b/i, 'ambiguous', 'Specify whose workday you mean or add a time zone.'],
    [/\byou (?:clearly|obviously)\b/i, 'accusatory', 'Focus on the task and describe the change you want.'],
    [/\b(?:idiot|stupid|terrible|ridiculous|useless|hate|annoying|awful|angry|frustrat\w*|unacceptable|nonsense)\b|you (?:always|never)|what is wrong|why (?:didn['’]t|haven['’]t|can['’]t) you/i, 'frustrated', 'Describe what happened and the change you want.'],
    [/\b(?:asap|now|urgent(?:ly)?|immediately|hurry|right away|already|again and again)\b|[!?]{2,}/i, 'urgent', 'A specific deadline can make the request easier to act on.'],
    [/\b(?:maybe|sorry to bother|perhaps|possibly|i guess|sort of|kind of|just wondering|not sure|i think)\b/i, 'hesitant', 'Try leading with your question or recommendation.'],
    [/\b(?:sorry|apologi[sz]e|my fault|my bad)\b/i, 'apologetic', 'Acknowledge what happened and include how you’ll put it right.'],
    [/\b(?:thanks|thank you|appreciate|grateful|great|love|awesome|amazing|wonderful|congrats|excited|happy|fantastic|excellent|nice)\b|[😊❤️🎉]/iu, 'warm', 'Naming a specific detail can make the appreciation feel personal.'],
    [/\b(?:please|could you|would you|would it|kindly)\b/i, 'polite', 'The request leaves room for a response. Add a deadline if timing matters.'],
    [/^(?:send|give|stop|do|fix|reply|finish|tell|make|bring|update|call|check|share|review|get|move|come|go)\b|\byou (?:need to|must|have to)\b/i, 'direct', 'A quick greeting or “please” can soften an instruction.'],
    [/\?/, 'curious', 'A single clear question makes it easier to reply.'],
    [/^(hey|hello|hi|good morning)\b/i, 'friendly', 'A greeting sets a conversational tone. Follow it with your main point.']
  ]
  if (/(?:\b[A-Z]{3,}\b\s*){2,}/.test(text)) {
    return ['Sounds intense', 'Several words in capitals can read like shouting. Try sentence case.']
  }
  for (const [pattern, tone, advice] of signals) {
    const match = text.match(pattern)
    if (match) return ['Sounds ' + tone, '“' + match[0] + '” can read as ' + tone + '. ' + advice]
  }
  return ['Sounds neutral', text.length > 180 ? 'Break longer thoughts into shorter sentences to make your main point clear.' : 'The language is fairly matter-of-fact. Try a greeting for a warmer opening.']
}

const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1)
function rewrite(text, mode) {
  const friendly = mode === 'Friendly'
  const direct = mode === 'Direct'
  let draft = text.replace(/([!?]){2,}/g, '$1').replace(/[ \t]+/g, ' ')
  if (/^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(draft)) {
    draft = draft.toLowerCase().replace(/\bi\b/g,'I').replace(/(^|[.?!]\s+)[a-z]/g, capitalize)
  }
  draft = draft.replace(/^(?:hello|hi|hey)(?: there)?[!,.]?\s+/i, '')
    .replace(/\b(?:eod|cob)\b/gi, 'the end of your workday')
    .replace(/^you (?:clearly|obviously) (?:didn['’]t understand|misunderstood)/i, 'We may need to clarify')
    .replace(/^you (?:clearly |obviously )?missed (?:it|the point)\b/i, 'We may have missed something')
    .replace(/^you (?:clearly |obviously )?missed\b/i, 'We may have overlooked')
    .replace(/^you (?:clearly|obviously) /i, 'It looks like you ')
    .replace(/([.!?]\s+)fix this\b/gi, friendly ? '$1Could you fix this' : '$1Please fix this')
    .replace(/(could you fix this[^.!?]*)[.!]$/i, '$1?')
    .replace(/^i already asked (?:twice|once|before)[.!]\s*/i, '')
    .replace(/^(?:sorry to bother you[,.]? (?:but )?|i (?:was )?just (?:wanted to ask if |wondering if )|maybe |perhaps )/i, '')
    .replace(/\b(?:asap|immediately|right now)\b/gi, friendly ? 'as soon as you can' : 'as soon as possible')
    .replace(/\bnow(?=[!?.]*$)/i, friendly ? 'as soon as you can' : 'now')
    .replace(/^i (?:really )?hate\b/i, friendly ? 'I’m having a hard time with' : 'I strongly dislike')
    .replace(/^you never ([^.!?]+)[.!?]*$/i, 'I’ve noticed a recurring issue. Could you $1?')
    .replace(/^this makes no sense/i, 'I’m having trouble following this')
    .replace(/^why haven['’]t you (?:sent|given) me (.+?)\?*$/i, 'Could you send me $1?')
    .replace(/\bthis (?:is|looks) (?:stupid|terrible|ridiculous|awful|useless)\b/gi, 'this needs another look')
    .replace(/^you (?:must|have to|need to) /i,'')
    .replace(/^i (?:want|need) you to /i,'')

    .trim() || text
  const request = draft.match(/^(?:(?:can|could|would|will) you (?:please )?|please |kindly )(.+?)\s*[!?.]*$/i)
  const imperative = /^(?:send|give|stop|do|fix|reply|finish|tell|make|bring|update|call|check|share|review|get|move|come|go|help|let|look|forward|meet|respond|leave|read|take|provide|confirm|complete|wait|keep|show|pass|explain|clean|write|submit|email|text|pay)\b/i
  if ((request || imperative.test(draft)) && !/[.?!]\s/.test(draft)) {
    const action = (request?.[1] || draft).replace(/[!?.]+$/, '').replace(/^[A-Z]/, c => c.toLowerCase())
    if (friendly) return 'Hey, could you ' + action + '? Thanks!'
    if (direct) return capitalize(action) + '.'
    return 'Please ' + action + '.'
  }
  if (direct) {
    draft = draft.replace(/^(?:i think |i guess |i feel like |just |please )/i,'')
      .replace(/\b(?:really|very|actually|possibly|basically|perhaps) +/gi,'')
      .replace(/\b(?:would|could) you\b/gi, 'can you').replace(/!+$/g,'.') || text
  } else if (!friendly) {
    draft = draft.replace(/\bthanks\b/gi,'thank you').replace(/\bcan you\b/gi,'could you')
      .replace(/\bwon['’]t\b/gi,'will not').replace(/\bcan['’]t\b/gi,'cannot')
      .replace(/\bi['’]m\b/gi,'I am').replace(/\b(?:awesome|cool)\b/gi,'great').replace(/!$/,'.')
  } else {
    draft = draft.replace(/\bthank you\b/gi,'thanks').replace(/\bcan you\b/gi,'could you')
  }
  draft = capitalize(draft.trim() || text)
  if (/[\p{L}\p{N}]$/u.test(draft)) draft += /^(can|could|would|will|do|does|when|why|how|what|where|are|is)\b/i.test(draft) ? '?' : '.'
  if (direct) return draft
  if (/^(hey|hello|hi|good morning)\b/i.test(draft)) return draft
  if (friendly && /^(I’m having|I’ve noticed|I’m sorry|sorry\b)/i.test(draft)) return draft
  return (friendly ? 'Hey! ' : 'Hello,\n\n') + draft
}

// Keep offsets in the original string so highlights line up with the editor.
function scanPhrases(text, cue = sarcasmCue(text)) {
  const rules = [
    ['Blame', /\b(?:you (?:clearly|obviously|never|always)|you missed the whole point|your fault|you failed to)\b/gi],
    ['Dismissive language', /\b(?:makes no sense|never work|really annoying|stupid|idiot|ridiculous|terrible|useless|hate|awful|unacceptable|nonsense)\b/gi],
    ['Pressure', /\b(?:already asked (?:twice|once|before)|asap|right now|now|immediately|urgent(?:ly)?|hurry|right away)\b|[!?]{2,}/gi],
    ['Command', /\byou (?:need to|must|have to)\b|(?:^|(?<=[.!?]\s))(?:send me|fix this|stop texting|give me|do it)\b/gi],
    ['Hesitation', /\b(?:sorry to bother you|maybe|perhaps|possibly|i guess|just wondering|not sure)\b/gi],
    ['Unclear timing', /\b(?:eod|cob|close of business|end of (?:the )?day)\b/gi]
  ]
  const hits = []
  if (cue) hits.push({ label: 'Possible sarcasm', start: cue.start, end: cue.end })
  for (const [label, pattern] of rules) {
    for (const match of text.matchAll(pattern)) {
      if (cue && match.index < cue.end && match.index + match[0].length > cue.start) continue
      hits.push({ label, start: match.index, end: match.index + match[0].length })
    }
  }
  return hits.sort((a, b) => a.start - b.start)
}

function analyze(text) {
  const message = text.trim()
  const normalize = value => value.toLowerCase().replaceAll('’', "'").replace(/\s+/g, ' ').replace(/[.!?]+$/, '')
  const key = normalize(message)
  const example = examples.find(item => normalize(item.text) === key)
  const cue = sarcasmCue(text)
  let [tone, tip] = toneOf(message)
  if (cue) {
    tone = 'Possible sarcasm'
    tip = '“' + text.slice(cue.start, cue.end).trim() + '” may sound sarcastic. ' + cue.tip
  } else if (example?.tone) {
    tone = example.tone
    tip = example.tip
  }
  const rewrites = {}
  for (const mode of ['Friendly', 'Professional', 'Direct']) {
    if (example) rewrites[mode] = example[mode]
    else if (cue) rewrites[mode] = rephraseSarcasm(message, mode)
    else rewrites[mode] = rewrite(message, mode)
  }
  return { tone, tip, rewrites, hits: scanPhrases(text, cue) }
}

if (typeof module !== 'undefined') module.exports = { analyze }
