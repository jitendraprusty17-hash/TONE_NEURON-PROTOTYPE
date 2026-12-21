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
  }
]

function toneOf(text) {
  const signals = [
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
    .replace(/^(?:sorry to bother you[,.]? (?:but )?|i (?:was )?just (?:wanted to ask if |wondering if )|maybe |perhaps )/i, '')
    .replace(/\b(?:asap|immediately|right now)\b/gi, friendly ? 'as soon as you can' : 'as soon as possible')
    .replace(/\bnow(?=[!?.]*$)/i, friendly ? 'as soon as you can' : 'now')
    .replace(/^i (?:really )?hate\b/i, friendly ? 'I’m having a hard time with' : 'I strongly dislike')
    .replace(/^you never (.+?)[.!]*$/i, 'I’ve noticed a recurring issue. Could you $1?')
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

function coach(text, mode) {
  const message = text.trim()
  if (!message) return ['Ready when you are', 'Start typing to see how your message might sound.', 'Your rewrite will appear here.']
  const example = examples.find(item => item.text === message)
  if (example) return [example.tone, example.tip, example[mode]]
  return [...toneOf(message), rewrite(message, mode)]
}
