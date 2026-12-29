---
layout: home

hero:
  name: ui-kit-sncard
  text: UI-библиотека на Vue 3 с темой Aura
  tagline: Самостоятельная коллекция компонентов на Vue 3 + TypeScript + чистый CSS с закладкой под Dark Mode, RU-локалью и tree-shakable SVG-иконками Lucide.
  actions:
    - theme: brand
      text: Начать работу
      link: /guide/installation
    - theme: alt
      text: Каталог иконок
      link: /icons/
    - theme: alt
      text: Компоненты
      link: /components/autocomplete
    - theme: alt
      text: MCP Connect
      link: /guide/mcp

features:
  - title: Тема Aura 1-в-1 + Dark Mode
    details: Трёхуровневые CSS-переменные (--snc-*) в каскадных слоях @layer snc-ui-tokens, snc-ui без конфликтов с Tailwind и стилями приложения.
  - title: Совместимость с PrimeVue 4
    details: Привычные контракты v-model, severity, size, PassThrough (pt) и FilterMatchMode с префиксом Snc* для безопасной поэтапной миграции.
  - title: Tree-shakable SVG-иконки
    details: Подмодуль ui-kit-sncard/icons на базе Lucide SVG (MIT) без иконочных шрифтов и полная таблица миграции для 128 иконок pi-*.
  - title: RU-локализация из коробки
    details: Встроенная русская локаль активна по умолчанию с возможностью частичного переопределения без зависимости от vue-i18n.
---
