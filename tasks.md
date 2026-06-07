# TypeScript — Практические задачи

## Задача 1. Система уведомлений

Ты разрабатываешь модуль уведомлений для веб-приложения. Уведомления бывают разных
типов — информационные, предупреждения, ошибки, успех. У каждого типа своя структура
и набор полей. Нужно описать систему типов для этого модуля и реализовать функции
обработки уведомлений.

---

### Задание

#### Часть 1 — Базовые интерфейсы

Опиши интерфейс **`BaseNotification`** с общими полями для всех уведомлений:

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `number` | Уникальный идентификатор |
| `title` | `string` | Заголовок |
| `createdAt` | `string` | Время создания |
| `isRead` | `boolean` | Прочитано ли |

\
Опиши интерфейс **`Dismissible`** с полями для закрываемых уведомлений:

| Поле | Тип | Описание |
|------|-----|----------|
| `dismissible` | `boolean` | Можно ли закрыть |
| `autoDismissMs` | `number` | Необязательное. Время до автозакрытия в мс |

Опиши четыре конкретных типа уведомлений — каждый включает все поля
`BaseNotification` и `Dismissible`, плюс собственные:


\
**`InfoNotification`** — дополнительные поля:

| Поле | Тип |
|------|-----|
| `kind` | `'info'` |
| `message` | `string` |

\
**`WarningNotification`** — дополнительные поля:

| Поле | Тип |
|------|-----|
| `kind` | `'warning'` |
| `message` | `string` |
| `actionLabel` | `string` — необязательное |

\
**`ErrorNotification`** — дополнительные поля:

| Поле | Тип |
|------|-----|
| `kind` | `'error'` |
| `message` | `string` |
| `code` | `number` |
| `retryable` | `boolean` |

\
**`SuccessNotification`** — дополнительные поля:

| Поле | Тип |
|------|-----|
| `kind` | `'success'` |
| `message` | `string` |
| `redirectUrl` | `string` — необязательное |

\
Опиши тип **`AppNotification`** — юнион всех четырёх интерфейсов.

#### Часть 2 — Пересечение типов

Опиши тип **`PersistentNotification`** — объединение `BaseNotification` со следующей структурой:

```
{
  persistent: true,
  expiresAt: string
}
```

#### Часть 3 — Типизация функций

Реализуй следующие функции.

**`createNotification`** — создаёт уведомление.

Параметры:

| Поле | Тип |
|------|-----|
| `kind` | `'info' \| 'warning' \| 'error' \| 'success'` |
| `title` | `string` |
| `message` | `string` |
| `dismissible` | `boolean` |

Возвращает: `AppNotification`.

Логика: `id` генерировать через `Date.now()`, `createdAt` — через `new Date().toISOString()`,
`isRead` — всегда `false`. Для `'error'` — `code: 0`, `retryable: false`.
Для остальных полей (`actionLabel`, `redirectUrl`, `code`, `retryable`) — только базовые
поля из параметров.

**`markAsRead`** — принимает `notification: AppNotification`, возвращает `Notification`
с `isRead: true`. Исходный объект не мутировать.

**`filterByKind`** — принимает `notifications: AppAppNotification[]` и
`kind: 'info' | 'warning' | 'error' | 'success'`, возвращает `AppNotification[]`.

#### Часть 4 — Type narrowing

Реализуй функцию `getNotificationSummary(notification: AppNotification): string`.

Логика — возвращает строку в зависимости от `kind`:
- `'info'` → `'[INFO] {title}: {message}'`
- `'warning'` → `'[WARNING] {title}: {message}'`, если есть `actionLabel` —
  добавить `' → {actionLabel}'` в конец
- `'error'` → `'[ERROR] {title}: {message} (код {code})'`
- `'success'` → `'[SUCCESS] {title}: {message}'`, если есть `redirectUrl` —
  добавить `' → {redirectUrl}'` в конец

Требования:
- Обращаться к полям `actionLabel` и `redirectUrl` напрямую нельзя — только после
  того как TypeScript точно знает с каким вариантом мы работаем.
- Если добавить новый вариант в `AppNotification` и не обработать его — TypeScript
  должен выдать ошибку на этапе компиляции.

#### Часть 5 — Type guard

Реализуй функцию **`isErrorNotification`**, которая принимает `notification: AppNotification`
и позволяет TypeScript точно знать тип уведомления после проверки.

Логика проверки: поле `kind` равно `'error'`.

Реализуй функцию **`getRetryableErrors`**, которая принимает `notifications: AppAppNotification[]`
и возвращает `ErrorAppNotification[]` — только те уведомления об ошибках, у которых
`retryable === true`. Использовать `isErrorNotification` внутри.

---

### Вопросы для размышления

- Почему поле `kind` является полем-дискриминатором? Что было бы, если бы его не было
  и все типы уведомлений отличались только набором опциональных полей?
- Чем `extends` удобнее чем пересечение `&` при описании `InfoNotification`,
  `WarningNotification` и других? Попробуй переписать один из них через `&` —
  что изменится при конфликте полей?
- Зачем нужен type guard `isErrorNotification`, если можно просто проверить
  `notification.kind === 'error'` прямо в `getRetryableErrors`?

---

## Задача 2. Типизация профиля пользователя

В приложении есть страница профиля пользователя. Данные о пользователе используются
в разных частях приложения по-разному: в форме редактирования, в публичном профиле,
в списке пользователей, в настройках безопасности. Нужно описать все эти варианты
через утилитарные типы — без дублирования полей вручную.

---

### Задание

#### Часть 1 — Базовая модель

Опиши интерфейс **`User`**:

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `number` | |
| `username` | `string` | |
| `email` | `string` | |
| `password` | `string` | Хэш пароля |
| `firstName` | `string` | |
| `lastName` | `string` | |
| `bio` | `string` | Необязательное |
| `avatarUrl` | `string` | Необязательное |
| `role` | `'admin' \| 'user' \| 'moderator'` | |
| `isActive` | `boolean` | |
| `createdAt` | `string` | |
| `updatedAt` | `string` | |

#### Часть 2 — Производные типы

Опиши следующие типы через утилитарные типы. Здесь и далее поля вручную перечислять нельзя.

| Тип | Описание |
|-----|----------|
| `UserPublic` | `User` без `password`, `email`, `isActive`; все поля только для чтения |
| `UserListItem` | Только `id`, `username`, `avatarUrl`, `role` — для отображения в списке |
| `UserEditForm` | Все поля кроме `id`, `role`, `createdAt`, `updatedAt`; все опциональные |
| `UserSecuritySettings` | Только `email`, `password` |
| `UserAdminView` | `User` со всеми полями обязательными — для административной панели |

#### Часть 3 — Работа с юнионами

Опиши тип **`AdminActions`** — юнион строковых литералов:
`'ban'`, `'unban'`, `'changeRole'`, `'deleteAccount'`, `'resetPassword'`

Используя утилитарные типы, опиши:

| Тип | Описание |
|-----|----------|
| `SafeAdminActions` | `AdminActions` без `'deleteAccount'` и `'resetPassword'` |
| `DestructiveActions` | Только `'deleteAccount'` и `'resetPassword'` из `AdminActions` |
| `NullableUser` | `User \| null \| undefined` |
| `DefiniteUser` | То же что `NullableUser`, но без `null` и `undefined` |

#### Часть 4 — Типы из функций

Реализуй три функции-заглушки — логику писать не нужно, только правильные сигнатуры
и `return` с любым значением через `as`:

- `fetchUser` — принимает `id` пользователя, асинхронно возвращает полные данные
  пользователя
- `fetchUserList` — без параметров, асинхронно возвращает список пользователей
  для отображения в таблице
- `buildUserEditForm` — принимает пользователя, возвращает объект для формы
  редактирования

Опиши три типа, не дублируя типы вручную — извлеки их из самих функций:

- `FetchUserResult` — тип данных, которые вернёт `fetchUser` после разрешения промиса
- `FetchUserListResult` — тип данных, которые вернёт `fetchUserList` после разрешения
  промиса
- `EditFormResult` — тип, который возвращает `buildUserEditForm`

#### Часть 5 — Комбинирование

Опиши следующие типы через комбинации утилитарных типов. Поля вручную не перечислять.

| Тип | Описание |
|-----|----------|
| `UserCreateRequest` | Все поля `User` кроме `id`, `createdAt`, `updatedAt`, `isActive` |
| `UserUpdateRequest` | Все поля `UserCreateRequest` кроме `role`; все опциональные |
| `UserSafeResponse` | `User` без `password`; все поля только для чтения |

Поля вручную не перечислять — используй типы из предыдущих частей как основу.

Опиши интерфейс **`UserService`** для сервиса работы с пользователями.
Методы сервиса:

- `create` — принимает данные для создания пользователя, возвращает безопасный
  публичный профиль
- `update` — принимает `id` и данные для частичного обновления, возвращает
  обновлённый публичный профиль
- `findById` — принимает `id`, возвращает публичный профиль или `null` если не найден
- `findAll` — без параметров, возвращает список пользователей для таблицы
- `delete` — принимает `id`, ничего не возвращает

Для каждого метода самостоятельно выбери подходящие типы из описанных выше.

---

### Вопросы для размышления

- Почему для `UserPublic` и `UserListItem` удобнее разные подходы к выборке полей?
  Что изменится, если в `User` добавить 5 новых полей?
- Зачем нужны `FetchUserResult` и `EditFormResult` если типы уже описаны?
  В каком случае это избавляет от дублирования?
- Чем `SafeAdminActions`, выведенный из `AdminActions`, отличается от нового юниона
  `'ban' | 'unban' | 'changeRole'` написанного вручную? Когда это различие становится важным?

---