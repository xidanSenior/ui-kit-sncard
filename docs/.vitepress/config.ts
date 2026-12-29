import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, postcssIsolateStyles } from 'vitepress'

const configDir = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(configDir, '../..')

export default defineConfig({
  lang: 'ru-RU',
  title: 'ui-kit-sncard',
  description:
    'Библиотека UI-компонентов на Vue 3 + TypeScript с темой Aura, закладкой под Dark Mode и SVG-иконками Lucide',
  base: '/ui-kit-sncard/',
  lastUpdated: true,
  cleanUrls: true,
  vite: {
    css: {
      postcss: {
        plugins: [
          postcssIsolateStyles({
            includeFiles: [/vp-doc\.css/]
          })
        ]
      }
    },
    resolve: {
      alias: {
        '@': resolve(rootDir, 'src'),
        'ui-kit-sncard/icons': resolve(rootDir, 'src/icons/index.ts'),
        'ui-kit-sncard/style.css': resolve(rootDir, 'src/styles/index.css'),
        'ui-kit-sncard/tokens.css': resolve(rootDir, 'src/styles/tokens.css'),
        'ui-kit-sncard': resolve(rootDir, 'src/index.ts')
      }
    }
  },
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: 'Поиск',
            buttonAriaLabel: 'Поиск по документации'
          },
          modal: {
            noResultsText: 'Ничего не найдено по запросу',
            resetButtonTitle: 'Сбросить поиск',
            footer: {
              selectText: 'выбрать',
              navigateText: 'перемещаться',
              closeText: 'закрыть'
            }
          }
        }
      }
    },
    nav: [
      { text: 'Документация', link: '/guide/installation' },
      { text: 'Иконки', link: '/icons/' },
      { text: 'MCP', link: '/guide/mcp' }
    ],
    // Единый сквозной сайдбар (руководство + иконки + компоненты) без разбивки на отдельные разделы
    sidebar: [
      {
        text: 'Начало работы',
        collapsed: false,
        items: [
          { text: 'Установка', link: '/guide/installation' },
          { text: 'Конфигурация SncUI', link: '/guide/configuration' },
          { text: 'Токены и Dark Mode', link: '/guide/theming' },
          { text: 'PassThrough (pt)', link: '/guide/passthrough' },
          { text: 'Локализация', link: '/guide/localization' },
          { text: 'Миграция с PrimeVue 4', link: '/guide/migration' },
          { text: 'Подключение MCP', link: '/guide/mcp' }
        ]
      },
      {
        text: 'Обзор и иконки',
        collapsed: false,
        items: [
          { text: 'Каталог компонентов', link: '/components/' },
          { text: 'Иконки и таблица pi-*', link: '/icons/' }
        ]
      },
      {
        text: 'Form',
        collapsed: false,
        items: [
          { text: 'SncAutoComplete', link: '/components/autocomplete' },
          { text: 'SncCheckbox', link: '/components/checkbox' },
          { text: 'SncDatePicker', link: '/components/datepicker' },
          { text: 'SncFloatLabel', link: '/components/floatlabel' },
          { text: 'SncIconField / InputIcon', link: '/components/iconfield' },
          { text: 'SncInputGroup / Addon', link: '/components/inputgroup' },
          { text: 'SncInputMask', link: '/components/inputmask' },
          { text: 'SncInputNumber', link: '/components/inputnumber' },
          { text: 'SncInputText', link: '/components/inputtext' },
          { text: 'SncKnob', link: '/components/knob' },
          { text: 'SncListbox', link: '/components/listbox' },
          { text: 'SncMultiSelect', link: '/components/multiselect' },
          { text: 'SncPassword', link: '/components/password' },
          { text: 'SncRadioButton', link: '/components/radiobutton' },
          { text: 'SncSelect', link: '/components/select' },
          { text: 'SncSelectButton', link: '/components/selectbutton' },
          { text: 'SncTextarea', link: '/components/textarea' },
          { text: 'SncToggleButton', link: '/components/togglebutton' },
          { text: 'SncToggleSwitch', link: '/components/toggleswitch' },
          { text: 'SncTreeSelect', link: '/components/treeselect' }
        ]
      },
      {
        text: 'Button',
        collapsed: false,
        items: [
          { text: 'SncButton', link: '/components/button' },
          { text: 'SncButtonGroup', link: '/components/buttongroup' },
          { text: 'SncSplitButton', link: '/components/splitbutton' }
        ]
      },
      {
        text: 'Data',
        collapsed: false,
        items: [
          { text: 'SncDataTable', link: '/components/datatable' },
          { text: 'SncDataView', link: '/components/dataview' },
          { text: 'SncPaginator', link: '/components/paginator' },
          { text: 'SncTree', link: '/components/tree' },
          { text: 'SncTreeTable', link: '/components/treetable' }
        ]
      },
      {
        text: 'Panel',
        collapsed: false,
        items: [
          { text: 'SncAccordion', link: '/components/accordion' },
          { text: 'SncCard', link: '/components/card' },
          { text: 'SncDivider', link: '/components/divider' },
          { text: 'SncFieldset', link: '/components/fieldset' },
          { text: 'SncPanel', link: '/components/panel' },
          { text: 'SncStepper', link: '/components/stepper' },
          { text: 'SncTabs', link: '/components/tabs' },
          { text: 'SncToolbar', link: '/components/toolbar' }
        ]
      },
      {
        text: 'Menu',
        collapsed: false,
        items: [
          { text: 'SncBreadcrumb', link: '/components/breadcrumb' },
          { text: 'SncMenu', link: '/components/menu' },
          { text: 'SncMenubar', link: '/components/menubar' },
          { text: 'SncTabMenu', link: '/components/tabmenu' }
        ]
      },
      {
        text: 'Overlay',
        collapsed: false,
        items: [
          { text: 'SncConfirmDialog', link: '/components/confirmdialog' },
          { text: 'SncConfirmPopup', link: '/components/confirmpopup' },
          { text: 'SncDialog', link: '/components/dialog' },
          { text: 'SncDrawer', link: '/components/drawer' },
          { text: 'SncPopover', link: '/components/popover' }
        ]
      },
      {
        text: 'File',
        collapsed: false,
        items: [{ text: 'SncFileUpload', link: '/components/fileupload' }]
      },
      {
        text: 'Chart',
        collapsed: false,
        items: [{ text: 'SncChart', link: '/components/chart' }]
      },
      {
        text: 'Media',
        collapsed: false,
        items: [{ text: 'SncCarousel', link: '/components/carousel' }]
      },
      {
        text: 'Messages',
        collapsed: false,
        items: [
          { text: 'SncMessage / InlineMessage', link: '/components/message' },
          { text: 'SncToast', link: '/components/toast' }
        ]
      },
      {
        text: 'Directives',
        collapsed: false,
        items: [
          { text: 'v-snc-ripple', link: '/components/ripple' },
          { text: 'v-snc-tooltip', link: '/components/tooltip' }
        ]
      },
      {
        text: 'Misc',
        collapsed: false,
        items: [
          { text: 'SncAvatar', link: '/components/avatar' },
          { text: 'SncBadge', link: '/components/badge' },
          { text: 'SncIcon', link: '/components/icon' },
          { text: 'SncProgressBar', link: '/components/progressbar' },
          { text: 'SncProgressSpinner', link: '/components/progressspinner' },
          { text: 'SncSkeleton', link: '/components/skeleton' },
          { text: 'SncTag', link: '/components/tag' }
        ]
      }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/xidanSenior/ui-kit-sncard' }],
    outline: {
      level: [2, 3],
      label: 'На этой странице'
    },
    docFooter: {
      prev: 'Предыдущая страница',
      next: 'Следующая страница'
    },
    darkModeSwitchLabel: 'Тема оформления',
    sidebarMenuLabel: 'Меню',
    returnToTopLabel: 'Наверх'
  }
})
