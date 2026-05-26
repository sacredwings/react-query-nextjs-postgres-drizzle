Архитектура базы данных solve.voenset.ru
Легенда (как читать схему)
PK — первичный ключ

FK — внешний ключ (ссылка на другую таблицу)

→ — направление связи (один ко многим)

[индекс] — поле, которое нужно индексировать для скорости

{json} — JSONB поле (гибкая структура)

Таблица 1: users
Назначение: пользователи платформы (анонимные или идентифицированные)

Поле	Тип	Описание
id	UUID PK	внутренний идентификатор
nickname	TEXT	публичный псевдоним (уникальный)
email	TEXT	опционально, для восстановления/оплат
subscription_status	ENUM	active, expired, none
subscription_until	TIMESTAMP	дата окончания подписки
created_at	TIMESTAMP	дата регистрации
Индексы: nickname, email

Комментарии:

email не обязателен — тотальная анонимность возможна

подписка привязана к псевдониму, не к ФИО

при смене псевдонима история кейсов не теряется

Таблица 2: cases
Назначение: юридические кейсы (главная сущность)

Поле	Тип	Описание
id	UUID PK
owner_id	UUID FK → users.id	владелец кейса
title	TEXT	краткое название (например, "Рапорт о выплатах")
description	TEXT	описание проблемы
status	ENUM	draft, active, won, lost, archived
forked_from	UUID FK → cases.id	из какого кейса сделан форк (NULL если оригинал)
root_case_id	UUID FK → cases.id	корневой оригинал (для форков)
depth	INT	глубина форка (0 для оригинала, 1,2,3...)
is_public	BOOLEAN	можно ли публично читать кейс
created_at	TIMESTAMP
updated_at	TIMESTAMP
Индексы: owner_id, status, forked_from, root_case_id, depth

Комментарии:

root_case_id нужен для быстрого поиска всех форков без рекурсии

depth ограничим на уровне приложения (например, максимум 10)

при удалении кейса — каскадно удаляются все ветки, шаги, прогресс

Таблица 3: branch_types (справочник)
Назначение: возможные типы веток (этапов дела)

Поле	Тип	Описание
id	SERIAL PK
code	TEXT	уникальный код (pre_trial, first_instance, appeal, cassation, execution, prosecution)
name	TEXT	человеческое название ("Досудебное урегулирование")
description	TEXT	когда применяется
default_order	INT	порядок по умолчанию
skippable	BOOLEAN	можно ли пропустить эту ветку
can_repeat	BOOLEAN	может ли быть несколько веток этого типа (например, два суда)
Данные предзаполняются: 6–8 типов, не редактируется пользователями

Таблица 4: branches
Назначение: ветки внутри кейса (этапы дела)

Поле	Тип	Описание
id	UUID PK
case_id	UUID FK → cases.id	родительский кейс
branch_type_id	INT FK → branch_types.id	тип ветки (из справочника)
parent_branch_id	UUID FK → branches.id	из какой ветки вышли (например, апелляция ← гарнизонный суд)
status	ENUM	not_started, in_progress, won, lost, skipped
skipped_reason	TEXT	причина пропуска (если status = skipped)
custom_name	TEXT	опционально, если пользователь переименовал
order	INT	порядок в кейсе
created_at	TIMESTAMP
completed_at	TIMESTAMP	когда завершена (won/lost/skipped)
Индексы: case_id, branch_type_id, status, parent_branch_id

Комментарии:

одна ветка = один этап (досудебка, суд, апелляция...)

несколько веток одного типа возможно (can_repeat = true)

при форке: копируются ветки, статус сбрасывается на not_started

при удалении ветки — каскадно удаляются шаги и прогресс

Таблица 5: steps
Назначение: шаги внутри ветки (конкретные действия)

Поле	Тип	Описание
id	UUID PK
branch_id	UUID FK → branches.id	родительская ветка
order	INT	номер шага в ветке (1,2,3...)
title	TEXT	заголовок ("Подать рапорт командиру")
instruction	TEXT	подробная инструкция
deadline_days	INT	опционально, через сколько дней выполнить
depends_on_step_id	UUID FK → steps.id	выполнить только после этого шага (NULL если независим)
created_at	TIMESTAMP
Индексы: branch_id, order, depends_on_step_id

Комментарии:

шаги строго последовательны в рамках ветки

depends_on_step_id позволяет делать нелинейные зависимости (редко, но бывает)

при удалении шага — каскадно удаляются чек-листы и прогресс

Таблица 6: checklist_items
Назначение: пункты чек-листа внутри шага

Поле	Тип	Описание
id	UUID PK
step_id	UUID FK → steps.id	родительский шаг
text	TEXT	текст пункта ("Рапорт подписан")
order	INT	порядок
is_mandatory	BOOLEAN	обязательный пункт (по умолчанию TRUE)
Индексы: step_id, order

Комментарии:

чек-лист НЕ модуль, а свойство шага

один шаг → много пунктов чек-листа

при удалении шага — каскадно удаляются пункты

Таблица 7: module_types (справочник)
Назначение: типы модулей (кирпичиков контента)

Поле	Тип	Описание
id	SERIAL PK
code	TEXT	article, video, blank
name	TEXT	"Статья", "Видео", "Бланк"
Данные предзаполняются: 3 типа, не редактируются

Таблица 8: modules
Назначение: глобальная библиотека контента (версии живут отдельно)

Поле	Тип	Описание
id	UUID PK
module_type_id	INT FK → module_types.id	тип
title	TEXT	название
current_version_id	UUID FK → module_versions.id	актуальная версия
created_by	UUID FK → users.id	автор модуля
created_at	TIMESTAMP
Индексы: module_type_id, created_by

Комментарии:

модуль — это "концепция" (например, "Бланк рапорта командиру")

конкретное содержание — в версиях

Таблица 9: module_versions
Назначение: версии модулей (содержание)

Поле	Тип	Описание
id	UUID PK
module_id	UUID FK → modules.id	родительский модуль
version	INT	номер версии (1,2,3...)
content	JSONB	содержание в зависимости от типа
verified	BOOLEAN	подтверждено победой в суде
verified_from_case_id	UUID FK → cases.id	на основании какого кейса подтверждено
created_at	TIMESTAMP
created_by	UUID FK → users.id	кто создал версию
Индексы: module_id, version, verified

Комментарии:

content хранит:

для article: { text: "...", external_links: [] }

для video: { internal_url: "...", mirror_urls: [] }

для blank: { schema: {...}, tiptap_content: "..." }

старые кейсы ссылаются на конкретную версию модуля

новая версия не ломает старые кейсы

Таблица 10: step_modules
Назначение: привязка модулей к шагам (сохраняет версию модуля)

Поле	Тип	Описание
id	UUID PK
step_id	UUID FK → steps.id	шаг
module_version_id	UUID FK → module_versions.id	какая версия модуля используется
order	INT	порядок (если несколько модулей на шаг)
Индексы: step_id, module_version_id

Комментарии:

шаг может содержать 0, 1 или несколько модулей

фиксируется конкретная версия модуля

при обновлении модуля — шаг не меняется (сохраняет старую версию)

Таблица 11: user_step_progress
Назначение: прогресс пользователя по шагам (с учётом чек-листов)

Поле	Тип	Описание
id	UUID PK
user_id	UUID FK → users.id
step_id	UUID FK → steps.id
status	ENUM	pending, in_progress, completed, skipped
started_at	TIMESTAMP
completed_at	TIMESTAMP
Индексы: (user_id, step_id) — уникальная пара, status

Комментарии:

один пользователь — один прогресс по шагу

при форке кейса — прогресс НЕ копируется (сбрасывается)

Таблица 12: user_checklist_progress
Назначение: прогресс по каждому пункту чек-листа

Поле	Тип	Описание
id	UUID PK
user_id	UUID FK → users.id
checklist_item_id	UUID FK → checklist_items.id
status	ENUM	pending, done
completed_at	TIMESTAMP
comment	TEXT	опционально, примечание
Индексы: (user_id, checklist_item_id) — уникальная пара, status

Комментарии:

шаг считается completed, когда все mandatory пункты чек-листа — done

это позволяет отслеживать "залипание" на конкретном пункте

Таблица 13: case_fork_history
Назначение: аудит форков (кто, когда, из какого кейса)

Поле	Тип	Описание
id	UUID PK
from_case_id	UUID FK → cases.id	исходный кейс
to_case_id	UUID FK → cases.id	новый кейс (форк)
user_id	UUID FK → users.id	кто сделал форк
created_at	TIMESTAMP
Индексы: from_case_id, to_case_id, user_id

Комментарии:

чисто для аналитики и отладки

позволяет ответить: "какие кейсы чаще всего форкают"

Схема связей (текстовое представление)
text
users
├── cases (owner_id)
├── modules (created_by)
├── module_versions (created_by)
├── user_step_progress (user_id)
└── user_checklist_progress (user_id)

cases
├── branches (case_id)
├── cases (forked_from → cases.id)
└── case_fork_history (from_case_id, to_case_id)

branch_types
└── branches (branch_type_id)

branches
├── cases (case_id)
├── branch_types (branch_type_id)
├── branches (parent_branch_id → branches.id)
└── steps (branch_id)

steps
├── branches (branch_id)
├── steps (depends_on_step_id → steps.id)
├── checklist_items (step_id)
├── step_modules (step_id)
└── user_step_progress (step_id)

checklist_items
├── steps (step_id)
└── user_checklist_progress (checklist_item_id)

module_types
└── modules (module_type_id)

modules
├── module_types (module_type_id)
├── module_versions (module_id)
└── modules (current_version_id → module_versions.id)

module_versions
├── modules (module_id)
├── cases (verified_from_case_id → cases.id)
├── users (created_by)
└── step_modules (module_version_id)

step_modules
├── steps (step_id)
└── module_versions (module_version_id)
Расшифровка ключевых связей (простыми словами)
Пользователь → Кейсы
Один пользователь может иметь много кейсов.

Кейс → Ветки
Один кейс может иметь много веток (этапов).

Ветка → Ветка (parent_branch_id)
Ветка может ссылаться на другую ветку (например, апелляция ссылается на решение гарнизонного суда).

Ветка → Шаги
Одна ветка может иметь много шагов.

Шаг → Чек-листы
Один шаг может иметь много пунктов чек-листа.

Шаг → Модули (через step_modules)
Один шаг может иметь много модулей (статья, видео, бланк).
Один модуль может использоваться во многих шагах.

Модуль → Версии
Один модуль может иметь много версий.

Шаг фиксирует конкретную версию модуля
(через module_version_id в step_modules)

Прогресс пользователя

по шагу: user_step_progress

по чек-листу: user_checklist_progress

Форк кейса

forked_from — прямой родитель

root_case_id — корневой оригинал

depth — глубина

прогресс НЕ копируется, ветки и шаги — копируются (статусы сбрасываются)

Что можно дорабатывать (ваши будущие вопросы)
Вы можете спрашивать меня про:

✅ добавление новых полей в любую таблицу

✅ изменение типа связи (например, с одного-ко-многим на многие-ко-многим)

✅ добавление новых таблиц (например, теги, категории, комментарии к шагам)

✅ индексацию для ускорения запросов

✅ денормализацию (если будет тормозить)

✅ миграции (как менять схему без потери данных)

✅ ограничения (constraints) для защиты от дурака