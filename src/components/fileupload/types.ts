import type { SncPassThrough } from '../../types/common'

export type SncFileUploadPassThroughSections =
  | 'root'
  | 'header'
  | 'content'
  | 'fileList'
  | 'file'
  | 'fileThumbnail'
  | 'fileInfo'
  | 'fileName'
  | 'fileSize'
  | 'fileActions'
  | 'empty'

export interface SncFileUploadSelectEvent {
  originalEvent: Event
  files: File[]
}

export interface SncFileUploadUploaderEvent {
  files: File[]
}

export interface SncFileUploadRemoveEvent {
  file: File
  files: File[]
}

export interface SncFileUploadProgressEvent {
  originalEvent: ProgressEvent
  progress: number
}

export interface SncFileUploadUploadEvent {
  xhr: XMLHttpRequest
  files: File[]
}

export interface SncFileUploadBeforeUploadEvent {
  xhr: XMLHttpRequest
  formData: FormData
}

export interface SncFileUploadProps {
  /** Режим отображения: компактная кнопка ('basic') или полная панель с drag-and-drop ('advanced'). */
  mode?: 'basic' | 'advanced'
  /** Имя поля FormData при отправке на сервер. */
  name?: string
  /** URL для автоматической XHR-загрузки (если customUpload=false). */
  url?: string
  /** Использовать пользовательский обработчик @uploader вместо встроенного XHR. */
  customUpload?: boolean
  /** Автоматически запускать загрузку сразу после выбора файлов. */
  auto?: boolean
  /** Разрешить выбор нескольких файлов. */
  multiple?: boolean
  /** Разрешённые MIME-типы или расширения (например, 'image/*,.pdf'). */
  accept?: string
  /** Максимальный размер одного файла в байтах. */
  maxFileSize?: number
  /** Максимальное количество выбранных файлов. */
  fileLimit?: number
  /** Передавать cookies/авторизацию в XHR-запросе. */
  withCredentials?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Показывать кнопку «Загрузить» в режиме advanced. */
  showUploadButton?: boolean
  /** Показывать кнопку «Отмена» в режиме advanced. */
  showCancelButton?: boolean
  /** Текст кнопки выбора файлов (по умолчанию из локали). */
  chooseLabel?: string
  /** Текст кнопки загрузки (по умолчанию из локали). */
  uploadLabel?: string
  /** Текст кнопки очистки (по умолчанию из локали). */
  cancelLabel?: string
  /** Сообщение при превышении maxFileSize ({0} — имя файла, {1} — лимит). */
  invalidFileSizeMessage?: string
  /** Сообщение при превышении fileLimit ({0} — лимит). */
  invalidFileLimitMessage?: string
  /** Сообщение при неподходящем типе файла ({0} — имя файла). */
  invalidFileTypeMessage?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncFileUploadPassThroughSections, SncFileUploadProps>
}
