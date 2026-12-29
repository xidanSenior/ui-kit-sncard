# Подключение MCP (Model Context Protocol)

Пакет `ui-kit-sncard` включает встроенный **MCP-сервер** (`ui-kit-sncard-mcp`), который передаёт ИИ-ассистентам актуальный контекст библиотеки: список всех компонентов, их `props` / `events` / `slots` / `exposed`, 132 SVG-иконки с картой миграции `pi-* → SncIcon*`, семантические CSS-токены Aura (`--snc-*`) и руководства по установке, темизации и миграции с PrimeVue 4.

Сервер работает локально по протоколу **MCP stdio (JSON-RPC 2.0)**, не требует API-ключей и не имеет внешних runtime-зависимостей.

## Быстрое подключение

### Claude Code (CLI)

Выполните в терминале:

```bash
claude mcp add ui-kit-sncard -- npx -y -p ui-kit-sncard ui-kit-sncard-mcp
```

Или добавьте в корневой файл проекта `.mcp.json`:

```json
{
  "mcpServers": {
    "ui-kit-sncard": {
      "command": "npx",
      "args": ["-y", "-p", "ui-kit-sncard", "ui-kit-sncard-mcp"]
    }
  }
}
```

### Cursor

Добавьте конфигурацию в `.cursor/mcp.json` (на уровне проекта) или `~/.cursor/mcp.json` (глобально):

```json
{
  "mcpServers": {
    "ui-kit-sncard": {
      "command": "npx",
      "args": ["-y", "-p", "ui-kit-sncard", "ui-kit-sncard-mcp"]
    }
  }
}
```

### VS Code / GitHub Copilot

Добавьте конфигурацию в `.vscode/mcp.json`:

```json
{
  "servers": {
    "ui-kit-sncard": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "-p", "ui-kit-sncard", "ui-kit-sncard-mcp"]
    }
  }
}
```

### Windsurf / Claude Desktop / Codex / Antigravity

Добавьте запись в секцию `mcpServers` вашего клиента:

```json
{
  "mcpServers": {
    "ui-kit-sncard": {
      "command": "npx",
      "args": ["-y", "-p", "ui-kit-sncard", "ui-kit-sncard-mcp"]
    }
  }
}
```

### Запуск через Bun или из уже установленного пакета

Если `ui-kit-sncard` уже установлен в `node_modules` проекта (или используется Bun), можно запускать сервер без повторного скачивания:

::: code-group

```json [Bun (bunx)]
{
  "mcpServers": {
    "ui-kit-sncard": {
      "command": "bunx",
      "args": ["--package", "ui-kit-sncard", "ui-kit-sncard-mcp"]
    }
  }
}
```

```json [Локальный node_modules]
{
  "mcpServers": {
    "ui-kit-sncard": {
      "command": "node",
      "args": ["./node_modules/ui-kit-sncard/dist/mcp/server.mjs"]
    }
  }
}
```

:::

## Доступные MCP-инструменты (Tools)

| Инструмент          | Параметры                    | Описание                                                                                                               |
| ------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `list_components`   | `query?`, `category?`        | Список всех компонентов с категориями, описаниями и путями импорта                                                     |
| `get_component_api` | `name` (обяз.)               | Полное API компонента (`props`, `events`, `slots`, `exposed`, примеры кода и ссылка на документацию)                   |
| `search_icons`      | `query?`, `limit?`           | Поиск по 132 SVG-иконкам `ui-kit-sncard/icons` и карте соответствий `pi-* → SncIcon*`                                  |
| `list_guides`       | —                            | Список всех руководств (`installation`, `configuration`, `theming`, `passthrough`, `localization`, `migration`, `mcp`) |
| `get_guide`         | `slug` (обяз.)               | Полный Markdown-текст выбранного руководства                                                                           |
| `search_tokens`     | `query?`, `theme?`, `limit?` | Поиск семантических CSS-токенов `--snc-*` для светлой (`light`) и тёмной (`dark`) тем                                  |

## Доступные MCP-ресурсы (Resources)

| URI                          | Формат             | Содержимое                                                                                 |
| ---------------------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| `sncard://components`        | `application/json` | Каталог всех компонентов библиотеки                                                        |
| `sncard://components/{name}` | `text/markdown`    | Полное API и примеры для указанного компонента (например, `sncard://components/SncSelect`) |
| `sncard://icons`             | `application/json` | Все иконки и соответствия `pi-*` / Lucide                                                  |
| `sncard://guides/{slug}`     | `text/markdown`    | Текст руководства (например, `sncard://guides/migration`)                                  |

## Примеры запросов к ИИ-ассистенту

- «Покажи пропсы и слоты `SncSelect` из `ui-kit-sncard` и напиши пример с фильтрацией и `showClear`.»
- «Найди замену для `pi-trash` и `pi-angle-down` в `ui-kit-sncard/icons`.»
- «Какие CSS-токены `--snc-*` отвечают за фон и рамку выпадающего оверлея в тёмной теме?»
- «Помоги мигрировать форму с PrimeVue 4 (`Dropdown`, `MultiSelect`, `InputText`) на `ui-kit-sncard`.»

## Локальная проверка сервера

Проверить версию и ответ MCP-сервера вручную:

```bash
# Проверка версии бинарника
npx -y -p ui-kit-sncard ui-kit-sncard-mcp --version

# Проверка ответа initialize по stdio
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05"}}\n' | npx -y -p ui-kit-sncard ui-kit-sncard-mcp
```
