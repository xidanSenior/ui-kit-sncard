<script setup lang="ts">
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  getISOWeek,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isToday,
  isValid,
  setHours,
  setMinutes,
  setSeconds,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths
} from 'date-fns'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconCalendar,
  SncIconChevronDown,
  SncIconChevronLeft,
  SncIconChevronRight,
  SncIconChevronUp,
  SncIconClose
} from '../../icons'
import SncButton from '../button/SncButton.vue'
import type {
  SncDatePickerModelValue,
  SncDatePickerMonthChangeEvent,
  SncDatePickerPassThroughSections,
  SncDatePickerProps,
  SncDatePickerYearChangeEvent
} from './types'

defineOptions({
  name: 'SncDatePicker'
})

const props = withDefaults(defineProps<SncDatePickerProps>(), {
  selectionMode: 'single',
  showTime: false,
  hourFormat: '24',
  showSeconds: false,
  timeOnly: false,
  stepHour: 1,
  stepMinute: 1,
  stepSecond: 1,
  view: 'date',
  showIcon: false,
  iconDisplay: 'button',
  showButtonBar: false,
  showClear: false,
  inline: false,
  manualInput: true,
  numberOfMonths: 1,
  showOtherMonths: true,
  selectOtherMonths: false,
  showWeek: false,
  appendTo: 'body',
  variant: 'outlined',
  invalid: false,
  disabled: false,
  readonly: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: SncDatePickerModelValue]
  'date-select': [value: Date]
  show: []
  hide: []
  'today-click': [date: Date]
  'clear-click': [event: MouseEvent]
  'month-change': [event: SncDatePickerMonthChangeEvent]
  'year-change': [event: SncDatePickerYearChangeEvent]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const locale = useSncLocale()

const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)

const overlayVisible = ref(false)
const focused = ref(false)
const currentView = ref<'date' | 'month' | 'year'>(props.view)
const hoveredDate = ref<Date | null>(null)
const manualText = ref<string | null>(null)

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const initialAnchor = getPrimaryDate(props.modelValue) ?? new Date(2026, 0, 1)
const viewMonth = ref(initialAnchor.getMonth())
const viewYear = ref(initialAnchor.getFullYear())
const currentHour = ref(initialAnchor.getHours())
const currentMinute = ref(initialAnchor.getMinutes())
const currentSecond = ref(initialAnchor.getSeconds())

onMounted(() => {
  if (!getPrimaryDate(props.modelValue)) {
    const now = new Date()
    viewMonth.value = now.getMonth()
    viewYear.value = now.getFullYear()
    currentHour.value = now.getHours()
    currentMinute.value = now.getMinutes()
    currentSecond.value = now.getSeconds()
  }
})

const { zIndex, allocate: allocateZIndex, release: releaseZIndex } = useZIndex('overlay')

const panelActive = computed(() => !props.inline && overlayVisible.value)

const { floatingStyles, update: updatePosition } = useOverlayPosition(rootRef, panelRef, {
  placement: 'bottom-start',
  offset: 4,
  enabled: panelActive
})

useClickOutside(
  panelRef,
  () => {
    hide()
  },
  { ignore: [rootRef], enabled: panelActive }
)

useEscapeStack(panelActive, (event) => {
  event.preventDefault()
  hide(true)
})

function getPrimaryDate(val: SncDatePickerModelValue): Date | null {
  if (!val) return null
  if (val instanceof Date) return isValid(val) ? val : null
  if (Array.isArray(val)) {
    const first = val.find((item): item is Date => item instanceof Date && isValid(item))
    return first ?? null
  }
  return null
}

watch(
  () => props.view,
  (next) => {
    currentView.value = next
  }
)

watch(
  () => props.modelValue,
  (val) => {
    const primary = getPrimaryDate(val)
    if (primary) {
      viewMonth.value = primary.getMonth()
      viewYear.value = primary.getFullYear()
      currentHour.value = primary.getHours()
      currentMinute.value = primary.getMinutes()
      currentSecond.value = primary.getSeconds()
    }
    if (!focused.value) {
      manualText.value = null
    }
  }
)

const effectiveDateFormat = computed(() => props.dateFormat ?? locale.value.dateFormat)
const firstDayOfWeek = computed<0 | 1 | 2 | 3 | 4 | 5 | 6>(() => {
  const day = locale.value.firstDayOfWeek ?? 1
  return (day >= 0 && day <= 6 ? day : 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6
})

const orderedWeekDays = computed(() => {
  const days = locale.value.dayNamesMin
  const start = firstDayOfWeek.value
  return [...days.slice(start), ...days.slice(0, start)]
})

const pad2 = (n: number): string => String(n).padStart(2, '0')

function formatTimePart(date: Date): string {
  const h = date.getHours()
  const m = pad2(date.getMinutes())
  const s = pad2(date.getSeconds())

  if (props.hourFormat === '12') {
    const period = h >= 12 ? locale.value.pm : locale.value.am
    const h12 = pad2(h % 12 || 12)
    return props.showSeconds ? `${h12}:${m}:${s} ${period}` : `${h12}:${m} ${period}`
  }

  return props.showSeconds ? `${pad2(h)}:${m}:${s}` : `${pad2(h)}:${m}`
}

function formatSingleDate(date: Date): string {
  if (!isValid(date)) return ''
  if (props.timeOnly) return formatTimePart(date)

  const formatStr = effectiveDateFormat.value
  let out = ''
  let i = 0
  while (i < formatStr.length) {
    if (formatStr.startsWith('dd', i)) {
      out += pad2(date.getDate())
      i += 2
    } else if (formatStr[i] === 'd') {
      out += String(date.getDate())
      i += 1
    } else if (formatStr.startsWith('MM', i)) {
      out += locale.value.monthNames[date.getMonth()] ?? ''
      i += 2
    } else if (formatStr[i] === 'M') {
      out += locale.value.monthNamesShort[date.getMonth()] ?? ''
      i += 1
    } else if (formatStr.startsWith('mm', i)) {
      out += pad2(date.getMonth() + 1)
      i += 2
    } else if (formatStr[i] === 'm') {
      out += String(date.getMonth() + 1)
      i += 1
    } else if (formatStr.startsWith('yy', i)) {
      out += String(date.getFullYear())
      i += 2
    } else if (formatStr[i] === 'y') {
      out += String(date.getFullYear()).slice(-2)
      i += 1
    } else {
      out += formatStr[i]
      i += 1
    }
  }

  if (props.showTime) {
    out += ` ${formatTimePart(date)}`
  }
  return out
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function parseTimeString(raw: string): { h: number; m: number; s: number } | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const amTokens = [locale.value.am, 'am'].filter(Boolean).map((t) => t.toLowerCase())
  const pmTokens = [locale.value.pm, 'pm'].filter(Boolean).map((t) => t.toLowerCase())

  let timeCore = trimmed
  let period: 'am' | 'pm' | null = null
  const lower = trimmed.toLowerCase()

  for (const token of pmTokens) {
    if (lower.endsWith(token)) {
      period = 'pm'
      timeCore = trimmed.slice(0, trimmed.length - token.length).trim()
      break
    }
  }
  if (!period) {
    for (const token of amTokens) {
      if (lower.endsWith(token)) {
        period = 'am'
        timeCore = trimmed.slice(0, trimmed.length - token.length).trim()
        break
      }
    }
  }

  const match = timeCore.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)
  if (!match) return null

  let h = Number(match[1])
  const m = Number(match[2])
  const s = match[3] ? Number(match[3]) : 0
  if (m > 59 || s > 59) return null

  if (period) {
    if (h < 1 || h > 12) return null
    if (period === 'pm' && h < 12) h += 12
    else if (period === 'am' && h === 12) h = 0
  } else if (h > 23) {
    return null
  }

  return { h, m, s }
}

function parseSingleDate(text: string): Date | null {
  const trimmed = text.trim()
  if (!trimmed) return null

  if (props.timeOnly) {
    const parsedTime = parseTimeString(trimmed)
    if (!parsedTime) return null
    const base = getPrimaryDate(props.modelValue) ?? new Date()
    return setSeconds(setMinutes(setHours(base, parsedTime.h), parsedTime.m), parsedTime.s)
  }

  const formatStr = effectiveDateFormat.value
  const tokenOrder: Array<'d' | 'm' | 'M' | 'MM' | 'y'> = []
  let regexStr = '^'
  let i = 0
  while (i < formatStr.length) {
    if (formatStr.startsWith('dd', i) || formatStr[i] === 'd') {
      tokenOrder.push('d')
      regexStr += '(\\d{1,2})'
      i += formatStr.startsWith('dd', i) ? 2 : 1
    } else if (formatStr.startsWith('MM', i)) {
      tokenOrder.push('MM')
      const alts = locale.value.monthNames.map(escapeRegex).join('|')
      regexStr += `(${alts})`
      i += 2
    } else if (formatStr[i] === 'M') {
      tokenOrder.push('M')
      const alts = locale.value.monthNamesShort.map(escapeRegex).join('|')
      regexStr += `(${alts})`
      i += 1
    } else if (formatStr.startsWith('mm', i) || formatStr[i] === 'm') {
      tokenOrder.push('m')
      regexStr += '(\\d{1,2})'
      i += formatStr.startsWith('mm', i) ? 2 : 1
    } else if (formatStr.startsWith('yy', i)) {
      tokenOrder.push('y')
      regexStr += '(\\d{4})'
      i += 2
    } else if (formatStr[i] === 'y') {
      tokenOrder.push('y')
      regexStr += '(\\d{2})'
      i += 1
    } else {
      regexStr += formatStr[i]?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') ?? ''
      i += 1
    }
  }
  regexStr += props.showTime ? '(?:\\s+(.+))?$' : '$'

  const match = trimmed.match(new RegExp(regexStr, 'i'))
  if (!match) return null

  let day = 1
  let month = 1
  let year = new Date().getFullYear()

  for (let idx = 0; idx < tokenOrder.length; idx++) {
    const token = tokenOrder[idx]
    const rawStr = match[idx + 1] ?? ''
    if (token === 'd') {
      day = Number(rawStr)
    } else if (token === 'm') {
      month = Number(rawStr)
    } else if (token === 'MM') {
      const found = locale.value.monthNames.findIndex(
        (name) => name.toLowerCase() === rawStr.toLowerCase()
      )
      if (found === -1) return null
      month = found + 1
    } else if (token === 'M') {
      const found = locale.value.monthNamesShort.findIndex(
        (name) => name.toLowerCase() === rawStr.toLowerCase()
      )
      if (found === -1) return null
      month = found + 1
    } else if (token === 'y') {
      const rawNum = Number(rawStr)
      year = rawNum < 100 ? 2000 + rawNum : rawNum
    }
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  let parsed = new Date(
    year,
    month - 1,
    day,
    currentHour.value,
    currentMinute.value,
    currentSecond.value
  )
  if (
    !isValid(parsed) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null
  }

  const timeTail = props.showTime ? match[tokenOrder.length + 1] : undefined
  if (props.showTime && timeTail) {
    const parsedTime = parseTimeString(timeTail)
    if (!parsedTime) return null
    parsed = setSeconds(setMinutes(setHours(parsed, parsedTime.h), parsedTime.m), parsedTime.s)
  }

  return parsed
}

const formattedValue = computed(() => {
  const val = props.modelValue
  if (!val) return ''

  if (props.selectionMode === 'single') {
    return val instanceof Date ? formatSingleDate(val) : ''
  }

  if (props.selectionMode === 'multiple' && Array.isArray(val)) {
    const validDates: Date[] = []
    for (const item of val) {
      if (item instanceof Date && isValid(item)) {
        validDates.push(item)
      }
    }
    return validDates.map((d) => formatSingleDate(d)).join(', ')
  }

  if (props.selectionMode === 'range' && Array.isArray(val)) {
    const [start, end] = val
    const startStr = start instanceof Date && isValid(start) ? formatSingleDate(start) : ''
    const endStr = end instanceof Date && isValid(end) ? formatSingleDate(end) : ''
    if (startStr && endStr) return `${startStr} - ${endStr}`
    return startStr
  }

  return ''
})

const displayValue = computed(() =>
  focused.value && manualText.value !== null ? manualText.value : formattedValue.value
)

const isFilled = computed(
  () => formattedValue.value.length > 0 || (manualText.value?.length ?? 0) > 0
)

interface CalendarDayCell {
  date: Date
  day: number
  otherMonth: boolean
  today: boolean
  disabled: boolean
  selected: boolean
  inRange: boolean
}

interface CalendarWeekRow {
  weekNumber: number
  days: CalendarDayCell[]
}

interface CalendarMonthData {
  month: number
  year: number
  monthName: string
  weeks: CalendarWeekRow[]
}

function isDateDisabled(date: Date): boolean {
  const d = startOfDay(date)
  if (props.minDate && isBefore(d, startOfDay(props.minDate))) return true
  if (props.maxDate && isAfter(d, startOfDay(props.maxDate))) return true
  if (props.disabledDays && props.disabledDays.includes(date.getDay())) return true
  if (props.disabledDates && props.disabledDates.some((item) => isSameDay(item, date))) return true
  return false
}

function isDateSelected(date: Date): boolean {
  const val = props.modelValue
  if (!val) return false
  if (props.selectionMode === 'single' && val instanceof Date) {
    return isSameDay(val, date)
  }
  if (Array.isArray(val)) {
    return val.some((item) => item instanceof Date && isSameDay(item, date))
  }
  return false
}

function isDateInRange(date: Date): boolean {
  if (props.selectionMode !== 'range' || !Array.isArray(props.modelValue)) return false
  const [start, end] = props.modelValue
  if (!(start instanceof Date) || !isValid(start)) return false
  const rangeEnd = end instanceof Date && isValid(end) ? end : hoveredDate.value
  if (!rangeEnd) return false

  const d = startOfDay(date)
  const a = startOfDay(start)
  const b = startOfDay(rangeEnd)
  const min = isBefore(a, b) ? a : b
  const max = isAfter(a, b) ? a : b
  return isAfter(d, min) && isBefore(d, max)
}

const months = computed<CalendarMonthData[]>(() => {
  const count = Math.max(1, props.numberOfMonths)
  const baseDate = new Date(viewYear.value, viewMonth.value, 1)
  const result: CalendarMonthData[] = []

  for (let m = 0; m < count; m++) {
    const current = addMonths(baseDate, m)
    const monthStart = startOfMonth(current)
    const monthEnd = endOfMonth(current)
    const gridStart = startOfWeek(monthStart, { weekStartsOn: firstDayOfWeek.value })
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: firstDayOfWeek.value })
    const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd })

    const weeks: CalendarWeekRow[] = []
    for (let i = 0; i < allDays.length; i += 7) {
      const slice = allDays.slice(i, i + 7)
      const firstInRow = slice[0] ?? current
      weeks.push({
        weekNumber: getISOWeek(firstInRow),
        days: slice.map((dayDate) => {
          const otherMonth = !isSameMonth(dayDate, current)
          return {
            date: dayDate,
            day: dayDate.getDate(),
            otherMonth,
            today: isMounted.value && isToday(dayDate),
            disabled: isDateDisabled(dayDate) || (otherMonth && !props.selectOtherMonths),
            selected: isDateSelected(dayDate),
            inRange: isDateInRange(dayDate)
          }
        })
      })
    }

    result.push({
      month: current.getMonth(),
      year: current.getFullYear(),
      monthName: locale.value.monthNames[current.getMonth()] ?? '',
      weeks
    })
  }

  return result
})

const decadeStart = computed(() => Math.floor(viewYear.value / 10) * 10)
const decadeYears = computed(() => Array.from({ length: 10 }, (_, idx) => decadeStart.value + idx))

const displayHour = computed(() => {
  if (props.hourFormat === '12') {
    return pad2(currentHour.value % 12 || 12)
  }
  return pad2(currentHour.value)
})

const isPm = computed(() => currentHour.value >= 12)

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

function applyTime(date: Date): Date {
  return setSeconds(
    setMinutes(setHours(new Date(date), currentHour.value), currentMinute.value),
    currentSecond.value
  )
}

function show(): void {
  if (props.inline || props.disabled || props.readonly || overlayVisible.value) return
  allocateZIndex()
  overlayVisible.value = true
  emit('show')
  void nextTick(updatePosition)
}

function hide(restoreFocus = false): void {
  if (!overlayVisible.value) return
  overlayVisible.value = false
  hoveredDate.value = null
  currentView.value = props.view
  releaseZIndex()
  emit('hide')
  if (restoreFocus) {
    inputRef.value?.focus({ preventScroll: true })
  }
}

function navigatePrev(): void {
  if (currentView.value === 'year') {
    viewYear.value -= 10
    emit('year-change', { month: viewMonth.value + 1, year: viewYear.value })
  } else if (currentView.value === 'month') {
    viewYear.value -= 1
    emit('year-change', { month: viewMonth.value + 1, year: viewYear.value })
  } else {
    const prev = subMonths(new Date(viewYear.value, viewMonth.value, 1), 1)
    viewMonth.value = prev.getMonth()
    viewYear.value = prev.getFullYear()
    emit('month-change', { month: viewMonth.value + 1, year: viewYear.value })
  }
}

function navigateNext(): void {
  if (currentView.value === 'year') {
    viewYear.value += 10
    emit('year-change', { month: viewMonth.value + 1, year: viewYear.value })
  } else if (currentView.value === 'month') {
    viewYear.value += 1
    emit('year-change', { month: viewMonth.value + 1, year: viewYear.value })
  } else {
    const next = addMonths(new Date(viewYear.value, viewMonth.value, 1), 1)
    viewMonth.value = next.getMonth()
    viewYear.value = next.getFullYear()
    emit('month-change', { month: viewMonth.value + 1, year: viewYear.value })
  }
}

function selectDay(cell: CalendarDayCell): void {
  if (props.disabled || props.readonly || cell.disabled) return
  const picked = props.showTime ? applyTime(cell.date) : startOfDay(cell.date)

  if (props.selectionMode === 'single') {
    emit('update:modelValue', picked)
    emit('date-select', picked)
    if (!props.showTime && !props.inline) {
      hide(true)
    }
    return
  }

  if (props.selectionMode === 'multiple') {
    const current: Date[] = []
    if (Array.isArray(props.modelValue)) {
      for (const item of props.modelValue) {
        if (item instanceof Date && isValid(item)) {
          current.push(item)
        }
      }
    }
    const existingIdx = current.findIndex((d) => isSameDay(d, picked))
    const next =
      existingIdx >= 0 ? current.filter((_, idx) => idx !== existingIdx) : [...current, picked]
    emit('update:modelValue', next)
    emit('date-select', picked)
    return
  }

  if (props.selectionMode === 'range') {
    const current = Array.isArray(props.modelValue) ? props.modelValue : []
    const [start, end] = current
    if (!(start instanceof Date) || (start instanceof Date && end instanceof Date)) {
      emit('update:modelValue', [picked, null])
    } else if (isBefore(picked, start)) {
      emit('update:modelValue', [picked, start])
      if (!props.showTime && !props.inline) hide(true)
    } else {
      emit('update:modelValue', [start, picked])
      if (!props.showTime && !props.inline) hide(true)
    }
    emit('date-select', picked)
  }
}

function selectMonth(monthIndex: number): void {
  viewMonth.value = monthIndex
  if (props.view === 'month') {
    const picked = new Date(viewYear.value, monthIndex, 1)
    emit('update:modelValue', picked)
    emit('date-select', picked)
    if (!props.inline) hide(true)
  } else {
    currentView.value = 'date'
    emit('month-change', { month: monthIndex + 1, year: viewYear.value })
  }
}

function selectYear(year: number): void {
  viewYear.value = year
  if (props.view === 'year') {
    const picked = new Date(year, 0, 1)
    emit('update:modelValue', picked)
    emit('date-select', picked)
    if (!props.inline) hide(true)
  } else {
    currentView.value = 'month'
    emit('year-change', { month: viewMonth.value + 1, year })
  }
}

function updateTime(nextH: number, nextM: number, nextS: number): void {
  currentHour.value = ((nextH % 24) + 24) % 24
  currentMinute.value = ((nextM % 60) + 60) % 60
  currentSecond.value = ((nextS % 60) + 60) % 60

  if (props.selectionMode === 'single') {
    const base = getPrimaryDate(props.modelValue) ?? new Date(viewYear.value, viewMonth.value, 1)
    emit('update:modelValue', applyTime(base))
    return
  }

  if (Array.isArray(props.modelValue) && props.modelValue.length > 0) {
    const next = [...props.modelValue]
    for (let idx = next.length - 1; idx >= 0; idx--) {
      const item = next[idx]
      if (item instanceof Date && isValid(item)) {
        next[idx] = applyTime(item)
        emit('update:modelValue', next)
        return
      }
    }
  }
}

function toggleAmPm(): void {
  updateTime(currentHour.value + 12, currentMinute.value, currentSecond.value)
}

function onTodayClick(): void {
  const now = new Date()
  if (isDateDisabled(now)) return
  viewMonth.value = now.getMonth()
  viewYear.value = now.getFullYear()
  const val = props.showTime || props.timeOnly ? now : startOfDay(now)
  emit('today-click', val)
  if (props.selectionMode === 'single') {
    emit('update:modelValue', val)
    if (!props.inline && !props.showTime) hide(true)
  }
}

function onClearClick(event: MouseEvent): void {
  event.stopPropagation()
  manualText.value = null
  emit('update:modelValue', null)
  emit('clear-click', event)
}

function onInput(event: Event): void {
  if (!props.manualInput) return
  const text = (event.target as HTMLInputElement).value
  manualText.value = text
  if (text.trim() === '') {
    emit('update:modelValue', null)
    return
  }

  if (props.selectionMode === 'single') {
    const parsed = parseSingleDate(text)
    if (parsed && !isDateDisabled(parsed)) {
      emit('update:modelValue', parsed)
    }
    return
  }

  if (props.selectionMode === 'range') {
    const parts = text.split(/\s+-\s+/)
    if (parts.length > 2) return
    const startRaw = parts[0]?.trim() ?? ''
    const endRaw = parts[1]?.trim() ?? ''
    const startDate = parseSingleDate(startRaw)
    if (!startDate || isDateDisabled(startDate)) return

    if (!endRaw) {
      emit('update:modelValue', [startDate, null])
      return
    }

    const endDate = parseSingleDate(endRaw)
    if (!endDate || isDateDisabled(endDate)) return

    const range: [Date, Date] = isBefore(endDate, startDate)
      ? [endDate, startDate]
      : [startDate, endDate]
    emit('update:modelValue', range)
    return
  }

  if (props.selectionMode === 'multiple') {
    const parts = text
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
    if (parts.length === 0) return

    const parsedDates: Date[] = []
    for (const part of parts) {
      const parsed = parseSingleDate(part)
      if (!parsed || isDateDisabled(parsed)) return
      parsedDates.push(parsed)
    }
    emit('update:modelValue', parsedDates)
  }
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  manualText.value = formattedValue.value
  if (!props.showIcon || props.iconDisplay === 'input') {
    show()
  }
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  manualText.value = null
  emit('blur', event)
}

const { pt } = usePassThrough<SncDatePickerPassThroughSections, SncDatePickerProps>('datepicker', {
  props,
  pt: () => props.pt,
  state: () => ({ focused: focused.value, overlayVisible: overlayVisible.value })
})

const rootClasses = computed(() => [
  'snc-datepicker',
  'snc-inputwrapper',
  {
    'snc-datepicker-inline': props.inline,
    'snc-datepicker-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-datepicker-has-icon-button': props.showIcon && props.iconDisplay === 'button',
    'snc-datepicker-has-icon-input': props.showIcon && props.iconDisplay === 'input',
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value || overlayVisible.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled
  }
])

function focus(): void {
  inputRef.value?.focus()
}

defineExpose({
  show,
  hide,
  focus
})
</script>

<template>
  <span ref="rootRef" v-bind="pt('root', { class: rootClasses })">
    <template v-if="!inline">
      <input
        :id="inputId"
        ref="inputRef"
        type="text"
        role="combobox"
        :name="name"
        :value="displayValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly || !manualInput"
        :aria-expanded="overlayVisible"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        autocomplete="off"
        v-bind="
          pt('input', {
            class: [
              'snc-inputtext',
              'snc-datepicker-input',
              {
                'snc-filled': isFilled,
                'snc-variant-filled': variant === 'filled',
                'snc-invalid': invalid,
                'snc-inputtext-sm': size === 'small',
                'snc-inputtext-lg': size === 'large'
              }
            ]
          })
        "
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @click="!showIcon && show()"
      />

      <button
        v-if="showClear && isFilled && !disabled && !readonly"
        type="button"
        class="snc-datepicker-clear-button"
        :aria-label="locale.clear"
        @click="onClearClick"
      >
        <SncIcon
          :icon="SncIconClose"
          v-bind="pt('clearIcon', { class: 'snc-datepicker-clear-icon' })"
        />
      </button>

      <button
        v-if="showIcon"
        type="button"
        :disabled="disabled"
        :aria-label="locale.chooseDate"
        v-bind="
          pt('dropdown', {
            class:
              iconDisplay === 'input'
                ? 'snc-datepicker-input-icon-button'
                : 'snc-datepicker-dropdown'
          })
        "
        @click="overlayVisible ? hide(false) : show()"
      >
        <slot name="inputicon">
          <SncIcon :icon="icon ?? SncIconCalendar" />
        </slot>
      </button>
    </template>

    <Teleport :to="teleportTarget" :disabled="inline || teleportDisabled">
      <Transition :name="inline ? undefined : 'snc-popover'">
        <div
          v-if="inline || overlayVisible"
          ref="panelRef"
          role="dialog"
          :aria-label="locale.chooseDate"
          v-bind="
            pt('panel', {
              class: ['snc-datepicker-panel', { 'snc-datepicker-panel-inline': inline }],
              style: inline ? undefined : { ...floatingStyles, zIndex }
            })
          "
          @mousedown.prevent
        >
          <slot name="header" />

          <div v-if="!timeOnly" class="snc-datepicker-calendar-container">
            <template v-if="currentView === 'date'">
              <div
                v-for="(monthData, mIdx) in months"
                :key="`${monthData.year}-${monthData.month}`"
                class="snc-datepicker-calendar"
              >
                <div v-bind="pt('header', { class: 'snc-datepicker-header' })">
                  <button
                    v-if="mIdx === 0"
                    type="button"
                    class="snc-datepicker-nav-button"
                    :aria-label="locale.prevMonth"
                    @click="navigatePrev"
                  >
                    <SncIcon :icon="SncIconChevronLeft" />
                  </button>
                  <span v-else class="snc-datepicker-nav-spacer" />

                  <div v-bind="pt('title', { class: 'snc-datepicker-title' })">
                    <button
                      type="button"
                      class="snc-datepicker-select-month"
                      :aria-label="locale.chooseMonth"
                      @click="currentView = 'month'"
                    >
                      {{ monthData.monthName }}
                    </button>
                    <button
                      type="button"
                      class="snc-datepicker-select-year"
                      :aria-label="locale.chooseYear"
                      @click="currentView = 'year'"
                    >
                      {{ monthData.year }}
                    </button>
                  </div>

                  <button
                    v-if="mIdx === months.length - 1"
                    type="button"
                    class="snc-datepicker-nav-button"
                    :aria-label="locale.nextMonth"
                    @click="navigateNext"
                  >
                    <SncIcon :icon="SncIconChevronRight" />
                  </button>
                  <span v-else class="snc-datepicker-nav-spacer" />
                </div>

                <table v-bind="pt('table', { class: 'snc-datepicker-day-view' })" role="grid">
                  <thead>
                    <tr>
                      <th v-if="showWeek" class="snc-datepicker-weekheader">
                        {{ locale.weekHeader }}
                      </th>
                      <th
                        v-for="dayLabel in orderedWeekDays"
                        :key="dayLabel"
                        scope="col"
                        class="snc-datepicker-weekday-cell"
                      >
                        <span class="snc-datepicker-weekday">{{ dayLabel }}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(week, wIdx) in monthData.weeks" :key="wIdx">
                      <td v-if="showWeek" class="snc-datepicker-weeknumber">
                        <span>{{ week.weekNumber }}</span>
                      </td>
                      <td
                        v-for="cell in week.days"
                        :key="cell.date.getTime()"
                        class="snc-datepicker-day-cell"
                      >
                        <button
                          v-if="!cell.otherMonth || showOtherMonths"
                          type="button"
                          :disabled="cell.disabled"
                          :aria-selected="cell.selected ? 'true' : 'false'"
                          v-bind="
                            pt('day', {
                              class: [
                                'snc-datepicker-day',
                                {
                                  'snc-datepicker-day-other-month': cell.otherMonth,
                                  'snc-datepicker-day-today': cell.today,
                                  'snc-datepicker-day-selected': cell.selected,
                                  'snc-datepicker-day-in-range': cell.inRange,
                                  'snc-disabled': cell.disabled
                                }
                              ]
                            })
                          "
                          @click="selectDay(cell)"
                          @mouseenter="hoveredDate = cell.date"
                        >
                          <slot name="date" :date="cell">{{ cell.day }}</slot>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>

            <div v-else-if="currentView === 'month'" class="snc-datepicker-calendar">
              <div v-bind="pt('header', { class: 'snc-datepicker-header' })">
                <button
                  type="button"
                  class="snc-datepicker-nav-button"
                  :aria-label="locale.prevYear"
                  @click="navigatePrev"
                >
                  <SncIcon :icon="SncIconChevronLeft" />
                </button>
                <div v-bind="pt('title', { class: 'snc-datepicker-title' })">
                  <button
                    type="button"
                    class="snc-datepicker-select-year"
                    @click="currentView = 'year'"
                  >
                    {{ viewYear }}
                  </button>
                </div>
                <button
                  type="button"
                  class="snc-datepicker-nav-button"
                  :aria-label="locale.nextYear"
                  @click="navigateNext"
                >
                  <SncIcon :icon="SncIconChevronRight" />
                </button>
              </div>
              <div v-bind="pt('monthPicker', { class: 'snc-datepicker-month-view' })">
                <button
                  v-for="(mLabel, mIdx) in locale.monthNamesShort"
                  :key="mLabel"
                  type="button"
                  :class="[
                    'snc-datepicker-month',
                    { 'snc-datepicker-month-selected': mIdx === viewMonth }
                  ]"
                  @click="selectMonth(mIdx)"
                >
                  {{ mLabel }}
                </button>
              </div>
            </div>

            <div v-else class="snc-datepicker-calendar">
              <div v-bind="pt('header', { class: 'snc-datepicker-header' })">
                <button
                  type="button"
                  class="snc-datepicker-nav-button"
                  :aria-label="locale.prevDecade"
                  @click="navigatePrev"
                >
                  <SncIcon :icon="SncIconChevronLeft" />
                </button>
                <div v-bind="pt('title', { class: 'snc-datepicker-title' })">
                  <span class="snc-datepicker-decade">
                    {{ decadeStart }} - {{ decadeStart + 9 }}
                  </span>
                </div>
                <button
                  type="button"
                  class="snc-datepicker-nav-button"
                  :aria-label="locale.nextDecade"
                  @click="navigateNext"
                >
                  <SncIcon :icon="SncIconChevronRight" />
                </button>
              </div>
              <div v-bind="pt('yearPicker', { class: 'snc-datepicker-year-view' })">
                <button
                  v-for="yr in decadeYears"
                  :key="yr"
                  type="button"
                  :class="[
                    'snc-datepicker-year',
                    { 'snc-datepicker-year-selected': yr === viewYear }
                  ]"
                  @click="selectYear(yr)"
                >
                  {{ yr }}
                </button>
              </div>
            </div>
          </div>

          <div
            v-if="showTime || timeOnly"
            v-bind="pt('timePicker', { class: 'snc-datepicker-time-picker' })"
          >
            <div class="snc-datepicker-time-unit">
              <button
                type="button"
                class="snc-datepicker-nav-button"
                :aria-label="locale.nextHour"
                @click="updateTime(currentHour + stepHour, currentMinute, currentSecond)"
              >
                <SncIcon :icon="SncIconChevronUp" />
              </button>
              <span class="snc-datepicker-time-value">{{ displayHour }}</span>
              <button
                type="button"
                class="snc-datepicker-nav-button"
                :aria-label="locale.prevHour"
                @click="updateTime(currentHour - stepHour, currentMinute, currentSecond)"
              >
                <SncIcon :icon="SncIconChevronDown" />
              </button>
            </div>

            <span class="snc-datepicker-time-separator">:</span>

            <div class="snc-datepicker-time-unit">
              <button
                type="button"
                class="snc-datepicker-nav-button"
                :aria-label="locale.nextMinute"
                @click="updateTime(currentHour, currentMinute + stepMinute, currentSecond)"
              >
                <SncIcon :icon="SncIconChevronUp" />
              </button>
              <span class="snc-datepicker-time-value">{{ pad2(currentMinute) }}</span>
              <button
                type="button"
                class="snc-datepicker-nav-button"
                :aria-label="locale.prevMinute"
                @click="updateTime(currentHour, currentMinute - stepMinute, currentSecond)"
              >
                <SncIcon :icon="SncIconChevronDown" />
              </button>
            </div>

            <template v-if="showSeconds">
              <span class="snc-datepicker-time-separator">:</span>
              <div class="snc-datepicker-time-unit">
                <button
                  type="button"
                  class="snc-datepicker-nav-button"
                  :aria-label="locale.nextSecond"
                  @click="updateTime(currentHour, currentMinute, currentSecond + stepSecond)"
                >
                  <SncIcon :icon="SncIconChevronUp" />
                </button>
                <span class="snc-datepicker-time-value">{{ pad2(currentSecond) }}</span>
                <button
                  type="button"
                  class="snc-datepicker-nav-button"
                  :aria-label="locale.prevSecond"
                  @click="updateTime(currentHour, currentMinute, currentSecond - stepSecond)"
                >
                  <SncIcon :icon="SncIconChevronDown" />
                </button>
              </div>
            </template>

            <div v-if="hourFormat === '12'" class="snc-datepicker-time-unit">
              <button type="button" class="snc-datepicker-ampm-button" @click="toggleAmPm">
                {{ isPm ? locale.pm : locale.am }}
              </button>
            </div>
          </div>

          <div v-if="showButtonBar" v-bind="pt('buttonbar', { class: 'snc-datepicker-buttonbar' })">
            <SncButton
              :label="locale.today"
              severity="secondary"
              text
              size="small"
              @click="onTodayClick"
            />
            <SncButton
              :label="locale.clear"
              severity="secondary"
              text
              size="small"
              @click="onClearClick"
            />
          </div>

          <slot name="footer" />
        </div>
      </Transition>
    </Teleport>
  </span>
</template>
