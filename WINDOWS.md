# csTimer на Windows

Для статической версии нужны Node.js 24.2+ и браузер. Из корня репозитория в PowerShell выполните

```powershell
node scripts/build.mjs
node scripts/serve.mjs
```

Откройте http://localhost:8080/cstimer1/ и для остановки нажмите Ctrl+C в терминале.
После изменения исходников повторите сборку и обновите страницу. При обновлении service worker может понадобиться повторная загрузка.
В меню скрамблов выберите «Тренировка алгоритмов» → «Square-1 OBL». Кнопка с числом кейсов открывает фильтр. Нажмите «Решение», чтобы свериться с алгоритмом. Результат попадёт в текущую сессию.
Данные хранятся в браузере отдельно для каждого источника. Для переноса между localhost и Pages используйте экспорт и импорт файла csTimer. Перед импортом сохраните резервную копию.

Для проверки в отдельном профиле Edge выполните

```powershell
npm.cmd install --prefix "$env:TEMP\cscheck" --no-save --ignore-scripts playwright-core@1.66.1
$env:NODE_PATH = "$env:TEMP\cscheck\node_modules"
node scripts/check.mjs
node scripts/check.mjs https://cod-pri9mus.github.io/cstimer1/
```

## Сборка и архитектура

- GitHub Actions при push в master вызывает make local. Сборка читает списки timerSrc и timerExtSrc из Makefile и создаёт dist/local. В Actions перед публикацией запускается браузерный тест. Прежняя цель с PHP и Closure доступна через make local-php.
- Статический вариант использует локализации src/lang, относительные пути и тот же JS для страницы и Worker. PHP-службы хранения данных на Pages не запускаются.
- kernel.js управляет свойствами и сигналами. stats/stats.js хранит параметры сессии в sessionData и связывает время со скрамблом. lib/storage.js работает с IndexedDB и localStorage, export.js отвечает за перенос данных.

## Square-1 OBL

[Alg Trainer v2.0.0](https://github.com/cod-pri9mus/alg-trainer/tree/v2.0.0) содержит 185 записей в data/obl/algorithms.json. Поля base_setup и solution задают исходную последовательность и решение, orientation и obl_pattern помогают сверять позицию.
В obl.py функция colored_snapshot определяет цвет по принадлежности детали исходному слою. В static/js/visualization.js функция drawShape строит SVG по границам деталей на двух кольцах из 12 единиц.

Модуль src/js/scramble/obl.js использует sq1.SqCubie, штатный фильтр scrMgr и исходные данные из obl_cases.js. С выключенным AUF выдаётся base_setup. С включённым AUF добавляется один из 16 вариантов поворотов слоёв на 0, 3, 6 или −3 деления. Обратный поворот входит в первый ход решения. Настройка сохраняется под ключом oblAUF. Схема строится из выданного скрамбла. Проверка scripts/verify-obl.mjs воспроизводит все варианты независимо от SqCubie.
