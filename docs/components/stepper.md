<script setup lang="ts">
import { ref } from 'vue'
import { SncButton, SncStep, SncStepList, SncStepPanel, SncStepPanels, SncStepper } from 'ui-kit-sncard'

const step = ref('1')
const linearStep = ref('1')

const playgroundControls = [
  { name: 'linear', label: 'linear', type: 'boolean' as const, default: false }
]

const basicCode = `<SncStepper v-model:value="step">
  <SncStepList>
    <SncStep value="1">Профиль</SncStep>
    <SncStep value="2">Параметры</SncStep>
    <SncStep value="3">Подтверждение</SncStep>
  </SncStepList>
  <SncStepPanels>
    <SncStepPanel v-slot="{ activateCallback }" value="1">
      <p>Шаг 1: заполните данные профиля.</p>
      <SncButton label="Далее" @click="activateCallback('2')" />
    </SncStepPanel>
    <SncStepPanel v-slot="{ activateCallback }" value="2">
      <p>Шаг 2: выберите параметры.</p>
      <SncButton label="Назад" severity="secondary" @click="activateCallback('1')" />
      <SncButton label="Далее" @click="activateCallback('3')" />
    </SncStepPanel>
    <SncStepPanel v-slot="{ activateCallback }" value="3">
      <p>Готово к отправке!</p>
      <SncButton label="Назад" severity="secondary" @click="activateCallback('2')" />
    </SncStepPanel>
  </SncStepPanels>
</SncStepper>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер пошагового мастера.' }
]

const cssTokens = [
  { name: '--snc-stepper-step-number-active-background', defaultValue: 'var(--snc-primary-color)', description: 'Фон кружка активного/пройденного шага.' },
  { name: '--snc-stepper-separator-active-background', defaultValue: 'var(--snc-primary-color)', description: 'Цвет соединительной линии пройденного шага.' }
]
</script>

# SncStepper

Пошаговый мастер (`SncStepper`, `SncStepList`, `SncStep`, `SncStepPanels`, `SncStepPanel`) с поддержкой линейного (`linear`) и свободного переключения шагов.

## Импорт

```ts
import { SncStepper, SncStepList, SncStep, SncStepPanels, SncStepPanel } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncStepper" :controls="playgroundControls">
  <template #default="{ values }">
    <SncStepper v-model:value="step" :linear="Boolean(values.linear)" style="width: 100%">
      <SncStepList>
        <SncStep value="1">Профиль</SncStep>
        <SncStep value="2">Параметры</SncStep>
        <SncStep value="3">Подтверждение</SncStep>
      </SncStepList>
      <SncStepPanels>
        <SncStepPanel v-slot="{ activateCallback }" value="1">
          <p style="margin: 0 0 0.75rem">Шаг 1: введите контактные данные.</p>
          <SncButton label="Далее" size="small" @click="activateCallback('2')" />
        </SncStepPanel>
        <SncStepPanel v-slot="{ activateCallback }" value="2">
          <p style="margin: 0 0 0.75rem">Шаг 2: настройте доступы.</p>
          <div style="display: flex; gap: 0.5rem">
            <SncButton label="Назад" severity="secondary" size="small" @click="activateCallback('1')" />
            <SncButton label="Далее" size="small" @click="activateCallback('3')" />
          </div>
        </SncStepPanel>
        <SncStepPanel v-slot="{ activateCallback }" value="3">
          <p style="margin: 0 0 0.75rem">Шаг 3: проверьте данные и подтвердите.</p>
          <SncButton label="Назад" severity="secondary" size="small" @click="activateCallback('2')" />
        </SncStepPanel>
      </SncStepPanels>
    </SncStepper>
  </template>
</SncPlayground>

## Примеры

### Линейный режим (`linear`)

<Demo title="Linear" :code="basicCode">
  <SncStepper v-model:value="linearStep" linear style="width: 100%">
    <SncStepList>
      <SncStep value="1">Данные</SncStep>
      <SncStep value="2">Проверка</SncStep>
      <SncStep value="3">Готово</SncStep>
    </SncStepList>
    <SncStepPanels>
      <SncStepPanel v-slot="{ activateCallback }" value="1">
        <SncButton label="Перейти к проверке" size="small" @click="activateCallback('2')" />
      </SncStepPanel>
      <SncStepPanel v-slot="{ activateCallback }" value="2">
        <div style="display: flex; gap: 0.5rem">
          <SncButton label="Назад" severity="secondary" size="small" @click="activateCallback('1')" />
          <SncButton label="Завершить" size="small" @click="activateCallback('3')" />
        </div>
      </SncStepPanel>
      <SncStepPanel v-slot="{ activateCallback }" value="3">
        <SncButton label="Начать заново" severity="secondary" size="small" @click="activateCallback('1')" />
      </SncStepPanel>
    </SncStepPanels>
  </SncStepper>
</Demo>

## API

<ApiTable component="SncStepper" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Шаги маркируются `aria-current="step"` и связаны с панелями через `aria-controls` / `aria-labelledby`.
- В режиме `linear` кнопки заголовков отключены атрибутом `disabled`, переходы управляются через `activateCallback`.
