# Luma

[English](#english) · [Русский](#russian)

<a id="english"></a>

**A Reading and Writing trainer for IELTS Academic and TOEFL iBT.** Tasks are in English, explanations follow the interface language. The app runs locally and keeps your study history on your computer.

The interface is available in Russian and English. Use the **EN / RU** button in the header to switch; your choice is saved in the browser. Answer explanations, Writing feedback, checklists and lessons are shown in the selected language, while the tasks themselves are always in English.

In Reading you can mark how confident you are in each answer. If you chose “Sure” and got it wrong, Luma shows that question at the top of the review. In Writing you can return to a draft, improve the text and compare two versions side by side.

## Quick start

You need **Node.js 24** with the built-in `node:sqlite` module. No npm packages have to be installed.

1. Open a terminal in the folder with `package.json` and run `node server.mjs`. On Windows you can simply run `Start-Luma.cmd`.
2. Open [http://127.0.0.1:4317/](http://127.0.0.1:4317/) in your browser. The first session is available without registration.
3. Keep the server window open while you study. Press `Ctrl+C` to stop it.

If the port is busy, start the server on another port. In PowerShell you can do it like this.

```powershell
$env:PORT = "4318"
node server.mjs
```

Then open [http://127.0.0.1:4318/](http://127.0.0.1:4318/).

## Tasks in version 0.2

| Exam | Reading | Writing |
| --- | --- | --- |
| IELTS Academic | 100 texts, 500 questions on facts, opinions, matching, completion and short answers | 50 Task 1 visual reports and 50 Task 2 essays |
| TOEFL iBT | 100 texts, 500 questions across Complete the Words, Read in Daily Life and Read an Academic Passage | 34 Build a Sentence, 33 Write an Email and 33 Write for an Academic Discussion tasks |

Each section covers A1–C2. These labels describe the practice material. Use the level and format filters to choose a skill. Task 1 covers pie, bar, line and mixed charts, tables, maps, plans, processes, natural cycles and devices. Task 2 includes opinion, discussion, comparison, problem–solution, cause–effect and multi-part essays.

### Practice scores

Reading keeps the number correct out of five. The combined estimate uses the most recent attempt on up to eight distinct texts at the same level. IELTS accuracy is scaled to 40 questions using approximate band thresholds. TOEFL accuracy is mapped linearly to 1–6 in half steps. Writing estimates use local feedback, length, vocabulary variety, sentence structure and the amount of original wording. Build a Sentence checks word order against the accepted solutions.

Treat these scores as training feedback. A short fixed set cannot reproduce adaptive TOEFL scoring or an examiner’s assessment of content. See the [IELTS scoring guide](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) and [ETS score scale](https://www.ets.org/toefl/institutions/ibt/score-scale-update.html).

### Reading

Choose a text in the “Practice” section. You can allow 10 minutes for five questions or turn the timer off before the test starts. After submitting, open the review and compare your answer with the explanation. For questions whose answer is supported by the text, you can view the highlighted passage.

Mistakes go into a review queue grouped by skill. For example, if you confused *False* and *Not Given*, Luma will suggest practising on another text a day later. After a successful review, the next one is scheduled three days later.

### Writing

Open a topic, read the task and write your answer. The editor saves your draft, counts words and lets you pause the timer. When time runs out, the text stays in the editor until you submit it.

Click **“Check”**, read the recommendations and choose **“Revise”**. After the next check you can compare the versions. Local rules catch individual repetitions and agreement errors, but they may miss a mistake or suggest an unnecessary edit. To check your arguments and how fully you answered the task, use the “How to check yourself” section.

### Progress and materials

- **Overview** shows how much of every CEFR level you have completed. Click a level to see its next tasks. IELTS and TOEFL have their own front pages with different layouts, accent colours and exam formats. The page also shows unfinished sessions, your day streak and your weekly goal. Click a date to see the results for that day.
- The sun or moon button in the header switches between the light and dark themes. Luma remembers the choice in this browser.
- **Practice** lets you search tasks by topic, filter them by status and save them to favourites.
- **Progress** keeps your attempt history and review queue. Every completed test and every new checked version of a text counts towards the weekly goal.
- **Materials** contains four short lessons with self-check questions.

## Data storage

On first launch the server creates the `data/luma.sqlite` database. It stores profiles, answers, drafts, text versions and favourites. The Writing timer state, completed lessons and the interface language are saved in the browser.

Guest access is tied to a cookie for 30 days. To keep your guest history, choose **“Sign in” → “Create profile”** in the same browser. When you sign in to an existing profile, guest results are not transferred.

To make a backup, stop the server and copy the whole `data/` folder. Keep it separate from the source code you publish. The current version is designed to run on a personal computer.

## Development

The client is written in JavaScript, HTML and CSS. The server uses built-in Node.js modules and SQLite. The client does not need a build step.

| File | Purpose |
| --- | --- |
| [server.mjs](server.mjs) | HTTP server, profiles, sessions and SQLite storage |
| [reading.mjs](reading.mjs) | Reading texts, questions, answer keys and explanations |
| [repeat.mjs](repeat.mjs) | Skill-based review schedule |
| [public/app.mjs](public/app.mjs) | Navigation, exercises, editor and study history |
| [public/writing.mjs](public/writing.mjs) | Writing topics, checklists and recommendations |
| [public/learn.mjs](public/learn.mjs) | Hints, search and progress calculation |
| [public/i18n.mjs](public/i18n.mjs) | Switching the interface between Russian and English |
| [public/styles.css](public/styles.css) and [public/theme.css](public/theme.css) | Responsive layout, styling and animations |
| [test/](test/) | Server and learning module tests |

Run the tests from the project root.

```sh
node --test
```

Server tests use a separate in-memory database. They do not change your study history.

---

<a id="russian"></a>

**Тренажёр Reading и Writing для IELTS Academic и TOEFL iBT.** Задания на английском, разборы на языке интерфейса: русском или английском. Приложение работает локально и сохраняет историю занятий на компьютере.

В Reading можно отметить, насколько вы уверены в ответе. Если вы выбрали «Уверен» и ошиблись, Luma покажет этот вопрос в начале разбора. В Writing можно вернуться к черновику, доработать текст и сравнить две версии рядом.

## Быстрый старт

Нужен **Node.js 24** со встроенным модулем `node:sqlite`. Устанавливать пакеты через npm не требуется.

1. Откройте терминал в папке с `package.json` и выполните `node server.mjs`. На Windows можно просто запустить `Start-Luma.cmd`.
2. Откройте [http://127.0.0.1:4317/](http://127.0.0.1:4317/) в браузере. Первое занятие доступно без регистрации.
3. Оставьте окно сервера открытым на время работы. Для остановки нажмите `Ctrl+C`.

Если порт занят, запустите сервер на другом порту. В PowerShell это можно сделать так.

```powershell
$env:PORT = "4318"
node server.mjs
```

В этом случае откройте [http://127.0.0.1:4318/](http://127.0.0.1:4318/).

## Задания в версии 0.2

| Экзамен | Reading | Writing |
| --- | --- | --- |
| IELTS Academic | 100 текстов, 500 вопросов на факты, мнения, сопоставление, заполнение пропусков и краткие ответы | 50 отчётов Task 1 и 50 эссе Task 2 |
| TOEFL iBT | 100 текстов, 500 вопросов в форматах Complete the Words, Read in Daily Life и Read an Academic Passage | 34 Build a Sentence, 33 Write an Email и 33 Write for an Academic Discussion |

В каждой секции есть задания A1–C2. Уровень обозначает сложность учебного материала. В «Практике» можно выбрать уровень и формат. В Task 1 представлены круговые, столбчатые, линейные и смешанные диаграммы, таблицы, карты, планы, процессы, природные циклы и устройства. В Task 2 есть эссе на выражение мнения, обсуждение точек зрения, сравнение, разбор проблем и решений, причин и следствий, вопросы из нескольких частей.

### Тренировочные баллы

В Reading сохраняется число верных ответов из пяти. В сводный результат входит последняя попытка по каждому из восьми последних разных текстов одного уровня. Для IELTS доля верных ответов пересчитывается на 40 вопросов с приблизительными порогами. Для TOEFL она линейно переводится на шкалу 1–6 с шагом 0,5. В Writing учитываются объём, разнообразие слов, структура предложений, доля собственной лексики и результаты локальных проверок. Для Build a Sentence проверяется совпадение с допустимым порядком слов.

Эти оценки показывают результаты тренировки. Короткие задания не воспроизводят адаптивную оценку TOEFL и экспертную проверку содержания текста. Официальные шкалы описаны на сайтах [IELTS](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) и [ETS](https://www.ets.org/toefl/institutions/ibt/score-scale-update.html).

### Reading

Выберите текст в разделе «Практика». На пять вопросов можно отвести 10 минут или отключить таймер до начала теста. После сдачи откройте разбор и сравните свой ответ с объяснением. Для вопросов, где ответ подтверждается текстом, можно посмотреть выделенный фрагмент.

Ошибки попадают в очередь повторений по навыкам. Например, если вы перепутали *False* и *Not Given*, Luma предложит через сутки потренироваться на другом тексте. После успешного повторения следующее назначается ещё через три дня.

### Writing

Откройте тему, изучите задание и напишите ответ. Редактор сохраняет черновик, считает слова и позволяет поставить таймер на паузу. Когда время истечёт, текст останется в редакторе до отправки.

Нажмите **«Проверить»**, изучите рекомендации и выберите **«Доработать»**. После следующей проверки можно сравнить версии. Локальные правила находят отдельные повторы и ошибки согласования, но могут пропустить ошибку или предложить лишнюю правку. Для проверки аргументов и полноты ответа используйте раздел «Как проверить себя».

### Прогресс и материалы

- **Обзор** показывает, сколько заданий пройдено на каждом уровне CEFR. Нажмите на уровень, чтобы увидеть его ближайшие задания. У IELTS и TOEFL свои главные страницы: разная раскладка, акцентный цвет и форматы экзамена. Здесь же видны незавершённые занятия, серия дней и цель на неделю. Нажмите на дату, чтобы увидеть результаты за день.
- Кнопка с солнцем или луной в шапке переключает светлую и тёмную тему. Luma запоминает выбор в этом браузере.
- **Практика** позволяет искать задания по теме, фильтровать их по статусу и сохранять в избранное.
- **Прогресс** хранит историю попыток и очередь повторений. В недельную цель засчитывается каждый завершённый тест и каждая новая проверенная версия текста.
- **Материалы** содержат четыре коротких урока с вопросами для самопроверки.

## Хранение данных

При первом запуске сервер создаёт базу `data/luma.sqlite`. В ней хранятся профили, ответы, черновики, версии работ и избранное. Состояние таймера Writing и отметки о прохождении уроков сохраняются в браузере.

Гостевой доступ привязан к файлу cookie на 30 дней. Чтобы сохранить гостевую историю, выберите **«Войти» → «Создать профиль»** в том же браузере. При входе в уже существующий профиль гостевые результаты не переносятся.

Для резервной копии остановите сервер и скопируйте папку `data/` целиком. Храните её отдельно от исходников, которые публикуете. Текущая версия рассчитана на запуск на личном компьютере.

## Разработка

Клиент написан на JavaScript, HTML и CSS. Сервер использует встроенные модули Node.js и SQLite. Сборка клиентской части не требуется.

| Файл | Назначение |
| --- | --- |
| [server.mjs](server.mjs) | HTTP-сервер, профили, сессии и работа с SQLite |
| [reading.mjs](reading.mjs) | Тексты, вопросы, ключи и объяснения Reading |
| [repeat.mjs](repeat.mjs) | Расписание повторений по навыкам |
| [public/app.mjs](public/app.mjs) | Навигация, упражнения, редактор и история занятий |
| [public/writing.mjs](public/writing.mjs) | Темы Writing, чек-листы и рекомендации |
| [public/learn.mjs](public/learn.mjs) | Подсказки, поиск и расчёт прогресса |
| [public/i18n.mjs](public/i18n.mjs) | Переключение интерфейса между русским и английским |
| [public/styles.css](public/styles.css) и [public/theme.css](public/theme.css) | Адаптивная вёрстка, оформление и анимации |
| [test/](test/) | Тесты сервера и учебных модулей |

Запустите тесты из корня проекта.

```sh
node --test
```

Серверные тесты используют отдельную базу в памяти. Они не меняют историю занятий.
