# TypeScript: основы типизации, интерфейсы, типы, юнионы и утилитарные типы

Ты работаешь над клиентской частью приложения: пишешь компоненты, делаешь запросы к API, передаёшь
данные между модулями. На старте всё понятно — объектов немного, команда маленькая.
Но стоит проекту вырасти, и начинается: функция ожидает одну структуру, получает
другую, браузер падает с `undefined`. Причём ошибка обнаруживается не сразу —
а уже у пользователя, в рантайме.

TypeScript решает эту проблему: ты описываешь, какие данные ожидает каждая часть
приложения, и компилятор проверяет это ещё в редакторе — до запуска кода.

Если ты освоишь эту тему:

- научишься описывать структуру объектов, ответов API и пропсов компонентов через типы;
- сможешь ловить ошибки несоответствия типов ещё до запуска приложения;
- получишь точное автодополнение в IDE — редактор будет знать форму каждого объекта;
- научишься безопасно рефакторить код: сменил тип — компилятор покажет все места,
  которые нужно обновить.

**Тебе нужно изучить:**

- зачем TypeScript добавляет статическую типизацию поверх JavaScript;
- какие есть базовые и специальные типы;
- как работают аннотации типов и вывод типов;
- чем отличаются `interface` и `type` и когда использовать каждый;
- как работают юнионы и сужение типов;
- как типизировать функции;
- как применять утилитарные типы для преобразования существующих типов.

---

## Что такое TypeScript?

В JavaScript переменная может в любой момент сменить тип, а ошибки проявляются
только в рантайме. Представь: ты передаёшь объект в функцию, забываешь нужное поле —
и узнаёшь об этом не в редакторе, а от пользователя, который видит битый интерфейс.

Посмотрим на пример:

```js
function getFullName(user) {
  return user.firstName + " " + user.lastName;
}

const incorrectUser = {
  name: "Jack",
  surname: "Sparrow",
};

getFullName(incorrectUser); // undefined undefined
```

Функция ожидала поля `firstName` и `lastName`, получила `name` и `surname` —
и молча вернула `undefined undefined`. JavaScript не предупредил, редактор не
подсветил.

> **TypeScript** — это надмножество JavaScript, которое добавляет статическую
> типизацию: компилятор проверяет типы в редакторе, до запуска кода.

С TypeScript такая ошибка подсвечивается в момент написания — до сборки и тем более
до деплоя. Из этого вытекают практические следствия:

- **Ошибки видны сразу** — несоответствие типов IDE подсвечивает в момент написания,
  а не при тестировании или на проде.
- **Сигнатура функции — это документация** — типы параметров и возвращаемого значения
  описывают контракт без отдельных комментариев.
- **Рефакторинг становится безопасным** — переименовал поле или сменил тип, и
  компилятор покажет все места, которые нужно обновить.
- **Автодополнение** — IDE знает форму каждого объекта и предлагает только реально
  существующие поля и методы.

> **Примечание.** TypeScript не защищает от ошибок в рантайме полностью. Данные от
> API, из localStorage, от пользователя — всё это приходит уже во время выполнения,
> и компилятор их не видит. Разработчик заранее описывает структуры через типы, а для
> валидации данных в рантайме используют специальные библиотеки — например, Zod.

Разобрались зачем — теперь посмотрим из каких типов вообще состоит TypeScript.

---

## Примитивные типы

Прежде чем описывать сложные структуры, нужно знать базовые строительные блоки —
примитивные типы. Это те же типы, что есть в JavaScript, только теперь их можно
явно указывать.

TypeScript поддерживает все примитивные типы JavaScript:

| Тип         | Описание                  | Пример              |
| ----------- | ------------------------- | ------------------- |
| `string`    | Строка                    | `'hello'`           |
| `number`    | Число (целое и дробное)   | `42`, `3.14`        |
| `boolean`   | Логическое значение       | `true`, `false`     |
| `null`      | Явное отсутствие значения | `null`              |
| `undefined` | Значение не присвоено     | `undefined`         |
| `symbol`    | Уникальный идентификатор  | `Symbol('id')`      |
| `bigint`    | Большое целое число       | `9007199254740993n` |

Помимо примитивов TypeScript вводит специальные типы — они описывают особые ситуации,
с которыми примитивы не справляются:

**`any`** — отключает проверку типов полностью. Переменная с типом `any` принимает
любое значение, и TypeScript перестаёт её проверять. Использовать стоит только как
крайнюю меру — например, при постепенной миграции с JavaScript:

```ts
let data: any = "hello";
data = 42;        // OK
data = { id: 1 }; // OK — TypeScript не проверяет
data.foo.bar;     // OK — и это тоже не проверяется, хотя упадёт в рантайме
```

**`unknown`** — безопасная альтернатива `any`. Тоже принимает любое значение, но
в отличие от `any` требует явной проверки перед использованием:

```ts
let input: unknown = getUserInput();

input.toUpperCase();
// Error: Object is of type 'unknown'

if (typeof input === "string") {
  input.toUpperCase(); // OK — TypeScript убедился, что это string
}
```

`unknown` — правильный выбор там, где тип заранее неизвестен: ответы API без типизации,
данные из `localStorage`, результаты `JSON.parse`.

**`void`** — возвращаемый тип функции, которая ничего не возвращает. На практике
такая функция завершается с `undefined`, но `void` явно сообщает: возвращаемое
значение не предназначено для использования:

```ts
function logMessage(msg: string): void {
  console.log(msg);
  // return "hello"; — Error: Type 'string' is not assignable to type 'void'
}
```

**`never`** — тип значений, которые никогда не наступают. Функция с возвращаемым типом
`never` либо бросает исключение, либо никогда не завершается. TypeScript использует
`never` как сигнал о недостижимом коде:

```ts
function throwError(message: string): never {
  throw new Error(message); // функция никогда не вернёт значение
}

function infiniteLoop(): never {
  while (true) {} // функция никогда не завершится
}
```

`never` также используется в exhaustive check — чтобы TypeScript выдавал ошибку,
если в `switch` не покрыты все варианты юниона. Подробнее об этом — в разделе
про сужение типов.

Теперь посмотрим как примитивные типы пишутся в коде.

---

## Базовый синтаксис

Тип переменной указывается после её названия через двоеточие:

```ts
let name: string = "Alice";
let age: number = 30;
let isActive: boolean = true;
```

У функции можно указать типы параметров и возвращаемое значение:

```ts
function sumNumbers(firstNumber: number, secondNumber: number): number {
  return firstNumber + secondNumber;
}

function logMessage(msg: string): void {
  console.log(msg); // void — функция ничего не возвращает
}
```

Явные аннотации везде — это шум. Там, где тип однозначен, TypeScript умеет
выводить его сам. Об этом — в следующем разделе.

---

## Аннотации типов и вывод типов (type inference)

Представь, что нужно явно аннотировать каждую переменную — код быстро превратится
в нагромождение типов. TypeScript решает это иначе: там, где тип однозначен из
значения, он определяет его сам.

> **Вывод типов** (type inference) — это способность TypeScript автоматически
> определять тип переменной из её значения, без явной аннотации.

Посмотрим на примеры ниже:

```ts
let city = "Moscow"; // TypeScript: string
let count = 0;       // TypeScript: number
let items = [1, 2, 3]; // TypeScript: number[]
```

Аналогично с функциями — TypeScript выводит возвращаемый тип из тела:

```ts
function add(a: number, b: number) {
  return a + b;
}

const result = add(2, 3);
// const result: number
```

Явная аннотация нужна там, где вывод не работает: параметры функций, переменные без
начального значения, публичные API.

> **На практике:** доверяй выводу типов там, где он очевиден. Аннотируй явно в
> публичных API и параметрах функций — там контракт важно зафиксировать явно.

Вывод типов работает для простых значений. Когда нужно описать форму объекта —
используют интерфейсы.

---

## Интерфейсы (`interface`)

В реальных проектах чаще всего приходится типизировать объекты: сущности, ответы API,
пропсы компонентов, данные форм. Для одного-двух полей хватит встроенного вывода типов,
но как только объект становится сложнее — нужен инструмент для описания его формы.

> **Интерфейс** (`interface`) — это описание формы объекта: какие поля он содержит
> и какого они типа.

Посмотрим на пример — опишем сущность пользователя:

```ts
interface User {
  id: number;
  name: string;
  email: string;
  age?: number;              // опциональное поле — объект может его не содержать
  readonly createdAt: Date;  // только для чтения — нельзя изменить после создания
  greet(): string;           // типизация метода — подробнее о типизации функций далее
}

const alice: User = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  createdAt: new Date(),
  greet: function () {
    return `Hello, ${this.name}`;
  },
};
```

Разберём модификаторы полей:

- Символ `?` после имени поля делает его опциональным — объект может его не содержать.
- `readonly` запрещает изменение поля после инициализации. Попытка изменить такое поле
  вызовет ошибку компилятора:

```ts
alice.createdAt = new Date();
// Error: Cannot assign to 'createdAt' because it is a read-only property
```

### Расширение интерфейсов

Интерфейсы можно расширять через `extends` — это позволяет строить иерархии типов
и переиспользовать уже описанные структуры:

```ts
interface Animal {
  name: string;
  age: number;
}

interface Dog extends Animal {
  breed: string; // добавляем новое поле
  bark(): void;  // добавляем новый метод
}

const rex: Dog = {
  name: "Rex",
  age: 3,
  breed: "Labrador",
  bark: () => console.log("Woof!"),
};
```

Можно расширять несколько интерфейсов одновременно:

```ts
interface Serializable {
  toJSON(): string;
}

interface Identifiable {
  id: number;
}

// Entity объединяет оба интерфейса и добавляет своё поле
interface Entity extends Serializable, Identifiable {
  createdAt: Date;
}
```

### Declaration merging

У `interface` есть уникальная особенность, которой нет у `type`.

> **Declaration merging** — одноимённые интерфейсы в одной области видимости
> автоматически сливаются в один.

```ts
interface Window {
  title: string;
}

interface Window {
  version: string;
}

// Итоговый Window: { title: string; version: string }
```

Это используется для расширения типов сторонних библиотек — например, чтобы добавить
своё поле в глобальный объект `window` или расширить типы `process.env`, добавив
переменные окружения своего проекта.

`interface` отлично справляется с объектами — но иногда нужно описать что-то, что
объектом не является: юнион, псевдоним функции, составной тип. Для этого есть `type`.

---

## Псевдонимы типов (`type`)

Типизация не ограничивается объектами — часто нужно описать объединение из нескольких
значений, псевдоним для функции или переиспользуемый составной тип. `interface`
с этим не справится, для таких случаев есть `type`.

> **Псевдоним типа** (`type`) — это имя для любого типа: примитива, юниона, функции
> или объекта.

```ts
type ID = number | string;                   // псевдоним для юниона
type Callback = (event: MouseEvent) => void; // псевдоним для функции

type Point = {                               // псевдоним для объекта
  x: number;
  y: number;
};
```

### Объединение типов (`|`)

> **Юнион** (`|`) — тип, который читается как «или»: переменная может принимать
> значение любого из перечисленных типов.

Символ `|` читается как «или» — переменная с таким типом может принимать значение
любого из перечисленных типов. Посмотрим на пример:

```ts
type ID = number | string;

let userId: ID;

userId = 1;      // OK — number
userId = "abc";  // OK — string
userId = true;   // Error: Type 'boolean' is not assignable to type 'ID'
```

Юнион из строковых литералов — распространённый паттерн для описания перечисляемых
значений. Компилятор знает все допустимые варианты и подсвечивает любое отклонение:

```ts
type Direction = "north" | "south" | "east" | "west";
// Direction принимает только 4 конкретных строки

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Theme = "light" | "dark" | "system";
```

Когда юнион становится сложнее — несколько вариантов с разными полями — возникает
проблема: TypeScript не знает, какой именно вариант перед ним, и запрещает обращаться
к полям, которые есть не у всех:

```ts
type LoadingState = { status: "loading" };
type SuccessState = { status: "success"; data: User[] };
type ErrorState   = { status: "error"; message: string };

type UsersState = LoadingState | SuccessState | ErrorState;

function renderState(state: UsersState): string {
  return `Loaded ${state.data.length} users`;
  // Error: Property 'data' does not exist on type 'UsersState'
  // Property 'data' does not exist on type 'LoadingState'
}
```

Поле `data` есть только у `SuccessState` — в двух других его нет, поэтому обращение
небезопасно. Нужен способ сообщить TypeScript, с каким именно вариантом мы работаем.

Для этого используют паттерн **дискриминированных юнионов**: каждый вариант содержит
уникальное поле-дискриминатор (например `status`), по которому TypeScript сужает тип
внутри условия. Посмотрим как это работает:

```ts
function renderState(state: UsersState): string {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "success":
      // TypeScript знает: здесь state — SuccessState, поле data доступно
      return `Loaded ${state.data.length} users`;
    case "error":
      // TypeScript знает: здесь state — ErrorState, поле message доступно
      return `Error: ${state.message}`;
  }
}
```

Внутри каждой ветки `switch` TypeScript точно знает тип `state` и предлагает только
релевантные поля — `data` доступен только в `success`, `message` только в `error`.

### Пересечение типов (`&`)

> **Пересечение** (`&`) — противоположность юниону: итоговый тип содержит поля
> **всех** исходных типов одновременно.

Это удобно, когда нужно собрать сложный тип из переиспользуемых частей. Посмотрим
на пример:

```ts
type Timestamped = {
  createdAt: Date;
  updatedAt: Date;
};

type WithAuthor = {
  authorId: number;
};

// Post включает все поля: id, title, body, createdAt, updatedAt, authorId
type Post = {
  id: number;
  title: string;
  body: string;
} & Timestamped & WithAuthor;
```

Если понадобится тип `Comment` с теми же метаданными — достаточно переиспользовать
`Timestamped` и `WithAuthor`:

```ts
type Comment = {
  id: number;
  body: string;
} & Timestamped & WithAuthor;
```

> **`&` vs `extends`:** `extends` явно сигнализирует об ошибке при конфликте
> одноимённых полей. `&` конфликт не замечает — тип скомпилируется, но работать
> корректно не будет. Поэтому для объектов предпочтительнее `extends`.

### `interface` vs `type`

Оба инструмента во многом взаимозаменяемы при описании объектов, но у каждого есть
своя сильная сторона.

`interface` предпочтительнее когда важна расширяемость: `extends` явно сообщает об
ошибке при конфликте полей, а declaration merging позволяет дополнять уже объявленный
тип — это удобно при работе со сторонними библиотеками.

`type` берут там, где `interface` не справляется: юнионы, псевдонимы функций и
примитивов, пересечения через `&`. Всё, что не является описанием формы объекта —
это зона `type`.

На практике многие команды придерживаются простого соглашения: `interface` для
сущностей и API, `type` для всего остального.

Теперь, когда мы знаем как описывать типы, разберём как TypeScript позволяет уточнять
тип внутри условий — это называется сужением типов.

---

## Type Narrowing (сужение типов)

Ты уже знаешь, что юнион описывает несколько возможных типов. Но когда доходит до
работы с конкретным значением, TypeScript требует убедиться, с каким именно типом мы
имеем дело — иначе не даст вызвать методы, которые есть только у части вариантов.

> **Narrowing** (сужение типов) — это процесс уточнения типа переменной внутри
> условия: TypeScript на основе проверки исключает лишние варианты юниона.

Посмотрим на проблему — функция принимает `string | number | null`. Без сужения
TypeScript не позволит вызвать ни `toFixed`, ни `trim`:

```ts
function processInput(input: string | number | null): string {
  // Error: Object is possibly 'null'
  return input.toFixed(2);
}
```

Решение — последовательно исключать варианты через условия:

```ts
function processInput(input: string | number | null): string {
  if (input === null) {
    return "Нет данных"; // дальше TypeScript знает: input точно не null
  }

  if (typeof input === "number") {
    return input.toFixed(2); // OK — здесь input точно number
  }

  return input.trim().toUpperCase(); // OK — остался только string
}
```

TypeScript отслеживает каждую проверку: после `if (input === null)` он знает, что
ниже `input` — только `string | number`. После `if (typeof input === "number")` —
только `string`. Каждое условие сужает диапазон возможных типов.

Для сужения есть несколько инструментов — выбор зависит от того, что именно проверяем:

- **`typeof`** — для примитивов: `string`, `number`, `boolean`. Именно этот способ
  мы использовали в примере выше:

```ts
if (typeof input === "number") {
  input.toFixed(2); // TypeScript знает: это number
}
```

- **`instanceof`** — для классов и объектов, созданных через конструктор:

```ts
function handleError(error: Error | string) {
  if (error instanceof Error) {
    console.log(error.message); // TypeScript знает: это Error
  } else {
    console.log(error); // TypeScript знает: это string
  }
}
```

- **`in`** — для проверки наличия поля в объекте. Удобно когда два типа отличаются
  набором полей:

```ts
interface Admin { permissions: string[] }
interface Guest { guestToken: string }

function greet(user: Admin | Guest) {
  if ("permissions" in user) {
    console.log(user.permissions); // TypeScript знает: это Admin
  } else {
    console.log(user.guestToken);  // TypeScript знает: это Guest
  }
}
```

- **Поле-дискриминатор** — для дискриминированных юнионов. Уже разбирали выше:
  `switch` по полю `status` сужает тип в каждой ветке.

- **Type guard** — когда логика сужения слишком сложная для встроенных проверок.

> **Type guard** — это функция с возвращаемым типом вида `value is Type`, которая
> описывает логику сужения и сообщает TypeScript: «если функция вернула `true` —
> считай тип суженным».

Посмотрим на пример — два интерфейса с разными методами, нужно выяснить кто перед нами:

```ts
interface Cat { meow(): void }
interface Dog { bark(): void }

function isCat(animal: Cat | Dog): animal is Cat {
  return "meow" in animal; // проверяем наличие поля
}

function makeSound(animal: Cat | Dog): void {
  if (isCat(animal)) {
    animal.meow(); // OK — TypeScript знает, что это Cat
  } else {
    animal.bark(); // OK — остался только Dog
  }
}
```

Функция `isCat` проверяет наличие поля `meow`. Возвращаемый тип `animal is Cat`
говорит TypeScript: если эта функция вернула `true` — внутри блока `if` тип `animal`
сужается до `Cat`.

Сужение типов работает внутри функций — но важно также уметь правильно типизировать
саму функцию: её параметры и возвращаемое значение.

---

## Типизация функций

Каждая функция — это контракт: она обещает принять данные определённой формы и
вернуть результат определённого типа. TypeScript позволяет зафиксировать этот контракт
явно — тогда нарушить его случайно уже не получится.

> **Типизация функции** — это явное описание типов параметров и возвращаемого значения,
> которое фиксирует контракт и защищает от случайных изменений.

Когда параметров больше одного, удобно передавать их объектом — так же, как пропсы
в React-компонентах. Это делает вызов самодокументируемым: сразу видно, какое значение
куда передаётся. Сравним два варианта ниже:

```ts
interface CreateUserParams {
  name: string;
  role: "admin" | "user";
  email?: string; // опциональный параметр
}

function createUser({ name, role = "user", email }: CreateUserParams): User {
  return {
    id: Date.now(),
    name,
    role,
    email, // string | undefined
  };
}

// Без объекта непонятно что означает каждый аргумент:
createUser("Alice", "admin", "alice@mail.com");

// С объектом всё очевидно:
createUser({ name: "Alice", role: "admin", email: "alice@mail.com" });
```

- `role = "user"` — дефолтное значение прямо в деструктуризации.
- `email?` — опциональный параметр, внутри функции имеет тип `string | undefined`.
- Возвращаемый тип TypeScript может вывести сам, но явная аннотация `: User` защищает
  от случайных изменений — если функция вдруг вернёт неполный объект, компилятор
  сразу сообщит об ошибке.

Функцию можно описать и как отдельный тип — это удобно, когда одну и ту же сигнатуру
нужно переиспользовать в нескольких местах:

```ts
interface FormatParams {
  value: number;
  locale: string;
  currency: string;
}

type Formatter = (params: FormatParams) => string;

const formatCurrency: Formatter = ({ value, locale, currency }) => {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
};

const formatPercent: Formatter = ({ value, locale }) => {
  return new Intl.NumberFormat(locale, { style: "percent" }).format(value / 100);
};
```

Обе функции реализуют один тип `Formatter`. Если сигнатура изменится — TypeScript
подсветит все места, где тип используется. Это удобно при работе с колбэками,
обработчиками событий и любыми функциями-стратегиями.

Когда количество аргументов заранее неизвестно — используют rest-параметры:

```ts
function joinStrings(separator: string, ...parts: string[]): string {
  return parts.join(separator);
}

joinStrings(", ", "TypeScript", "React", "Node"); // "TypeScript, React, Node"
```

С базовой типизацией разобрались. Теперь перейдём к инструментам, которые позволяют
не описывать похожие типы вручную — утилитарным типам.

---

## Утилитарные типы

Представь: у тебя есть интерфейс `User` с десятком полей. Для PATCH-запроса нужен
тот же тип, но все поля опциональные. Для публичного ответа API — тот же тип, но
без `password`. Для формы создания — без `id`, который присвоит сервер.

Можно каждый раз описывать новый интерфейс вручную — но это дублирование: стоит
изменить одно поле в `User`, и придётся обновлять все производные типы.
TypeScript решает это утилитарными типами.

> **Утилитарные типы** — это встроенные инструменты TypeScript для преобразования
> существующих типов. Они доступны глобально, без импортов.

Базовый тип, который будет использоваться во всех примерах ниже:

```ts
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  age: number;
  role: "admin" | "user" | "moderator";
}
```

### Синтаксис утилитарных типов: что такое `<T>`

Прежде чем разбирать конкретные типы, важно понять их синтаксис — все утилитарные
типы записываются с угловыми скобками: `Partial<User>`, `Pick<User, "id" | "name">`.

Это называется **дженерик-параметром**. Угловые скобки — способ передать тип как
аргумент, так же как обычные скобки передают значение в функцию:

```ts
// Обычная функция принимает значение
console.log(42);

// Утилитарный тип принимает тип
type UserUpdate = Partial<User>;
//                        ^^^^ — передаём тип User как аргумент
```

`T` внутри определения — просто placeholder, имя для «того типа, который передадут».
Когда пишешь `Partial<User>` — TypeScript подставляет `User` вместо `T` и возвращает
новый тип, где все поля `User` стали опциональными.

Глубже разбирать дженерики сейчас не нужно — достаточно понимать, что `<User>`
означает «применить это преобразование к типу `User`». Дженерики разберём отдельно
в следующей теме.

### Модификаторы полей: `Partial`, `Required`, `Readonly`

Начнём с самых частых задач — изменить обязательность или изменяемость полей
уже существующего типа.

> **`Partial<T>`** — делает все поля типа `T` опциональными.

Типичный сценарий — PATCH-запрос: клиент отправляет только те поля, которые хочет
обновить, а не весь объект целиком. Посмотрим на пример:

```ts
type UserUpdate = Partial<User>;
// {
//   id?: number;
//   name?: string;
//   email?: string;
//   password?: string;
//   age?: number;
//   role?: "admin" | "user" | "moderator";
// }

function updateUser(id: number, patch: Partial<User>): Promise<User> {
  return fetch(`/api/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  }).then((r) => r.json());
}

updateUser(1, { name: "Bob" });         // OK — только имя
updateUser(1, { email: "b@mail.com" }); // OK — только email
```

Следующий тип — полная противоположность.

> **`Required<T>`** — делает все поля обязательными, убирая `?`.

Полезно когда тип с опциональными полями нужно «зафиксировать» — например, после
того как конфигурация прошла валидацию и все поля гарантированно заполнены:

```ts
interface Config {
  apiUrl?: string;
  timeout?: number;
  retries?: number;
}

type StrictConfig = Required<Config>;
// { apiUrl: string; timeout: number; retries: number }

function initApp(config: StrictConfig) {
  // здесь все поля точно есть — можно работать без проверок на undefined
}
```

И ещё один модификатор — для защиты от случайных изменений.

> **`Readonly<T>`** — запрещает изменение полей после создания объекта.

```ts
type ImmutableUser = Readonly<User>;

const user: ImmutableUser = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  password: "hash",
  age: 30,
  role: "user",
};

user.name = "Bob";
// Error: Cannot assign to 'name' because it is a read-only property
```

`Readonly` удобен для конфигураций, констант и данных, которые не должны меняться
после инициализации — например, для объектов состояния в Redux.

Модификаторы меняют свойства полей. Следующие типы решают другую задачу —
выбирают или исключают конкретные поля.

### Выборка полей: `Pick` и `Omit`

Часто нужна не вся структура, а только её часть. Например, для списка пользователей
достаточно `id` и `name` — незачем тащить всё.

> **`Pick<T, K>`** — создаёт новый тип, включая только перечисленные ключи `K`
> из типа `T`.

Посмотрим на пример — эндпоинт возвращает только часть полей:

```ts
type UserPreview = Pick<User, "id" | "name">;
// { id: number; name: string }

async function getUsers(): Promise<UserPreview[]> {
  return fetch("/api/users").then((r) => r.json());
}
```

Если `Pick` выбирает нужные поля, то `Omit` — убирает ненужные.

> **`Omit<T, K>`** — создаёт тип, исключая перечисленные ключи из `T`.

Самый частый сценарий — убрать чувствительные данные перед отправкой клиенту:

```ts
type PublicUser = Omit<User, "password">;
// { id: number; name: string; email: string; age: number; role: ... }

type NewUser = Omit<User, "id">;
// Тип для создания пользователя — id присвоит сервер, клиент его не передаёт
```

> **`Pick` vs `Omit`:** если нужно оставить несколько полей из большого типа —
> удобнее `Pick`. Если нужно убрать одно-два поля из большого типа — удобнее `Omit`.

### Работа с юнионами: `Exclude`, `Extract`, `NonNullable`

Юнионы тоже можно трансформировать — добавлять и убирать варианты.

> **`Exclude<UnionType, ExcludedMembers>`** — удаляет из юниона указанные члены.

```ts
type AllRoles = "admin" | "user" | "moderator" | "guest";
type AuthenticatedRole = Exclude<AllRoles, "guest">;
// "admin" | "user" | "moderator"
```

Обратная операция — оставить только нужные варианты.

> **`Extract<Type, Union>`** — оставляет только те члены юниона, которые совместимы
> со вторым аргументом.

```ts
type AllEvents = "click" | "focus" | "blur" | "keydown" | "keyup";
type KeyboardEvents = Extract<AllEvents, "keydown" | "keyup">;
// "keydown" | "keyup"
```

И ещё один частый случай — убрать `null` и `undefined`.

> **`NonNullable<T>`** — удаляет `null` и `undefined` из типа.

```ts
type MaybeUser = User | null | undefined;
type DefiniteUser = NonNullable<MaybeUser>;
// User
```

`NonNullable` особенно полезен после проверок: когда ты уже убедился что значение
не `null`, но TypeScript всё ещё видит его как `T | null`.

### Типы для функций: `ReturnType`, `Parameters`, `Awaited`

Иногда нужно не описывать тип вручную, а извлечь его из уже существующей функции.
Это особенно удобно когда функция уже написана и менять её сигнатуру нельзя.

> **`ReturnType<T>`** — извлекает тип возвращаемого значения функции.

Посмотрим на пример — функция собирает начальное состояние формы, хочется получить
её тип без дублирования:

```ts
function createUserForm() {
  return {
    name: "",
    email: "",
    role: "user" as const,
  };
}

type UserFormState = ReturnType<typeof createUserForm>;
// { name: string; email: string; role: "user" }
```

Теперь `UserFormState` всегда актуален: изменил функцию — тип обновился автоматически.

> **`Parameters<T>`** — извлекает типы параметров функции в виде кортежа.

Полезно когда нужно переиспользовать сигнатуру уже существующей функции — например,
при создании обёртки:

```ts
function sendEmail(to: string, subject: string, body: string): void {}

type SendEmailParams = Parameters<typeof sendEmail>;
// [to: string, subject: string, body: string]

// Обёртка с логированием — сигнатура копируется автоматически
function logAndSend(...args: Parameters<typeof sendEmail>): void {
  console.log("Sending email to:", args[0]);
  sendEmail(...args);
}
```

И последний — для асинхронного кода.

> **`Awaited<T>`** — раскрывает тип значения внутри `Promise`, рекурсивно.

```ts
type A = Awaited<Promise<string>>;          // string
type B = Awaited<Promise<Promise<number>>>; // number
```

Особенно полезен в паре с `ReturnType` — чтобы получить не `Promise<User>`, а сам `User`:

```ts
async function getUser(id: number): Promise<User> {
  return fetch(`/api/users/${id}`).then((r) => r.json());
}

type ResolvedUser = Awaited<ReturnType<typeof getUser>>;
// User — а не Promise<User>
```

Остался ещё один специфичный случай — когда функция явно объявляет параметр `this`.

> **`ThisParameterType<T>`** — извлекает тип явно объявленного параметра `this`
> из типа функции.

В TypeScript можно явно указать, каким должен быть `this` внутри функции — это
помогает избежать ошибок при вызове метода в неправильном контексте:

```ts
interface Logger {
  prefix: string;
  log(this: Logger, message: string): void;
}

type LoggerThis = ThisParameterType<Logger["log"]>;
// Logger
```

Но если такую функцию нужно передать как колбэк — параметр `this` мешает:
тип `(this: Logger, message: string) => void` не совместим с обычным колбэком.
Для этого есть `OmitThisParameter`.

> **`OmitThisParameter<T>`** — убирает параметр `this` из типа функции, оставляя
> только обычные параметры.

```ts
type LogFn = OmitThisParameter<Logger["log"]>;
// (message: string) => void

const logger: Logger = {
  prefix: "[app]",
  log(message) {
    console.log(`${this.prefix} ${message}`);
  },
};

// Передаём метод как колбэк — без OmitThisParameter тип не совпадёт
const boundLog: LogFn = logger.log.bind(logger);
boundLog("Server started"); // [app] Server started
```

### Комбинирование утилитарных типов

Утилитарные типы можно вкладывать друг в друга — это позволяет выражать сложные
трансформации в одну строку, не дублируя поля вручную. Посмотрим на типичный
сервисный слой для работы с пользователями:

```ts
type CreateUserRequest = Omit<User, "id">;
// Новый пользователь — id присвоит сервер

type UpdateUserRequest = Partial<Omit<User, "id" | "role">>;
// Обновление — все поля опциональны, id и role менять нельзя

type UserResponse = Readonly<Omit<User, "password">>;
// Публичный ответ — без пароля, поля нельзя мутировать на клиенте

type UserListResponse = Pick<User, "id" | "name" | "role">[];
// Список — только нужные поля для отображения

interface UserService {
  create(data: CreateUserRequest): Promise<UserResponse>;
  update(id: number, data: UpdateUserRequest): Promise<UserResponse>;
  findById(id: number): Promise<UserResponse | null>;
  findAll(): Promise<UserListResponse>;
  delete(id: number): Promise<void>;
}
```

Все типы выведены из одного `User`. Если завтра в интерфейс добавится поле
`phone` — оно автоматически появится во всех производных типах. Ничего не нужно
обновлять вручную.

---

## Итоги

TypeScript — это JavaScript со статической типизацией. Компилятор проверяет типы
в редакторе, до запуска кода, что позволяет ловить ошибки раньше, делает сигнатуры
функций самодокументируемыми и даёт IDE точное понимание формы каждого объекта.

Для описания структур есть два основных инструмента. `interface` — для объектов,
классов и публичных API: поддерживает `extends` и declaration merging. `type` — для
всего остального: юнионы, пересечения, псевдонимы функций и примитивов. Простое
правило: если тип не является объектом — это `type`.

Утилитарные типы продолжают ту же идею на более высоком уровне: они не создают новые
данные, а преобразуют уже существующие типы под конкретную задачу. Базовый `User`
описывается один раз — всё остальное выводится из него через трансформации.

Три паттерна, которые встретятся в любом реальном проекте:

- **Дискриминированные юнионы** — когда у каждого варианта юниона есть уникальное
  поле-дискриминатор, TypeScript сужает тип внутри условия и даёт доступ только
  к релевантным полям.
- **Type guard** — функция с возвращаемым типом `value is Type`, которая описывает
  логику сужения там, где встроенных проверок недостаточно.
- **Комбинирование утилитарных типов** — `Omit`, `Partial`, `Readonly` и другие
  позволяют выражать сложные трансформации в одну строку без дублирования структуры.

## Ссылки на полезные источники

- [TypeScript Handbook — Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Handbook — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Знакомство с TypeScript: базовая типизация и ключевые возможности](https://habr.com/ru/articles/949882/)
- [Искусство типизации: TypeScript Utility Types](https://habr.com/ru/articles/711686/)
- [Total TypeScript — Matt Pocock](https://www.totaltypescript.com/tutorials)