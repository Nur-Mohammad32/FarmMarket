const toEnglishDigits = (value) => value.replace(/[০-৯]/g, (digit) => '০১২৩৪৫৬৭৮৯'.indexOf(digit));

export function detectVoiceIntent(question) {
  const text = toEnglishDigits(question.toLowerCase());
  if (/(তালিকা|তৈরি|যোগ করুন|ফসল.*তুলব|create|add.*list|listing|পাঁচশো)/.test(text)) return 'create-listing';
  if (/(কোন অফার|অফারে|বেশি টাকা|best offer|best buyer|offer.*best)/.test(text)) return 'best-offer';
  if (/(টাকা কবে|পেমেন্ট|পরিশোধ|বাকি|payment|paid|due)/.test(text)) return 'payment-status';
  if (/(বেচ|বিক্রি|অপেক্ষা|sell|wait)/.test(text)) return 'sell-or-wait';
  if (/(দাম|দর|price|market rate)/.test(text)) return 'today-price';
  return null;
}

export function parseListingDetails(question) {
  const text = toEnglishDigits(question.toLowerCase());
  const crop = [
    { pattern: /টমেটো|tomato/, value: 'Tomato' },
    { pattern: /আলু|potato/, value: 'Potato' },
    { pattern: /পেঁয়াজ|পেঁয়াজ|onion/, value: 'Onion' },
    { pattern: /ধান|rice/, value: 'Rice' }
  ].find((item) => item.pattern.test(text))?.value;
  const quantity = text.includes('পাঁচশো')
    ? 500
    : Number(text.match(/(\d{2,})\s*(?:কেজি|kg)/)?.[1]);
  const days = text.includes('দশ দিন')
    ? 10
    : Number(text.match(/(\d+)\s*(?:দিন|days?)/)?.[1]);

  if (!crop || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(days) || days < 0) return null;
  return { crop, quantityKg: quantity, daysUntil: days };
}

export function supportsSpeechRecognition(environment = globalThis) {
  return typeof (environment.SpeechRecognition || environment.webkitSpeechRecognition) === 'function';
}

export function createBanglaSpeechRecognition(environment = globalThis) {
  const Recognition = environment.SpeechRecognition || environment.webkitSpeechRecognition;
  if (typeof Recognition !== 'function') return null;
  const recognition = new Recognition();
  recognition.lang = 'bn-BD';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  return recognition;
}

export function collectSpeechTranscript(event, previousFinal = '') {
  let finalTranscript = previousFinal;
  let interimTranscript = '';
  for (let index = event.resultIndex; index < event.results.length; index += 1) {
    const result = event.results[index];
    if (result.isFinal) finalTranscript = [finalTranscript.trim(), result[0].transcript.trim()].filter(Boolean).join(' ');
    else interimTranscript += result[0].transcript;
  }
  finalTranscript = finalTranscript.trim();
  return {
    finalTranscript,
    transcript: `${finalTranscript} ${interimTranscript}`.trim()
  };
}

export function speechErrorMessage(error, language) {
  const messages = {
    'no-speech': ['No speech was detected. Try again or type your question.', 'কথা শোনা যায়নি। আবার বলুন অথবা প্রশ্ন লিখুন।'],
    'not-allowed': ['Microphone access was blocked. Allow microphone access in your browser settings.', 'মাইক্রোফোন ব্যবহারের অনুমতি নেই। ব্রাউজারের সেটিংসে অনুমতি দিন।'],
    'service-not-allowed': ['The browser speech service is unavailable. Try again or type your question.', 'ব্রাউজারের কথা শনাক্ত করার সেবা পাওয়া যাচ্ছে না। আবার চেষ্টা করুন অথবা প্রশ্ন লিখুন।'],
    'audio-capture': ['No microphone is available. Connect a microphone or type your question.', 'মাইক্রোফোন পাওয়া যায়নি। মাইক্রোফোন সংযোগ করুন অথবা প্রশ্ন লিখুন।'],
    network: ['The speech service could not connect. Try again or type your question.', 'কথা শনাক্ত করার সেবায় সংযোগ করা যায়নি। আবার চেষ্টা করুন অথবা প্রশ্ন লিখুন।'],
    'language-not-supported': ['Bangla speech recognition is not supported by this browser.', 'এই ব্রাউজারে বাংলা কথা শনাক্ত করা সমর্থিত নয়।'],
    default: ['Speech recognition failed. Try again or type your question.', 'কথা শনাক্ত করা যায়নি। আবার চেষ্টা করুন অথবা প্রশ্ন লিখুন।']
  };
  const message = messages[error] || messages.default;
  return message[language === 'bn' ? 1 : 0];
}
