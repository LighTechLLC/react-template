## Архитектура фронтенда (React + TanStack Router/Query + Kubb + Zod)

### Коротко

- **Простая FSD-структура**: `app/`, `entities/`, `features/`, `pages/` (routes), `shared/`, `gen/` (генерация Kubb).
- **Навигация и данные**: TanStack Router с `loader` для предзагрузки данных и валидации входов.
- **Кэш и синхронизация**: TanStack Query, `ensureQueryData` и `invalidateQueries` после команд.
- **API-слой**: тонкие фасады над сгенерированными Kubb-клиентами в `entities/*/api.ts`.
- **Валидация**: Zod-схемы (упрощённые) для входных параметров и данных.
- **Зависимости**: сервисы-модули без глобальных контекстов и без event bus; взаимодействие через URL и кэш.

— вдохновлено «явным дизайном», портами/адаптерами и композиционными сценариями (`https://bespoyasov.ru/blog/`).

---

### Структура каталогов (обобщённо)

```
src/
  app/
    query.ts              # единый QueryClient
  entities/
    <entity>/
      api.ts             # фасад поверх Kubb-клиентов
      keys.ts            # ключи кэша
  features/
    <entity>/
      FilterBar.tsx      # управление фильтром через URL search
      AddForm.tsx        # форма добавления (пример команды)
      add.ts             # команда (валидация + API + invalidate)
  routes/ (pages/)
    __root.tsx           # корень маршрутов
    <area>/
      list.tsx           # loader + вывод + подключение фич
  gen/                   # Kubb (hooks/clients/types/zod)
  lib/                   # http-клиент (axios)
  styles.css
  main.tsx               # bootstrap: RouterProvider + QueryClientProvider
```

---

### Поток данных (страница списка)

1. Пользователь заходит на страницу списка (`/…/list`).
2. `loader` валидирует `search` через Zod и вызывает `ensureQueryData` с ключом вида `entityKeys.list({ filter })`.
3. Данные кладутся в кэш Query и читаются компонентом через `useLoaderData`.
4. `FilterBar` меняет фильтр в URL (`navigate({ search })`) → Router повторно выполняет `loader` → кэш обновлён.
5. `AddForm` вызывает команду фичи (валидация DTO → вызов API) и делает `invalidateQueries(entityKeys.all)`.

---

### Ключевые файлы (шаблоны)

```ts
// app/query.ts
import { QueryClient } from '@tanstack/react-query';
export const queryClient = new QueryClient();
```

```ts
// entities/<entity>/keys.ts
export const entityKeys = {
  all: ['<entity>'] as const,
  list: (p: { filter?: string }) =>
    [...(entityKeys.all as unknown as string[]), 'list', p] as const,
  byId: (id: number | string) =>
    [...(entityKeys.all as unknown as string[]), 'byId', id] as const,
};
```

```ts
// entities/<entity>/api.ts (фасад поверх Kubb)
// Примерные сигнатуры — подмени на свои вызовы из gen/clients
export const EntityApi = {
  async listByFilter(filter?: string) {
    // const res = await listByFilter({ filter })
    // return res.data
    return [] as Array<{ id: number | string; name?: string }>; // пример
  },
  async create(dto: { name: string }) {
    // const res = await create({ name: dto.name })
    // return res.data
    return { id: Date.now(), name: dto.name };
  },
};
```

```tsx
// routes/<area>/list.tsx
import { createFileRoute, useLoaderData } from '@tanstack/react-router';
import { z } from 'zod';
import { EntityApi } from '@/entities/<entity>/api';
import { entityKeys } from '@/entities/<entity>/keys';
import { FilterBar } from '@/features/<entity>/FilterBar';
import { AddForm } from '@/features/<entity>/AddForm';

const Search = z.object({ filter: z.string().default('all') });

export const Route = createFileRoute('/<area>/list')({
  loader: async ({ context, search }) => {
    const { filter } = Search.parse(search ?? {});
    return context.queryClient.ensureQueryData({
      queryKey: entityKeys.list({ filter }),
      queryFn: () => EntityApi.listByFilter(filter),
    });
  },
  component: ListPage,
});

function ListPage() {
  const data = useLoaderData({ from: '/<area>/list' }) as Array<{
    id: number | string;
    name?: string;
  }>;
  return (
    <div className="space-y-4">
      <FilterBar />
      <AddForm />
      <pre style={{ whiteSpace: 'pre-wrap' }}>
        {JSON.stringify(data ?? null, null, 2)}
      </pre>
    </div>
  );
}
```

```ts
// features/<entity>/add.ts
import { z } from 'zod';
import { EntityApi } from '@/entities/<entity>/api';
import { queryClient } from '@/app/query';
import { entityKeys } from '@/entities/<entity>/keys';

const Dto = z.object({ name: z.string().min(3) });
export type AddDto = z.infer<typeof Dto>;

export async function addItem(dto: AddDto) {
  const valid = Dto.parse(dto);
  const created = await EntityApi.create(valid);
  await queryClient.invalidateQueries({ queryKey: entityKeys.all });
  return created;
}
```

```tsx
// features/<entity>/FilterBar.tsx
import { useNavigate, useSearch } from '@tanstack/react-router';
export function FilterBar() {
  const navigate = useNavigate();
  const search = useSearch({ from: '/<area>/list' });
  const filter = (search?.filter ?? 'all') as string;
  const set = (f: string) =>
    navigate({
      to: '/<area>/list',
      search: { ...search, filter: f },
      replace: true,
    });
  return (
    <div className="flex items-center gap-2">
      <label>Filter:</label>
      <select
        value={filter}
        onChange={(e) => set(e.target.value)}
        className="border rounded px-2 py-1"
      >
        <option value="all">all</option>
        <option value="active">active</option>
        <option value="archived">archived</option>
      </select>
    </div>
  );
}
```

```tsx
// features/<entity>/AddForm.tsx
import { useState } from 'react';
import { addItem } from './add';
export function AddForm() {
  const [name, setName] = useState('');
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addItem({ name });
    setName('');
  };
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input
        className="border rounded px-2 py-1"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
      />
      <button className="border rounded px-2 py-1" type="submit">
        Add
      </button>
    </form>
  );
}
```

---

### Принципы

- **Минимум абстракций**: «сервисы» — просто модули; без DI-контейнера, без глобальных контекстов.
- **Фичи изолированы**: UI и команды живут в `features/*`, работают через фасады и Query-кэш.
- **Взаимодействие фич**: через URL (Router) и кэш (invalidate/setQueryData). Без event bus.
- **Чёткие ключи кэша**: все запросы стандартизированы через `entities/*/keys.ts`.
- **Zod по факту**: допускаем несовершенные данные из API (можно ослаблять схемы).

---

### Расширение

- Новая сущность: создай `entities/<entity>/{api.ts,keys.ts}` и используй в фичах.
- Новая фича: добавь модуль в `features/<entity>/` и подключи на нужной странице.
- Новый маршрут: создай файл в `routes/**`, добавь `loader` (валидация Zod + ensureQueryData) и используй фичи.

---

### Тестируемость

- Фасады `entities/*/api.ts` можно мокать в тестах.
- Команды фич — функции: тестируем валидацию и сайд-эффекты (инвалидации кэша).

---

### Диагностика

- Ошибки Zod по входам маршрута — проверь `Search.parse(search ?? {})`.
- Ошибки Zod по данным — ослабь схему в `gen/zod/*Schema.ts` или добавь маппер данных перед использованием.
