import { writingBank } from './writing-bank.mjs'
import { task1 } from './task1.mjs'
import { reviewSpecial } from './writing-formats.mjs'

const originals = [
  {
    id: 'ielts-remote-work',
    exam: 'IELTS',
    title: 'Удалённая работа и города',
    prompt:
      'Some people believe that the growth of remote work will cause large cities to lose their importance, while others think cities will remain the main centres of economic life.\n\n' +
      'Discuss both views and give your own opinion.\n\n' +
      'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    checklist: [
      'Во вступлении перефразируйте тему и обозначьте свою позицию.',
      'Один абзац — первая точка зрения, второй — противоположная.',
      'В каждом основном абзаце: идея, объяснение, пример.',
      'Своё мнение ясно звучит и во вступлении, и в заключении.',
      'Не меньше 250 слов, 4–5 абзацев.',
    ],
  },
  {
    id: 'ielts-museum-fees',
    exam: 'IELTS',
    title: 'Платные музеи',
    prompt:
      'In some countries, museums and art galleries charge visitors an entrance fee, while in others they are free to enter.\n\n' +
      'Do the advantages of charging an entrance fee outweigh the disadvantages?\n\n' +
      'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    checklist: [
      'Прямо ответьте на вопрос «перевешивают ли плюсы минусы».',
      'Разберите и плюсы, и минусы — но с явным выводом.',
      'Приведите конкретный пример (страна, тип музея, ситуация).',
      'Используйте слова сравнения: outweigh, on balance, however.',
      'Не меньше 250 слов, заключение без новых идей.',
    ],
  },
  {
    id: 'ielts-teen-jobs',
    exam: 'IELTS',
    title: 'Подработка у подростков',
    prompt:
      'More and more teenagers have part-time jobs while they are still at school.\n\n' +
      'Why is this happening? Is this a positive or negative development?\n\n' +
      'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    checklist: [
      'Ответьте на оба вопроса: причины и оценка (плюс или минус).',
      'Отдельный абзац на причины, отдельный — на оценку.',
      'Оценка однозначная: positive, negative или чётко сбалансированная.',
      'Связывайте предложения: because, as a result, therefore.',
      'Не меньше 250 слов, 4–5 абзацев.',
    ],
  },
  {
    id: 'toefl-club-schedule',
    exam: 'TOEFL',
    title: 'Письмо о расписании клуба',
    prompt:
      'You are a member of a university photography club. The club has just moved its weekly meetings from Thursday evening to Saturday morning, and you cannot attend at the new time.\n\n' +
      'Write an email to Ms. Park, the club coordinator. In your email, do the following:\n' +
      '- Explain why the new meeting time is a problem for you.\n' +
      '- Describe what you will miss if you cannot attend.\n' +
      '- Suggest a solution that could work for other members too.\n\n' +
      'Write as much as you can and in complete sentences. You have 7 minutes.',
    checklist: [
      'Начните с обращения (Dear Ms. Park,) и цели письма в первой фразе.',
      'Закройте все три пункта задания — по 2–3 предложения на каждый.',
      'Вежливый, но не слишком официальный тон.',
      'Закончите благодарностью и подписью (Best regards, …).',
      'Ориентир — 100–150 слов.',
    ],
  },
  {
    id: 'toefl-library-laptop',
    exam: 'TOEFL',
    title: 'Письмо о сломанном ноутбуке',
    prompt:
      'Last week you borrowed a laptop from your university library. While you were using it, the screen stopped working, and you are not sure whether it was your fault.\n\n' +
      'Write an email to Mr. Alvarez, the library technology manager. In your email, do the following:\n' +
      '- Describe what happened to the laptop.\n' +
      '- Explain how this affects your coursework this week.\n' +
      '- Ask what you should do next.\n\n' +
      'Write as much as you can and in complete sentences. You have 7 minutes.',
    checklist: [
      'Обращение к адресату по имени (Dear Mr. Alvarez,).',
      'Опишите проблему конкретно: когда, что именно перестало работать.',
      'Объясните влияние на учёбу (дедлайн, задание).',
      'Задайте прямой вопрос о следующих шагах.',
      'Подпись в конце, 100–150 слов.',
    ],
  },
  {
    id: 'toefl-volunteer-event',
    exam: 'TOEFL',
    title: 'Письмо о волонтёрстве',
    prompt:
      'Your neighbourhood is organising a weekend clean-up event in a local park, and the organiser has asked residents for help. You would like to take part.\n\n' +
      'Write an email to Daniel, the event organiser. In your email, do the following:\n' +
      '- Say which tasks you would be happy to help with.\n' +
      '- Mention a relevant skill or experience you have.\n' +
      '- Ask a question about the event.\n\n' +
      'Write as much as you can and in complete sentences. You have 7 minutes.',
    checklist: [
      'Дружелюбное обращение (Hi Daniel, / Dear Daniel,).',
      'Назовите конкретные задачи, за которые готовы взяться.',
      'Расскажите о навыке или опыте с примером.',
      'Задайте один понятный вопрос (время, инвентарь, место сбора).',
      'Подпись в конце, 100–150 слов.',
    ],
  },
  {
    id: 'ielts-home-delivery',
    exam: 'IELTS',
    title: 'Доставка и местные магазины',
    prompt:
      'In many cities, people now order food, clothes and household goods online and have them delivered to their door instead of visiting local shops.\n\n' +
      'Some people believe that this trend is harming local communities. To what extent do you agree or disagree?\n\n' +
      'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    checklist: [
      'Сразу скажите, насколько вы согласны: полностью, частично или не согласны.',
      'Держите одну позицию от вступления до заключения, без резкой смены мнения.',
      'Покажите, что именно меняется в районе: магазины, рабочие места, общение соседей.',
      'Подкрепите каждый довод примером: закрывшийся магазин, новые рабочие места у курьеров.',
      'Не меньше 250 слов, 4–5 абзацев.',
    ],
  },
  {
    id: 'ielts-food-waste',
    exam: 'IELTS',
    title: 'Выброшенная еда',
    prompt:
      'In many countries, households, restaurants and supermarkets throw away large amounts of food that is still safe to eat.\n\n' +
      'What are the main causes of this problem? What can be done to reduce it?\n\n' +
      'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    checklist: [
      'Ответьте на оба вопроса: причины и решения, каждому свой абзац.',
      'К каждой причине подберите решение, которое действительно на неё влияет.',
      'Решения конкретные: кто действует (семьи, магазины, государство) и что именно делает.',
      'Во вступлении и заключении назовите решение, которое считаете главным.',
      'Не меньше 250 слов, 4–5 абзацев.',
    ],
  },
  {
    id: 'ielts-automated-hiring',
    exam: 'IELTS',
    title: 'Автоматический отбор кандидатов',
    prompt:
      'Many large companies now use computer programs to read job applications and decide which candidates should be invited to an interview.\n\n' +
      'Is this a positive or negative development?\n\n' +
      'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    checklist: [
      'Дайте однозначную оценку: positive, negative или «скорее положительно, но…».',
      'Рассмотрите обе стороны: компанию (скорость, затраты) и кандидатов (справедливость, ошибки программы).',
      'Объясните, почему одна сторона для вас весомее: это и есть ваша позиция.',
      'Пишите конкретно про резюме, собеседование и отбор, а не про «технологии вообще».',
      'Не меньше 250 слов, 4–5 абзацев.',
    ],
  },
  {
    id: 'toefl-full-course',
    exam: 'TOEFL',
    title: 'Письмо о записи на курс',
    prompt:
      'You need to take Introduction to Statistics this semester in order to graduate on time, but the online registration system shows that the class is already full.\n\n' +
      'Write an email to Professor Mensah, who teaches the course. In your email, do the following:\n' +
      '- Explain why you need to take the course this semester.\n' +
      '- Describe what you have already tried to do.\n' +
      '- Ask whether there is any way for you to join the class.\n\n' +
      'Write as much as you can and in complete sentences. You have 7 minutes.',
    checklist: [
      'Обращение с титулом (Dear Professor Mensah,) и в первой фразе: кто вы и о каком курсе пишете.',
      'Причина конкретная: выпуск в срок, обязательный предмет, расписание.',
      'Покажите, что уже пытались решить вопрос сами: лист ожидания, другая группа, деканат.',
      'Задайте вежливый прямой вопрос о возможности попасть на курс.',
      'Поблагодарите и подпишитесь; 100–150 слов.',
    ],
  },
  {
    id: 'toefl-dining-feedback',
    exam: 'TOEFL',
    title: 'Отзыв о студенческой столовой',
    prompt:
      'Your university dining hall has invited students to share their opinions about its food and service. You eat there most days and have some ideas about how it could be better.\n\n' +
      'Write an email to Mr. Novak, the dining services manager. In your email, do the following:\n' +
      '- Say what you like about the dining hall.\n' +
      '- Describe one problem you have noticed.\n' +
      '- Suggest a specific improvement.\n\n' +
      'Write as much as you can and in complete sentences. You have 7 minutes.',
    checklist: [
      'Обращение (Dear Mr. Novak,) и цель письма: вы откликаетесь на просьбу об отзыве.',
      'Начните с конкретного плюса: блюдо, персонал, часы работы.',
      'Проблему опишите спокойно и с деталями: когда и как часто она возникает.',
      'Предложение должно быть выполнимым и решать именно эту проблему.',
      'Поблагодарите и подпишитесь; 100–150 слов.',
    ],
  },
  {
    id: 'toefl-friend-visit',
    exam: 'TOEFL',
    title: 'Письмо другу о поездке',
    prompt:
      'A friend of yours, Leo, who lives in another country, is going to spend three days in your city next month. Leo has written to you for advice about the trip.\n\n' +
      'Write an email to Leo. In your email, do the following:\n' +
      '- Recommend two places for Leo to visit and say why.\n' +
      '- Explain the best way to get around the city.\n' +
      '- Suggest a time when the two of you could meet.\n\n' +
      'Write as much as you can and in complete sentences. You have 7 minutes.',
    checklist: [
      'Дружеское обращение (Hi Leo,) и тёплая первая фраза.',
      'Два места, и для каждого причина, почему там стоит побывать.',
      'Транспорт конкретно: метро, автобус или пешком, сколько ехать или сколько стоит.',
      'Предложите день, время и место встречи.',
      'Неформальный, но грамотный тон; подпись (Best wishes, + имя), 100–150 слов.',
    ],
  },
];

// Keep the original IDs and order for bookmarks, drafts and submitted versions.
const originalMeta = [
  ['B2','Discussion (both views + opinion)'],
  ['C1','Advantages outweigh disadvantages?'],
  ['B1','Hybrid question (causes + opinion)'],
  ['A2','Semi-formal email'],
  ['B1','Formal email'],
  ['A1','Semi-formal email'],
  ['A2','Opinion (agree or disagree)'],
  ['B1','Problems and solutions'],
  ['C2','Positive or negative development'],
  ['B2','Formal email'],
  ['C1','Semi-formal email'],
  ['A2','Informal email']
]
export const prompts = [
  ...originals.map((p,index)=>({
    ...p, kind:p.exam==='IELTS'?'essay':'email',
    level:originalMeta[index][0], format:originalMeta[index][1]
  })),
  ...task1,
  ...writingBank
]

// Ключевые слова по темам: помогают понять, не ушёл ли текст от задания.
const TOPIC_WORDS = {
  'ielts-remote-work': ['remote', 'home', 'city', 'cities', 'urban', 'office', 'work', 'economy', 'economic', 'commute'],
  'ielts-museum-fees': ['museum', 'museums', 'gallery', 'galleries', 'fee', 'fees', 'free', 'ticket', 'charge', 'visitors', 'art'],
  'ielts-teen-jobs': ['teenager', 'teenagers', 'job', 'jobs', 'part-time', 'school', 'work', 'money', 'students', 'young'],
  'toefl-club-schedule': ['meeting', 'meetings', 'saturday', 'thursday', 'club', 'time', 'photography', 'attend', 'schedule'],
  'toefl-library-laptop': ['laptop', 'screen', 'library', 'borrowed', 'coursework', 'assignment', 'broken', 'repair'],
  'toefl-volunteer-event': ['clean-up', 'park', 'help', 'volunteer', 'event', 'tasks', 'experience', 'weekend'],
  'ielts-home-delivery': ['delivery', 'deliveries', 'delivered', 'online', 'order', 'shop', 'shops', 'shopping', 'store', 'stores', 'local', 'community', 'communities', 'neighbourhood', 'neighborhood', 'goods', 'business', 'businesses', 'couriers'],
  'ielts-food-waste': ['food', 'waste', 'wasted', 'wasting', 'throw', 'thrown', 'supermarket', 'supermarkets', 'restaurant', 'restaurants', 'household', 'households', 'leftovers', 'expiry', 'consumers'],
  'ielts-automated-hiring': ['computer', 'computers', 'program', 'programs', 'programme', 'programmes', 'software', 'algorithm', 'algorithms', 'automated', 'automatic', 'automation', 'application', 'applications', 'applicant', 'applicants', 'candidate', 'candidates', 'interview', 'interviews', 'hiring', 'recruitment', 'employer', 'employers', 'cv', 'resume', 'resumes'],
  'toefl-full-course': ['course', 'class', 'statistics', 'semester', 'graduate', 'graduation', 'full', 'registration', 'register', 'registered', 'waitlist', 'waiting', 'enrol', 'enroll', 'seat', 'seats', 'required', 'requirement'],
  'toefl-dining-feedback': ['dining', 'hall', 'cafeteria', 'canteen', 'food', 'meal', 'meals', 'menu', 'breakfast', 'lunch', 'dinner', 'service', 'staff', 'queue', 'queues', 'dishes', 'vegetarian', 'portions', 'prices'],
  'toefl-friend-visit': ['visit', 'city', 'trip', 'places', 'museum', 'park', 'bus', 'buses', 'metro', 'subway', 'underground', 'train', 'tram', 'taxi', 'walk', 'walking', 'meet', 'travel', 'ticket', 'tickets'],
};

const LINKERS = [
  'however', 'moreover', 'furthermore', 'in addition', 'therefore', 'as a result', 'consequently',
  'for example', 'for instance', 'on the other hand', 'in contrast', 'although', 'whereas',
  'because', 'since', 'firstly', 'secondly', 'finally', 'in conclusion', 'to sum up', 'overall',
  'nevertheless', 'also', 'besides', 'such as', 'thus', 'meanwhile', 'otherwise', 'so that', 'so',
];

const OPINION_MARKERS = [
  'i believe', 'i think', 'in my opinion', 'in my view', 'i would argue', 'i agree', 'i disagree',
  'from my perspective', 'i am convinced', 'personally',
];

const GREETING_RE = /^\s*(dear|hi|hello|good (morning|afternoon|evening))\b/i;
const SIGNOFF_RE = /\b(best regards|kind regards|regards|sincerely|best wishes|thank you|thanks|many thanks|best),?\s*$/im;
const CONTRACTION_RE = /\b\w+(?:n['’]t|['’](?:re|ve|ll|d|m))\b/gi;
const WORD_RE = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;

export function countWords(text) {
  if (typeof text !== 'string') return 0;
  const words = text.match(WORD_RE);
  return words ? words.length : 0;
}

function paragraphs(text) {
  return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

function sentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => countWords(s) > 0);
}

function lowerWords(text) {
  return (text.toLowerCase().match(WORD_RE) || []);
}

function containsPhrase(lowerText, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])${escaped}($|[^\\p{L}])`, 'u').test(lowerText);
}

function item(title, message, ok) {
  return { title, message, status: ok ? 'ok' : 'tip' };
}

function checkLength(words, isIelts) {
  if (isIelts) {
    if (words >= 250 && words <= 380) {
      return item('Объём', `${words} слов — требование «не меньше 250» выполнено.`, true);
    }
    if (words > 380) {
      return item('Объём', `${words} слов — это больше, чем нужно. Длинный текст даёт больше шансов на ошибки и съедает время; 270–320 слов обычно достаточно.`, false);
    }
    return item('Объём', `${words} слов из 250 минимальных. Не хватает примерно ${250 - words} — добавьте пример или объяснение в основной абзац.`, false);
  }
  if (words >= 100 && words <= 200) {
    return item('Объём', `${words} слов — хороший объём для письма за 7 минут.`, true);
  }
  if (words > 200) {
    return item('Объём', `${words} слов. Для 7 минут это много — проверьте, что не повторяетесь, и оставьте время на перечитывание.`, false);
  }
  return item('Объём', `${words} слов. Ориентир — от 100: раскройте каждый пункт задания 2–3 предложениями.`, false);
}

function checkStructure(text, isIelts) {
  const paras = paragraphs(text);
  if (isIelts) {
    if (paras.length >= 4 && paras.length <= 6) {
      return item('Структура', `Абзацев в тексте — ${paras.length}. Проверьте, что каждый основной абзац раскрывает одну мысль.`, true);
    }
    if (paras.length < 4) {
      return item('Структура', `Абзацев: ${paras.length}. Для Task 2 нужна видимая структура: вступление, 2–3 основных абзаца, заключение. Разделяйте абзацы пустой строкой.`, false);
    }
    return item('Структура', `Абзацев: ${paras.length} — это много. Объедините близкие мысли, чтобы у каждого абзаца была одна главная идея.`, false);
  }
  const hasGreeting = GREETING_RE.test(text);
  const lastLines = text.trim().split('\n').slice(-3).join('\n');
  const hasSignoff = SIGNOFF_RE.test(lastLines);
  if (hasGreeting && hasSignoff) {
    return item('Формат письма', 'Есть обращение и завершающая фраза — письмо выглядит как настоящее письмо.', true);
  }
  const missing = [];
  if (!hasGreeting) missing.push('обращение в начале (Dear Ms. Park, / Hi Daniel,)');
  if (!hasSignoff) missing.push('завершение в конце (Best regards, / Thank you, + имя)');
  return item('Формат письма', `Не хватает: ${missing.join('; ')}.`, false);
}

function checkLinkers(lowerText, words, isIelts) {
  const found = LINKERS.filter((l) => containsPhrase(lowerText, l));
  const needed = isIelts ? 5 : 3;
  if (found.length >= needed) {
    return item('Связность', `Найдено связок: ${found.length} (${found.slice(0, 5).join(', ')}${found.length > 5 ? '…' : ''}). Следите, чтобы они стояли по смыслу, а не для галочки.`, true);
  }
  const pool = isIelts
    ? ['for example', 'however', 'as a result', 'on the other hand', 'moreover', 'therefore']
    : ['because', 'so that', 'also', 'for example', 'however', 'as a result'];
  const hint = pool.filter((l) => !found.includes(l)).slice(0, 4).join(', ');
  const listed = found.length ? ` (${found.join(', ')})` : '';
  return item('Связность', `Связок мало: ${found.length}${listed}. Попробуйте добавить ${hint} — так логика между предложениями станет видна читателю.`, false);
}

function checkTask(text, lowerText, promptObject, isIelts) {
  const topic = TOPIC_WORDS[promptObject && promptObject.id] || promptObject?.keywords || [];
  const wordSet = new Set(lowerWords(text));
  const hits = topic.filter((w) => wordSet.has(w) || containsPhrase(lowerText, w));

  if (isIelts) {
    const opinion = OPINION_MARKERS.find((m) => containsPhrase(lowerText, m));
    const paras = paragraphs(text);
    const conclusion = paras.length > 1 && /\b(in conclusion|to sum up|to conclude|overall|on balance)\b/i.test(paras[paras.length - 1]);
    if (topic.length && hits.length < 2) {
      return item('Соответствие заданию', 'В тексте почти нет слов из темы задания. Проверьте, что вы отвечаете именно на этот вопрос, а не на похожий.', false);
    }
    if (promptObject?.id === 'ielts-food-waste') {
      return item('Соответствие заданию', 'Попробуйте связать каждую причину с решением. Например, объясните, как изменение размера порций уменьшит количество остатков.', true);
    }
    if (/^(Problems|Causes|Two-part|Advantages and)/.test(promptObject?.format)) {
      return item('Соответствие заданию', 'Проверьте, что каждая часть вопроса получила отдельный ответ с пояснением и примером.', hits.length >= 2);
    }
    if (!opinion) {
      return item('Соответствие заданию', 'Не найдено привычное выражение позиции вроде «In my view». Если вы выразили мнение иначе, проверьте, понятно ли оно читателю.', false);
    }
    if (!conclusion) {
      return item('Соответствие заданию', `Есть выражение «${opinion}». В последнем абзаце нет привычного маркера вывода. Убедитесь, что итог понятен и без него.`, false);
    }
    return item('Соответствие заданию', `Нашлись слова из задания, выражение «${opinion}» и маркер вывода. Сверьте аргументы с каждым пунктом задания.`, true);
  }

  const goals = (promptObject && typeof promptObject.prompt === 'string'
    ? promptObject.prompt.split('\n').filter((l) => /^\s*-\s+/.test(l))
    : []).length;
  const paras = paragraphs(text).length;
  const questions = (text.match(/\?/g) || []).length;
  const asksQuestion = /\bask\b/i.test((promptObject && promptObject.prompt) || '');
  if (topic.length && hits.length < 2) {
    return item('Пункты задания', 'В письме мало слов из ситуации задания. Перечитайте три пункта и убедитесь, что каждый закрыт.', false);
  }
  if (asksQuestion && questions === 0) {
    return item('Пункты задания', 'Задание просит о чём-то спросить, а вопросительного знака в письме нет. Добавьте прямой вопрос.', false);
  }
  if (goals && paras < 2) {
    return item('Пункты задания', `В задании ${goals} пункта. Удобно отвести каждому пункту отдельный короткий абзац — так проверяющему легко их найти.`, false);
  }
  return item('Пункты задания', 'Слова из ситуации на месте. Ещё раз сверьтесь с пунктами задания: каждый должен быть раскрыт, а не просто упомянут.', true);
}

function checkStyle(text, isIelts, promptObject) {
  const contractions = text.match(CONTRACTION_RE) || [];
  if (isIelts && contractions.length > 0) {
    const sample = [...new Set(contractions.map((c) => c.toLowerCase()))].slice(0, 3).join(', ');
    return item('Стиль', `Сокращения (${sample}) звучат разговорно для академического эссе. Пишите полные формы: do not, it is, cannot.`, false);
  }

  const sents = sentences(text);
  const longOnes = sents.filter((s) => countWords(s) > 40);
  if (longOnes.length) {
    return item('Стиль', `Предложений длиннее 40 слов: ${longOnes.length}. Такие фразы трудно читать — разбейте их на два.`, false);
  }

  const counts = new Map();
  for (const w of lowerWords(text)) {
    if (w.length < 5) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  // Слова из самого задания повторяются естественно — для них порог выше.
  const promptWords = new Set(lowerWords((promptObject && promptObject.prompt) || ''));
  const threshold = Math.max(4, Math.ceil(countWords(text) / 50));
  const repeated = [...counts.entries()]
    .filter(([w, n]) => n >= (promptWords.has(w) ? threshold * 2 : threshold)).sort((a, b) => b[1] - a[1]);
  if (repeated.length) {
    const [word, n] = repeated[0];
    return item('Стиль', `Слово «${word}» встречается ${n} раз. Попробуйте заменить часть повторов синонимами или местоимениями.`, false);
  }

  if (sents.length >= 4) {
    const lengths = sents.map(countWords);
    const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    if (avg < 8) {
      return item('Стиль', 'Предложения в среднем очень короткие. Соедините часть из них через because, which, although — это покажет владение сложными конструкциями.', false);
    }
  }
  return item('Стиль', isIelts
    ? 'Без сокращений, без слишком длинных фраз и заметных повторов.'
    : 'Предложения нормальной длины, заметных повторов нет.', true);
}

export function review(text, promptObject) {
  const source = typeof text === 'string' ? text.replace(/\r\n?/g, '\n') : '';
  const isIelts = !promptObject || promptObject.exam !== 'TOEFL';
  const words = countWords(source);

  if (['report','discussion','sentence'].includes(promptObject?.kind)) {
    return reviewSpecial(source, promptObject, words);
  }

  if (words === 0) {
    return [
      item('Объём', isIelts ? 'Текста пока нет. Цель — не меньше 250 слов.' : 'Текста пока нет. Ориентир — от 100 слов.', false),
      item('План', isIelts
        ? 'Начните с плана: позиция, две главные идеи, по примеру на каждую.'
        : 'Начните с обращения и одной фразы о цели письма, затем пройдите по пунктам задания.', false),
      item('Время', isIelts
        ? 'На Task 2 обычно отводят около 40 минут: 5 на план, 30 на текст, 5 на проверку.'
        : 'На письмо 7 минут: минута на план, пять на текст, минута на проверку.', false),
    ];
  }

  const lowerText = source.toLowerCase();
  return [
    checkLength(words, isIelts),
    checkStructure(source, isIelts),
    checkTask(source, lowerText, promptObject, isIelts),
    checkLinkers(lowerText, words, isIelts),
    checkStyle(source, isIelts, promptObject),
  ];
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// `translate` turns saved Russian feedback into the interface language.
export function renderReview(items, translate = (text) => text) {
  if (!Array.isArray(items)) return '';
  return items
    .filter((it) => it && typeof it === 'object')
    .map((it) => {
      const status = it.status === 'ok' ? 'ok' : 'tip';
      return `<article class="note ${status}"><h3>${escapeHtml(translate(it.title))}</h3><p>${escapeHtml(translate(it.message))}</p></article>`;
    })
    .join('\n');
}
