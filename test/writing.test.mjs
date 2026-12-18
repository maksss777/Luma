import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prompts, countWords, review, renderReview } from '../public/writing.mjs';

import {renderVisual, task1} from '../public/task1.mjs'
import {sentenceAnswer, correctOrder, placedChunks, assembleSentence} from '../public/writing-formats.mjs'

const ielts = prompts.find((p) => p.id === 'ielts-remote-work');
const toefl = prompts.find((p) => p.id === 'toefl-club-schedule');

const goodEssay = `Remote work has grown quickly, and some people argue that large cities will lose their importance. In my view, cities will change, but they will remain the main centres of economic life.

On the one hand, remote work allows people to live far from expensive urban areas. For example, many designers and programmers now work from small towns and save money on rent. Moreover, companies can reduce the cost of renting large offices. As a result, some city centres have become quieter than before.

On the other hand, cities offer things that a home office cannot provide. Firstly, face-to-face meetings help people build trust and share ideas faster. Secondly, universities, hospitals and cultural venues are concentrated in cities, so talented workers still want to live near them. Young professionals in particular move to big cities to meet employers, find mentors and build the networks that later shape their careers, and this process is very difficult to recreate through video calls alone. Furthermore, many jobs, such as nursing or construction, cannot be done remotely at all.

In addition, history shows that new technology rarely destroys cities. The telephone and the internet were expected to empty city centres, however the opposite happened, because people used these tools to connect even more. Therefore, I expect cities to adapt by turning some offices into housing and public spaces.

In conclusion, although remote work will reduce the number of daily commuters, I believe that cities will keep their economic role because they bring people, services and opportunities together in one place.`;

const goodEmail = `Dear Ms. Park,

I am writing about the new meeting time for the photography club. Unfortunately, I work at the campus bookstore every Saturday morning, so I cannot attend the meetings anymore.

I will really miss the photo reviews, because the feedback from other members has helped me improve a lot this semester. I also do not want to miss the planning for the spring exhibition.

Could we perhaps record the Saturday meetings or hold a short online session on Thursday evening for members who cannot come? I think several other students would also find this helpful.

Thank you for considering my suggestion.

Best regards,
Anna`;

test('prompts: 200 заданий, по 100 на экзамен, корректная форма', () => {
  assert.equal(prompts.length, 200);
  assert.equal(prompts.filter((p) => p.exam === 'IELTS').length, 100);
  assert.equal(prompts.filter((p) => p.exam === 'TOEFL').length, 100);
  const original = [
    'ielts-remote-work', 'ielts-museum-fees', 'ielts-teen-jobs',
    'toefl-club-schedule', 'toefl-library-laptop', 'toefl-volunteer-event',
  ];
  assert.deepEqual(prompts.slice(0, 6).map((p) => p.id), original, 'старые темы на прежних местах');
  const ids = new Set();
  for (const p of prompts) {
    assert.equal(typeof p.id, 'string');
    assert.ok(p.id.length > 0);
    assert.ok(!ids.has(p.id), `дубликат id ${p.id}`);
    ids.add(p.id);
    assert.ok(['IELTS', 'TOEFL'].includes(p.exam));
    assert.match(p.title, /[а-яё]/i, 'title на русском');
    assert.equal(typeof p.prompt, 'string');
    assert.ok(p.prompt.length > 100);
    assert.ok(Array.isArray(p.checklist) && p.checklist.length >= 3);
    for (const c of p.checklist) assert.match(c, /[а-яё]/i);
  }
});

test('prompts: TOEFL — письмо с тремя целями, IELTS — 250 слов', () => {
  for (const p of prompts.filter((x) => x.kind === 'email')) {
    assert.match(p.prompt, /Write an email/);
    assert.equal(p.prompt.split('\n').filter((l) => /^\s*-\s+/.test(l)).length, 3);
  }
  for (const p of prompts.filter((x) => x.kind === 'essay')) {
    assert.match(p.prompt, /at least 250 words/);
  }
});

test('prompts: у каждой темы есть ключевые слова, и они совпадают с текстом задания', () => {
  const offTopic = 'My cat sleeps on the sofa all afternoon, and my grandmother knits warm socks in winter.';
  const taskItem = (items) => items.find((i) => /Соответствие заданию|Пункты задания/.test(i.title));
  const offTopicRe = /почти нет слов из темы|мало слов из ситуации/;
  for (const p of prompts.filter(p=>['essay','email'].includes(p.kind))) {
    assert.match(taskItem(review(offTopic, p)).message, offTopicRe, `нет ключевых слов для ${p.id}`);
    assert.doesNotMatch(taskItem(review(p.prompt, p)).message, offTopicRe, `ключевые слова не подходят к ${p.id}`);
  }
});

test('50 reports with visuals, 50 essays and all three TOEFL formats across six levels',()=>{
  for(const [kind,size] of Object.entries({report:50,essay:50,sentence:34,email:33,discussion:33})){
    const group=prompts.filter(p=>p.kind===kind)
    assert.equal(group.length,size,kind)
    assert.equal(new Set(group.map(p=>p.prompt)).size,size,kind)
    assert.deepEqual([...new Set(group.map(p=>p.level))].sort(),['A1','A2','B1','B2','C1','C2'])
  }
  for(const p of task1){
    assert.match(p.prompt,/150 words/i)
    assert.ok(renderVisual(p).length>100,p.id)
    assert.doesNotMatch(renderVisual(p),/undefined|NaN|Infinity/,p.id)
    assert.equal(review('Overall, figures increased by 25%.',p)[0].status,'tip')
  }
  for(const p of prompts.filter(x=>x.kind==='sentence')){
    const answer=sentenceAnswer(p)
    assert.equal(correctOrder(p,answer),true)
    assert.equal(review(answer,p)[0].status,'ok')
    assert.equal(correctOrder(p,[...p.chunks].reverse().join(' ')),false)
    assert.equal(placedChunks(p,answer).length,p.chunks.length)
    for(const text of [answer,...(p.alternatives||[])]){
      assert.equal(correctOrder(p,text),true)
      const order=placedChunks(p,text)
      assert.equal(new Set(order).size,p.chunks.length,p.id)
      assert.equal(assembleSentence(p,order),text,p.id)
      assert.deepEqual(placedChunks(p,text+' extra'),[])
    }
  }
})

test('countWords', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t '), 0);
  assert.equal(countWords(undefined), 0);
  assert.equal(countWords(42), 0);
  assert.equal(countWords('Hello world'), 2);
  assert.equal(countWords("I don't think it's a well-known fact."), 7);
  assert.equal(countWords('One, two;  three...\nfour — five'), 5);
  assert.equal(countWords('Привет, мир'), 2);
  assert.equal(countWords('In 2024 there were 3 options'), 6);
});

function assertShape(items) {
  assert.ok(Array.isArray(items));
  assert.ok(items.length >= 3 && items.length <= 5, `длина ${items.length}`);
  for (const it of items) {
    assert.equal(typeof it.title, 'string');
    assert.equal(typeof it.message, 'string');
    assert.ok(['ok', 'tip'].includes(it.status));
    assert.match(it.title + it.message, /[а-яё]/i);
    assert.doesNotMatch(it.message, /\bband\b|\d+(\.\d)?\s*\/\s*(9|30)\b/i, 'без баллов');
  }
}

test('review: пустой текст даёт подсказки для старта', () => {
  for (const p of prompts) {
    const items = review('', p);
    if(p.kind==='sentence')assert.equal(items.length,1)
    else assertShape(items);
    assert.ok(items.every((i) => i.status === 'tip'));
  }
  assertShape(review(null, ielts));
});

test('review: хорошее эссе IELTS проходит основные проверки', () => {
  const items = review(goodEssay, ielts);
  assertShape(items);
  assert.equal(items.length, 5);
  const byTitle = Object.fromEntries(items.map((i) => [i.title, i]));
  assert.ok(countWords(goodEssay) >= 250);
  assert.equal(byTitle['Объём'].status, 'ok');
  assert.equal(byTitle['Структура'].status, 'ok');
  assert.equal(byTitle['Соответствие заданию'].status, 'ok');
  assert.equal(byTitle['Связность'].status, 'ok');
  assert.equal(byTitle['Стиль'].status, 'ok');
});

test('review: короткое эссе IELTS без структуры и с сокращениями', () => {
  const text = "Cities are important. I don't think remote work will change it. People can't live without cities.";
  const items = review(text, ielts);
  assertShape(items);
  const byTitle = Object.fromEntries(items.map((i) => [i.title, i]));
  assert.equal(byTitle['Объём'].status, 'tip');
  assert.match(byTitle['Объём'].message, /250/);
  assert.equal(byTitle['Структура'].status, 'tip');
  assert.equal(byTitle['Стиль'].status, 'tip');
  assert.match(byTitle['Стиль'].message, /don't|can't/);
});

test('review: IELTS без позиции получает подсказку', () => {
  const text = goodEssay.replace(/In my view, /, '').replace(/I believe that /, '').replace(/I expect/, 'we may see');
  const item = review(text, ielts).find((i) => i.title === 'Соответствие заданию');
  assert.equal(item.status, 'tip');
  assert.match(item.message, /позици/);
});

test('review: хорошее письмо TOEFL', () => {
  const items = review(goodEmail, toefl);
  assertShape(items);
  const byTitle = Object.fromEntries(items.map((i) => [i.title, i]));
  assert.equal(byTitle['Объём'].status, 'ok');
  assert.equal(byTitle['Формат письма'].status, 'ok');
  assert.equal(byTitle['Пункты задания'].status, 'ok');
  assert.equal(byTitle['Связность'].status, 'ok');
});

test('review: письмо TOEFL без обращения и подписи', () => {
  const text = 'The new meeting time on Saturday is bad for me because I work. I will miss the club photo reviews. Maybe we can meet on Thursday again.';
  const byTitle = Object.fromEntries(review(text, toefl).map((i) => [i.title, i]));
  assert.equal(byTitle['Формат письма'].status, 'tip');
  assert.match(byTitle['Формат письма'].message, /обращение/);
  assert.match(byTitle['Формат письма'].message, /завершение/);
  assert.equal(byTitle['Объём'].status, 'tip');
});

test('review: письмо не по теме', () => {
  const text = 'Dear Ms. Park,\n\nI really like pizza and football. My favourite colour is blue and I enjoy summer holidays by the sea.\n\nBest regards,\nAnna';
  const item = review(text, toefl).find((i) => i.title === 'Пункты задания');
  assert.equal(item.status, 'tip');
});

test('review: длинное предложение и повторы', () => {
  const long = Array.from({ length: 45 }, () => 'word').join(' ') + '.';
  const item = review(`Dear Ms. Park,\n\n${long}\n\nBest regards,\nAnna`, toefl).find((i) => i.title === 'Стиль');
  assert.equal(item.status, 'tip');
  assert.match(item.message, /40/);
});

test('review: навязчивый повтор слова не из задания', () => {
  const text = 'Dear Ms. Park,\n\n' +
    'The weather is lovely today. The weather makes me happy. I like weather walks. ' +
    'Good weather helps me focus on the club. Bad weather is sad, so the meeting time matters.\n\nBest regards,\nAnna';
  const item = review(text, toefl).find((i) => i.title === 'Стиль');
  assert.equal(item.status, 'tip');
  assert.match(item.message, /weather/);
});

test('review: работает без promptObject и с неизвестным id', () => {
  assertShape(review(goodEssay));
  assertShape(review(goodEmail, { id: 'x', exam: 'TOEFL', prompt: '' }));
});

test('renderReview: разметка и экранирование', () => {
  const html = renderReview([
    { title: 'A <b>&', message: '"x" \'y\' <script>alert(1)</script>', status: 'ok' },
    { title: 'B', message: 'm', status: 'tip' },
    { title: 'C', message: 'n', status: 'evil" onclick="x' },
  ]);
  assert.equal((html.match(/<article class="note ok">/g) || []).length, 1);
  assert.equal((html.match(/<article class="note tip">/g) || []).length, 2);
  assert.ok(html.includes('<h3>A &lt;b&gt;&amp;</h3>'));
  assert.ok(html.includes('<p>&quot;x&quot; &#39;y&#39; &lt;script&gt;alert(1)&lt;/script&gt;</p>'));
  assert.doesNotMatch(html, /<script|onclick="/);
});

test('renderReview: граничные случаи', () => {
  assert.equal(renderReview([]), '');
  assert.equal(renderReview(null), '');
  assert.equal(renderReview([null, 5]), '');
  const html = renderReview(review(goodEssay, ielts));
  assert.equal((html.match(/<article class="note (ok|tip)"><h3>[^<]+<\/h3><p>[^<]+<\/p><\/article>/g) || []).length, 5);
});
