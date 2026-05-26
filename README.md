src/
├── app/                        # Слой инициализации (App)
│   ├── layout.tsx              # Корневой layout (здесь оборачиваем в ReduxProvider)
│   └── (routes)/...            # Остальные страницы и папки вашего роутинга
│
├── redux/                      # Вся инфраструктура Redux
│   ├── store.ts                # configureStore
│   ├── hooks.ts                # useAppDispatch, useAppSelector
│   ├── rootReducer.ts          # combineReducers (импортирует слайсы из entities/features)
│   └── StoreProvider.tsx       # Клиентский компонент-провайдер для Redux
│
├── shared/                     # 🧱 Переиспользуемый код
│   ├── api/                    # Базовый клиент API (создание api-инстанса) # Базовая настройка RTK Query (createApi, baseUrl)
│   │   └── base.api.ts
│   │
│   ├── lib/                  # Утилиты, хелперы (formatDate, и т.д.)
│   │   ├── cookies.ts
│   │   ├── session.ts
│   │   └── storage.ts        # Утилиты для работы с хранилищем
│   │
│   ├── ui/                   # Атомарные UI-компоненты (Button, Input)
│   ├── config/               # Конфигурация приложения (константы)
│   └── types/                # Общие TypeScript типы
│
├── entities/                 # 🧩 Бизнес-сущности
│   └── user/                 # (Пример сущности "Пользователь")
│       ├── api/              # RTK Query endpoints для user
│       ├── model/            # user.slice.ts, Типы, схема, селекторы
│       ├── ui/               # Компоненты сущности (UserCard, UserAvatar)
│       └── lib/              # Утилиты для user
│
├── features/                 # ⚡️ Сценарии и фичи
│   └── auth/                 # (Пример фичи "Авторизация")
│       ├── api/              # RTK Query endpoints для auth
│       ├── model/            # auth.slice.ts # Логика (вызов RTK Query мутации)
│       ├── ui/               # LoginForm, RegisterForm
│       └── lib/              # utils для auth (валидация)
│
└── widgets/                  # 🧬 Композитные блоки интерфейса (опционально)
└── header/               # (Пример виджета "Шапка")
├── ui/               # Header.tsx, Header.module.css
└── model/            # header.slice.ts (если нужен свой UI стор)

Импорты идут только сверху вниз: app → pages → widgets → features → entities → shared.

📝 Роли слоёв (сверху вниз)
Это фундаментальное правило FSD, которое обеспечивает масштабируемость: модули нижних слоев не знают о существовании модулей верхних.

shared/ (фундамент): Здесь лежит всё, что никак не связано с бизнес-логикой вашего приложения (кнопки, иконки, хелперы). Это ваш личный "npm", который можно переиспользовать где угодно.
entities/ (сущности): Бизнес-модели (например, user, product, order). Только то, что описывает предметную область.
features/ (фичи): То, что приносит пользу пользователю (сценарии: auth, addToCart, search). Сценарии используют сущности для достижения цели.
widgets/ (виджеты): Крупные самодостаточные блоки интерфейса (шапка, футер, сайдбар), которые собирают в себе фичи и сущности.
app/ (инициализация): Настройка роутера, глобальных провайдеров (Redux), стилей.

🚀 Минимальная модель с RTK Query (для MVP)

src/
├── app/                     # Next.js App Router
│   ├── layout.tsx           # Корневой layout (оборачивает в ReduxProvider)
│   └── (routes)/            # Страницы (page.tsx)
│       ├── products/
│       └── cart/
│
├── redux/                   # Всё, что связано с Redux
│   ├── store.ts             # configureStore + middleware (RTK Query)
│   ├── StoreProvider.tsx    # Клиентский провайдер Redux
│   └── hooks.ts             # useAppDispatch, useAppSelector
│
├── services/                     # RTK Query эндпоинты (разбито по сущностям)
│   ├── baseApi.ts           # createApi с baseUrl, настройками
│   ├── productsApi.ts       # эндпоинты для товаров
│   ├── cartApi.ts           # эндпоинты для корзины
│   └── authApi.ts           # эндпоинты для авторизации
│
├── components/              # Все React-компоненты (пока нет сложной логики)
│   ├── ProductList.tsx
│   ├── ProductCard.tsx
│   ├── CartIcon.tsx
│   └── LoginForm.tsx
│
├── lib/                    # Сложная логика + внешние сервисы
│   ├── mongodb.ts         # Подключение к БД
│   ├── session.ts         # Проверка сессий из cookies
│   ├── stripe.ts          # Платежи
│   └── email.ts           # Отправка писем
│
├── utils/                  # Простые хелперы
│   ├── format.ts          # formatPrice, formatDate
│   ├── validate.ts        # isValidEmail, isValidPhone
│   ├── storage.ts         # localStorage (web) / SecureStore (mobile)
│   └── string.ts          # truncate, capitalize, slugify
│
├── services/              # API вызовы (клиентские)
│   ├── baseApi.ts         # Базовый fetch клиент
│   ├── productsApi.ts     # endpoints для товаров
│   └── authApi.ts         # endpoints для авторизации
│
├── types/                   # Общие TypeScript типы
└── index.ts

🎯 Минимальная схема TanStack Query + Next.js 16
src/
├── app/                        # Слой инициализации (App)
│   ├── layout.tsx              # Корневой layout (оборачиваем в QueryProvider)
│   ├── StoreProvider.tsx       # 👈 Удаляем (для Redux)
│   ├── QueryProvider.tsx       # 👈 Добавляем (для TanStack Query)
│   └── (routes)/...            # Страницы
│
├── shared/                     # 🧱 Переиспользуемый код
│   ├── api/                    
│   │   └── client.ts           # Базовый fetch-клиент (обертка над fetch)
│   │
│   ├── lib/                    # Утилиты, хелперы
│   │   ├── cookies.ts          # Работа с cookies (server/client)
│   │   ├── session.ts          # Управление сессиями
│   │   └── storage.ts          # localStorage/sessionStorage
│   │
│   ├── ui/                     # Атомарные UI-компоненты
│   │   ├── Button/
│   │   ├── Input/
│   │   └── Card/
│   │
│   ├── config/                 # Конфигурация
│   │   └── constants.ts        # API_URL, timeout и т.д.
│   │
│   └── types/                  # Общие TypeScript типы
│       └── common.types.ts
│
├── entities/                   # 🧩 Бизнес-сущности
│   └── user/                   
│       ├── api/                # TanStack Query hooks
│       │   ├── queries.ts      # useGetUser, useGetUsers
│       │   ├── mutations.ts    # useUpdateUser, useDeleteUser
│       │   └── keys.ts         # queryKeys для инвалидации
│       │
│       ├── model/              # Типы и схемы (без слайсов!)
│       │   ├── user.types.ts   # TypeScript интерфейсы
│       │   └── user.schema.ts  # Zod схемы для валидации
│       │
│       ├── ui/                 # Компоненты сущности
│       │   ├── UserCard.tsx
│       │   └── UserAvatar.tsx
│       │
│       └── lib/                # Утилиты для user
│           └── user-helpers.ts
│
├── features/                   # ⚡️ Сценарии и фичи
│   └── auth/                   # Фича "Авторизация"
│       ├── api/                # TanStack Query hooks
│       │   ├── useLogin.ts     # Мутация логина
│       │   ├── useRegister.ts  # Мутация регистрации
│       │   └── useLogout.ts    # Мутация выхода
│       │
│       ├── model/              # Логика (без слайсов!)
│       │   ├── auth.types.ts
│       │   └── auth.utils.ts   # Валидация, нормализация
│       │
│       ├── ui/                 # Компоненты фичи
│       │   ├── LoginForm.tsx
│       │   └── RegisterForm.tsx
│       │
│       └── lib/                # Специфичная логика
│           └── token-storage.ts # Работа с токенами
│
├── widgets/                    # 🧬 Композитные блоки
│   └── header/                 
│       ├── ui/                 
│       │   └── Header.tsx      
│       └── model/              # (Опционально, если нужен локальный state)
│           └── header.store.ts # Zustand или useReducer
│
└── providers/                  # 🎨 Провайдеры (новый слой!)
├── QueryProvider.tsx       # Настройка TanStack Query
└── CombinedProvider.tsx    # Композиция всех провайдеров

🎯 Минимальная версия (для одного разработчика)
src/
├── app/
│   ├── layout.tsx              # Корневой layout с QueryProvider
│   └── page.tsx                # Главная страница
│
├── providers/
│   └── QueryProvider.tsx       # Настройка TanStack Query
│
├── shared/
│   ├── api/
│   │   └── client.ts           # Базовый fetch-клиент
│   └── config/
│       └── constants.ts        # API_URL
│
├── entities/ #entities/user/api/queries.ts — это НЕ компоненты #Это хуки TanStack Query
│   └── user/
│       ├── api/
│       │   ├── queries.ts      # useGetUsers, useGetUser
│       │   └── keys.ts         # queryKeys
│       └── model/
│           └── user.types.ts   # User interface
│
└── features/ #features/auth/ui/LoginForm.tsx — это компонент
└── auth/
├── api/
│   └── useLogin.ts     # Мутация логина
└── ui/
└── LoginForm.tsx   # Форма логина

💎 Итоговая схема для вас (Лучшая в 2026)
Забудьте про entities и features. Используйте эту структуру:

text
src/
├── app/                    # Страницы (Server Components)
├── modules/                # 👈 Кирпичи вашего приложения
│   ├── product/
│   │   ├── api/            # useGetProduct (TanStack Query)
│   │   ├── ui/             # ProductCard (принимает onDelete)
│   │   └── types/
│   └── cart/
│       ├── api/            # useAddToCart
│       ├── ui/             # CartIcon
│       └── types/
├── shared/                 # Кнопки, инпуты, клиент
└── lib/                    # Prisma, Stripe, Email

Идеальный нейминг для всех API
typescript
// ✅ Единый стандарт: существительное + действие (если нужно)

// Auth
POST   /api/auth/login           // вход
POST   /api/auth/logout          // выход
GET    /api/auth/current-user    // текущий пользователь
POST   /api/auth/refresh         // обновить токен
POST   /api/auth/change-password // сменить пароль

// Users
GET    /api/users                // список
GET    /api/users/:id            // один
POST   /api/users                // создать
PUT    /api/users/:id            // обновить
DELETE /api/users/:id            // удалить

// Posts
GET    /api/posts                // список
GET    /api/posts/:id            // один
POST   /api/posts                // создать

Хуки, соответствующие API
typescript
// Auth
useLogin()          → POST   /api/auth/login
useLogout()         → POST   /api/auth/logout
useCurrentUser()    → GET    /api/auth/current-user
useRefreshToken()   → POST   /api/auth/refresh
useChangePassword() → POST   /api/auth/change-password

// Users
useUsers()          → GET    /api/users
useUser(id)         → GET    /api/users/:id
useCreateUser()     → POST   /api/users
useUpdateUser()     → PUT    /api/users/:id
useDeleteUser()     → DELETE /api/users/:id

// Posts
usePosts()          → GET    /api/posts
usePost(id)         → GET    /api/posts/:id
useCreatePost()     → POST   /api/posts

app/api/auth/
├── session/route.ts    # GET - проверка сессии и получение профиля
├── login/route.ts      # POST - вход
├── logout/route.ts     # POST - выход
├── register/route.ts   # POST - регистрация
└── refresh/route.ts    # POST - обновление токена


src/
├── app/
│   ├── layout.tsx
│   ├── providers/
│   │   └── query-provider.tsx
│   └── users/
│       └── [id]/
│           └── page.tsx
├── shared/
│   └── api/
│       └── jsonplaceholder.ts  # ОБЩИЕ API-функции
├── entities/
│   └── user/
│       ├── api.ts              # обертка над shared/api
│       └── hooks.ts            # клиентские хуки
└── features/
└── user-comments/
└── index.tsx

✅ Правила именования
Действие	API функция	React Query хук
Получить список	    getUsers	    useUsers
Получить один	    getUser	        useUser
Создать	            createUser	    useCreateUser
Обновить	        updateUser	    useUpdateUser
Удалить	            deleteUser	    useDeleteUser