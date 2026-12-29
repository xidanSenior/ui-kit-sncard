<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIconClose, SncIconCloudUpload, SncIconPlus, SncIconUpload } from '../../icons'
import { sanitizeUrl } from '../../utils/security'
import SncButton from '../button/SncButton.vue'
import SncMessage from '../message/SncMessage.vue'
import SncProgressBar from '../progressbar/SncProgressBar.vue'
import SncTag from '../tag/SncTag.vue'
import type {
  SncFileUploadBeforeUploadEvent,
  SncFileUploadPassThroughSections,
  SncFileUploadProgressEvent,
  SncFileUploadProps,
  SncFileUploadRemoveEvent,
  SncFileUploadSelectEvent,
  SncFileUploadUploaderEvent,
  SncFileUploadUploadEvent
} from './types'

defineOptions({
  name: 'SncFileUpload'
})

const props = withDefaults(defineProps<SncFileUploadProps>(), {
  mode: 'advanced',
  customUpload: false,
  auto: false,
  multiple: false,
  withCredentials: false,
  disabled: false,
  showUploadButton: true,
  showCancelButton: true
})

const emit = defineEmits<{
  select: [event: SncFileUploadSelectEvent]
  uploader: [event: SncFileUploadUploaderEvent]
  upload: [event: SncFileUploadUploadEvent]
  'before-upload': [event: SncFileUploadBeforeUploadEvent]
  progress: [event: SncFileUploadProgressEvent]
  error: [event: SncFileUploadUploadEvent]
  remove: [event: SncFileUploadRemoveEvent]
  'remove-uploaded-file': [event: SncFileUploadRemoveEvent]
  clear: []
}>()

const locale = useSncLocale()

const fileInputRef = ref<HTMLInputElement | null>(null)
const files = ref<File[]>([])
const uploadedFiles = ref<File[]>([])
const messages = ref<string[]>([])
const progress = ref(0)
const dragging = ref(false)
const uploading = ref(false)
const previewUrls = new Map<File, string>()
const activeXhrs = new Set<XMLHttpRequest>()
let isUnmounted = false

const resolvedChooseLabel = computed(() => props.chooseLabel ?? locale.value.choose)
const resolvedUploadLabel = computed(() => props.uploadLabel ?? locale.value.upload)
const resolvedCancelLabel = computed(() => props.cancelLabel ?? locale.value.cancel)

const filePreviewMap = computed(() => {
  const map = new Map<File, string>()
  for (const file of files.value) {
    const url = getPreviewUrl(file)
    if (url) map.set(file, url)
  }
  return map
})

const hasFiles = computed(() => files.value.length > 0)
const hasUploadedFiles = computed(() => uploadedFiles.value.length > 0)

function formatSize(bytes: number): string {
  const k = 1024
  const sizes = locale.value.fileSizeTypes
  if (bytes === 0) return `0 ${sizes[0] ?? 'Б'}`
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
  const value = parseFloat((bytes / Math.pow(k, i)).toFixed(2))
  return `${value} ${sizes[i] ?? 'Б'}`
}

function isImage(file: File): boolean {
  return /^image\//.test(file.type)
}

function getPreviewUrl(file: File): string | undefined {
  if (!isImage(file) || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return undefined
  }
  let url = previewUrls.get(file)
  if (!url) {
    url = URL.createObjectURL(file)
    previewUrls.set(file, url)
  }
  return url
}

function revokePreview(file: File): void {
  const url = previewUrls.get(file)
  if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url)
    previewUrls.delete(file)
  }
}

function revokeAllPreviews(): void {
  for (const file of Array.from(previewUrls.keys())) {
    revokePreview(file)
  }
}

function isFileTypeValid(file: File): boolean {
  if (!props.accept) return true
  const accepted = props.accept
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  if (accepted.length === 0) return true

  const fileName = file.name.toLowerCase()
  const mime = file.type.toLowerCase()

  return accepted.some((rule) => {
    if (rule.startsWith('.')) {
      return fileName.endsWith(rule)
    }
    if (rule.endsWith('/*')) {
      return mime.startsWith(rule.slice(0, -1))
    }
    return mime === rule
  })
}

const resolvedInvalidFileSizeMessage = computed(
  () =>
    props.invalidFileSizeMessage ??
    locale.value.invalidFileSizeMessage ??
    '{0}: размер файла превышает допустимый ({1}).'
)
const resolvedInvalidFileLimitMessage = computed(
  () =>
    props.invalidFileLimitMessage ??
    locale.value.invalidFileLimitMessage ??
    'Превышено максимальное количество файлов ({0}).'
)
const resolvedInvalidFileTypeMessage = computed(
  () =>
    props.invalidFileTypeMessage ??
    locale.value.invalidFileTypeMessage ??
    '{0}: неподдерживаемый тип файла.'
)
const resolvedRemoveLabel = computed(() => locale.value.aria.removeLabel ?? 'Удалить')
const resolvedEmptyMessage = computed(() =>
  (
    locale.value.fileUploadEmptyMessage ?? 'Перетащите файлы сюда или нажмите «{0}»'
  ).replace('{0}', resolvedChooseLabel.value)
)

function validateFile(file: File): boolean {
  if (!isFileTypeValid(file)) {
    messages.value.push(resolvedInvalidFileTypeMessage.value.replace('{0}', file.name))
    return false
  }
  if (props.maxFileSize !== undefined && file.size > props.maxFileSize) {
    messages.value.push(
      resolvedInvalidFileSizeMessage.value
        .replace('{0}', file.name)
        .replace('{1}', formatSize(props.maxFileSize))
    )
    return false
  }
  return true
}

function addFiles(event: Event, incoming: File[]): void {
  messages.value = []
  if (!props.multiple) {
    for (const oldFile of files.value) {
      revokePreview(oldFile)
    }
  }
  const nextFiles = props.multiple ? [...files.value] : []

  for (const file of incoming) {
    if (props.fileLimit !== undefined && nextFiles.length >= props.fileLimit) {
      messages.value.push(resolvedInvalidFileLimitMessage.value.replace('{0}', String(props.fileLimit)))
      break
    }
    if (!validateFile(file)) continue
    const duplicate = nextFiles.some(
      (existing) => existing.name === file.name && existing.size === file.size
    )
    if (!duplicate) {
      nextFiles.push(file)
    }
  }

  files.value = nextFiles
  emit('select', { originalEvent: event, files: files.value })

  if (props.auto && files.value.length > 0) {
    upload()
  }
}

function onFileInputChange(event: Event): void {
  const input = event.target as HTMLInputElement
  const selected = input.files ? Array.from(input.files) : []
  if (selected.length > 0) {
    addFiles(event, selected)
  }
  input.value = ''
}

function choose(): void {
  if (props.disabled) return
  fileInputRef.value?.click()
}

function upload(): void {
  if (props.disabled || uploading.value || files.value.length === 0) return

  if (props.customUpload) {
    const batch = [...files.value]
    emit('uploader', { files: batch })
    return
  }

  const uploadUrl = sanitizeUrl(props.url)
  if (!uploadUrl) return

  const xhr = new XMLHttpRequest()
  const formData = new FormData()
  const fieldName = props.name ?? 'files[]'
  const batch = [...files.value]

  for (const file of batch) {
    formData.append(fieldName, file, file.name)
  }

  uploading.value = true
  activeXhrs.add(xhr)

  xhr.open('POST', uploadUrl, true)
  xhr.withCredentials = props.withCredentials
  emit('before-upload', { xhr, formData })

  xhr.upload.addEventListener('progress', (event: ProgressEvent) => {
    if (isUnmounted) return
    if (event.lengthComputable) {
      progress.value = Math.round((event.loaded * 100) / event.total)
      emit('progress', { originalEvent: event, progress: progress.value })
    }
  })

  xhr.onreadystatechange = () => {
    if (xhr.readyState !== 4) return
    activeXhrs.delete(xhr)
    uploading.value = activeXhrs.size > 0
    if (isUnmounted) return
    progress.value = 0
    if (xhr.status >= 200 && xhr.status < 300) {
      for (const file of batch) {
        revokePreview(file)
      }
      uploadedFiles.value = [...uploadedFiles.value, ...batch]
      files.value = []
      emit('upload', { xhr, files: batch })
    } else {
      emit('error', { xhr, files: batch })
    }
  }

  xhr.send(formData)
}

function clear(): void {
  for (const file of files.value) {
    revokePreview(file)
  }
  files.value = []
  messages.value = []
  progress.value = 0
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
  emit('clear')
}

function remove(index: number): void {
  const target = files.value[index]
  if (!target) return
  revokePreview(target)
  files.value = files.value.filter((_, idx) => idx !== index)
  emit('remove', { file: target, files: files.value })
}

function removeUploadedFile(index: number): void {
  const target = uploadedFiles.value[index]
  if (!target) return
  revokePreview(target)
  uploadedFiles.value = uploadedFiles.value.filter((_, idx) => idx !== index)
  emit('remove-uploaded-file', { file: target, files: uploadedFiles.value })
}

function onDragOver(event: DragEvent): void {
  if (props.disabled) return
  event.preventDefault()
  dragging.value = true
}

function onDragLeave(): void {
  dragging.value = false
}

function onDrop(event: DragEvent): void {
  if (props.disabled) return
  event.preventDefault()
  dragging.value = false
  const dropped = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : []
  if (dropped.length > 0) {
    addFiles(event, dropped)
  }
}

const { pt } = usePassThrough<SncFileUploadPassThroughSections, SncFileUploadProps>('fileupload', {
  props,
  pt: () => props.pt,
  state: () => ({ dragging: dragging.value, progress: progress.value })
})

onBeforeUnmount(() => {
  isUnmounted = true
  for (const xhr of activeXhrs) {
    xhr.abort()
  }
  activeXhrs.clear()
  revokeAllPreviews()
})

defineExpose({
  choose,
  upload,
  clear,
  remove
})
</script>

<template>
  <div
    v-if="mode === 'basic'"
    v-bind="pt('root', { class: ['snc-fileupload', 'snc-fileupload-basic'] })"
  >
    <input
      ref="fileInputRef"
      type="file"
      class="snc-fileupload-input"
      :multiple="multiple"
      :accept="accept"
      :disabled="disabled"
      @change="onFileInputChange"
    />
    <SncButton
      :label="resolvedChooseLabel"
      :icon="SncIconUpload"
      :disabled="disabled"
      @click="choose"
    />
    <slot name="filelabel" :files="files">
      <span v-if="files.length > 0" class="snc-fileupload-basic-label">
        {{
          files.length === 1
            ? files[0]?.name
            : locale.fileChosenMessage.replace('{0}', String(files.length))
        }}
      </span>
      <span v-else class="snc-fileupload-basic-label snc-fileupload-basic-empty">
        {{ locale.noFileChosenMessage }}
      </span>
    </slot>
  </div>

  <div
    v-else
    v-bind="
      pt('root', {
        class: ['snc-fileupload', 'snc-fileupload-advanced', { 'snc-disabled': disabled }]
      })
    "
  >
    <input
      ref="fileInputRef"
      type="file"
      class="snc-fileupload-input"
      :multiple="multiple"
      :accept="accept"
      :disabled="disabled"
      @change="onFileInputChange"
    />

    <div v-bind="pt('header', { class: 'snc-fileupload-header' })">
      <slot
        name="header"
        :files="files"
        :uploaded-files="uploadedFiles"
        :choose-callback="choose"
        :upload-callback="upload"
        :clear-callback="clear"
      >
        <SncButton
          :label="resolvedChooseLabel"
          :icon="SncIconPlus"
          :disabled="disabled"
          @click="choose"
        />
        <SncButton
          v-if="showUploadButton"
          :label="resolvedUploadLabel"
          :icon="SncIconUpload"
          severity="secondary"
          :disabled="disabled || uploading || !hasFiles"
          @click="upload"
        />
        <SncButton
          v-if="showCancelButton"
          :label="resolvedCancelLabel"
          :icon="SncIconClose"
          severity="secondary"
          outlined
          :disabled="disabled || !hasFiles"
          @click="clear"
        />
      </slot>
    </div>

    <div
      v-bind="
        pt('content', {
          class: ['snc-fileupload-content', { 'snc-fileupload-highlight': dragging }]
        })
      "
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <SncProgressBar v-if="progress > 0" :value="progress" :show-value="false" />

      <div v-if="messages.length > 0" class="snc-fileupload-messages">
        <SncMessage v-for="(msg, idx) in messages" :key="idx" severity="danger" closable>
          {{ msg }}
        </SncMessage>
      </div>

      <slot
        name="content"
        :files="files"
        :uploaded-files="uploadedFiles"
        :remove-file-callback="remove"
        :remove-uploaded-file-callback="removeUploadedFile"
        :progress="progress"
        :messages="messages"
      >
        <div v-if="hasFiles" v-bind="pt('fileList', { class: 'snc-fileupload-file-list' })">
          <div
            v-for="(file, idx) in files"
            :key="`${file.name}-${file.size}-${idx}`"
            v-bind="pt('file', { class: 'snc-fileupload-file' })"
          >
            <img
              v-if="filePreviewMap.get(file)"
              :src="filePreviewMap.get(file)"
              :alt="file.name"
              width="48"
              v-bind="pt('fileThumbnail', { class: 'snc-fileupload-file-thumbnail' })"
            />
            <div v-bind="pt('fileInfo', { class: 'snc-fileupload-file-info' })">
              <div v-bind="pt('fileName', { class: 'snc-fileupload-file-name' })">
                {{ file.name }}
              </div>
              <span v-bind="pt('fileSize', { class: 'snc-fileupload-file-size' })">
                {{ formatSize(file.size) }}
              </span>
            </div>
            <SncTag :value="locale.pending" severity="warn" />
            <div v-bind="pt('fileActions', { class: 'snc-fileupload-file-actions' })">
              <SncButton
                :icon="SncIconClose"
                severity="danger"
                text
                rounded
                size="small"
                :aria-label="`${resolvedRemoveLabel} ${file.name}`"
                @click="remove(idx)"
              />
            </div>
          </div>
        </div>

        <div v-if="hasUploadedFiles" v-bind="pt('fileList', { class: 'snc-fileupload-file-list' })">
          <div
            v-for="(file, idx) in uploadedFiles"
            :key="`up-${file.name}-${file.size}-${idx}`"
            v-bind="pt('file', { class: 'snc-fileupload-file' })"
          >
            <div v-bind="pt('fileInfo', { class: 'snc-fileupload-file-info' })">
              <div v-bind="pt('fileName', { class: 'snc-fileupload-file-name' })">
                {{ file.name }}
              </div>
              <span v-bind="pt('fileSize', { class: 'snc-fileupload-file-size' })">
                {{ formatSize(file.size) }}
              </span>
            </div>
            <SncTag :value="locale.completed" severity="success" />
            <div v-bind="pt('fileActions', { class: 'snc-fileupload-file-actions' })">
              <SncButton
                :icon="SncIconClose"
                severity="danger"
                text
                rounded
                size="small"
                :aria-label="`${resolvedRemoveLabel} ${file.name}`"
                @click="removeUploadedFile(idx)"
              />
            </div>
          </div>
        </div>
      </slot>

      <div
        v-if="!hasFiles && !hasUploadedFiles"
        v-bind="pt('empty', { class: 'snc-fileupload-empty' })"
      >
        <slot name="empty">
          <div class="snc-fileupload-empty-default">
            <SncIconCloudUpload class="snc-fileupload-empty-icon" />
            <span>{{ resolvedEmptyMessage }}</span>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
