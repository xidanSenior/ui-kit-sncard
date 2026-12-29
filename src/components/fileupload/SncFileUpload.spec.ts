import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SncFileUpload from './SncFileUpload.vue'

interface MockXhrInstance {
  method: string
  url: string
  async: boolean
  withCredentials: boolean
  readyState: number
  status: number
  sentData: FormData | null
  onreadystatechange: (() => void) | null
  upload: {
    listeners: Record<string, Array<(event: ProgressEvent) => void>>
    addEventListener: (type: string, cb: (event: ProgressEvent) => void) => void
  }
  open: (method: string, url: string, async?: boolean) => void
  send: (data: FormData) => void
  emitProgress: (loaded: number, total: number) => void
  finish: (status: number) => void
}

const originalXhr = globalThis.XMLHttpRequest

afterEach(() => {
  globalThis.XMLHttpRequest = originalXhr
})

function selectFiles(input: HTMLInputElement, list: File[]): void {
  Object.defineProperty(input, 'files', {
    value: list,
    configurable: true
  })
  input.dispatchEvent(new Event('change'))
}

describe('SncFileUpload', () => {
  it('выбирает файлы, валидирует размер/тип и вызывает custom @uploader', async () => {
    const wrapper = mount(SncFileUpload, {
      props: {
        multiple: true,
        customUpload: true,
        accept: '.txt',
        maxFileSize: 100
      }
    })

    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const okFile = new File(['hello'], 'notes.txt', { type: 'text/plain' })
    const bigFile = new File(['x'.repeat(200)], 'huge.txt', { type: 'text/plain' })
    const badType = new File(['abc'], 'photo.png', { type: 'image/png' })

    selectFiles(input, [okFile, bigFile, badType])
    await wrapper.vm.$nextTick()

    expect(wrapper.findAll('.snc-fileupload-file')).toHaveLength(1)
    expect(wrapper.find('.snc-fileupload-file-name').text()).toBe('notes.txt')
    expect(wrapper.findAll('.snc-message')).toHaveLength(2)
    expect(wrapper.emitted('select')).toHaveLength(1)

    const buttons = wrapper.findAll('.snc-fileupload-header button')
    await buttons[1]?.trigger('click')
    expect(wrapper.emitted('uploader')?.[0]?.[0]).toEqual({ files: [okFile] })

    await wrapper.find('.snc-fileupload-file-actions button').trigger('click')
    expect(wrapper.findAll('.snc-fileupload-file')).toHaveLength(0)
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })

  it('поддерживает режим basic, auto и pt', async () => {
    const wrapper = mount(SncFileUpload, {
      props: {
        mode: 'basic',
        customUpload: true,
        auto: true,
        pt: { root: 'fu-basic' }
      }
    })

    expect(wrapper.classes()).toContain('fu-basic')
    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const file = new File(['data'], 'report.pdf', { type: 'application/pdf' })
    selectFiles(input, [file])
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('report.pdf')
    expect(wrapper.emitted('uploader')).toHaveLength(1)
  })

  it('выполняет загрузку через XMLHttpRequest (before-upload, progress, upload и error)', async () => {
    const instances: MockXhrInstance[] = []

    class FakeXMLHttpRequest implements MockXhrInstance {
      method = ''
      url = ''
      async = true
      withCredentials = false
      readyState = 0
      status = 0
      sentData: FormData | null = null
      onreadystatechange: (() => void) | null = null
      upload = {
        listeners: {} as Record<string, Array<(event: ProgressEvent) => void>>,
        addEventListener: (type: string, cb: (event: ProgressEvent) => void) => {
          const list = this.upload.listeners[type] ?? []
          list.push(cb)
          this.upload.listeners[type] = list
        }
      }

      constructor() {
        instances.push(this)
      }

      open(method: string, url: string, async = true): void {
        this.method = method
        this.url = url
        this.async = async
      }

      send(data: FormData): void {
        this.sentData = data
      }

      emitProgress(loaded: number, total: number): void {
        const evt = { lengthComputable: true, loaded, total } as ProgressEvent
        for (const cb of this.upload.listeners.progress ?? []) {
          cb(evt)
        }
      }

      finish(status: number): void {
        this.status = status
        this.readyState = 4
        this.onreadystatechange?.()
      }
    }

    globalThis.XMLHttpRequest = FakeXMLHttpRequest as unknown as typeof XMLHttpRequest

    const wrapper = mount(SncFileUpload, {
      props: {
        url: '/api/upload',
        name: 'docs',
        withCredentials: true
      }
    })

    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const file = new File(['content'], 'invoice.pdf', { type: 'application/pdf' })
    selectFiles(input, [file])
    await wrapper.vm.$nextTick()

    const uploadBtn = wrapper.findAll('.snc-fileupload-header button')[1]
    await uploadBtn?.trigger('click')

    expect(instances).toHaveLength(1)
    const xhr1 = instances[0]
    expect(xhr1?.method).toBe('POST')
    expect(xhr1?.url).toBe('/api/upload')
    expect(xhr1?.withCredentials).toBe(true)
    expect(wrapper.emitted('before-upload')).toHaveLength(1)

    xhr1?.emitProgress(50, 100)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('progress')?.[0]?.[0]).toMatchObject({ progress: 50 })

    // Сценарий ошибки 500: файл остаётся в очереди, эмитится error
    xhr1?.finish(500)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('error')).toHaveLength(1)
    expect(wrapper.findAll('.snc-fileupload-file')).toHaveLength(1)

    // Повторная отправка: успех 200, файл переходит в uploadedFiles со статусом Завершено
    await uploadBtn?.trigger('click')
    const xhr2 = instances[1]
    xhr2?.finish(200)
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('upload')).toHaveLength(1)
    expect(wrapper.text()).toContain('Завершено')
    expect(wrapper.find('.snc-tag-success').exists()).toBe(true)
  })

  it('вызывает xhr.open() до before-upload (разрешая setRequestHeader), блокирует двойную отправку и освобождает blob: URL', async () => {
    const createObjectURL = vi.fn((file: File) => `blob:mock/${file.name}`)
    const revokeObjectURL = vi.fn()
    const origCreate = URL.createObjectURL
    const origRevoke = URL.revokeObjectURL
    URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL
    URL.revokeObjectURL = revokeObjectURL as unknown as typeof URL.revokeObjectURL

    let openCalledBeforeBeforeUpload = false
    let headerSet: [string, string] | null = null
    const instances: Array<{
      opened: boolean
      readyState: number
      status: number
      onreadystatechange: (() => void) | null
      upload: { addEventListener: () => void }
      open: () => void
      setRequestHeader: (k: string, v: string) => void
      send: () => void
      abort: () => void
      finish: (s: number) => void
    }> = []

    class StrictXhr {
      opened = false
      withCredentials = false
      readyState = 0
      status = 0
      onreadystatechange: (() => void) | null = null
      upload = { addEventListener: () => {} }
      constructor() {
        instances.push(this)
      }
      open(): void {
        this.opened = true
        this.readyState = 1
      }
      setRequestHeader(k: string, v: string): void {
        if (!this.opened) {
          throw new Error('InvalidStateError: must be OPENED')
        }
        headerSet = [k, v]
      }
      send(): void {}
      abort(): void {}
      finish(status: number): void {
        this.status = status
        this.readyState = 4
        this.onreadystatechange?.()
      }
    }

    globalThis.XMLHttpRequest = StrictXhr as unknown as typeof XMLHttpRequest

    try {
      const wrapper = mount(SncFileUpload, {
        props: { url: '/api/upload', multiple: false },
        attrs: {
          onBeforeUpload: ({ xhr: req }: { xhr: StrictXhr }) => {
            openCalledBeforeBeforeUpload = req.opened
            req.setRequestHeader('Authorization', 'Bearer token')
          }
        }
      })

      const input = wrapper.find('input[type="file"]').element as HTMLInputElement
      const img1 = new File(['a'], 'one.png', { type: 'image/png' })
      const img2 = new File(['b'], 'two.png', { type: 'image/png' })

      // Выбор первого изображения -> создаёт blob URL
      selectFiles(input, [img1])
      await wrapper.vm.$nextTick()
      expect(createObjectURL).toHaveBeenCalledWith(img1)

      // Замена файла при multiple=false должна освободить старый blob URL
      selectFiles(input, [img2])
      await wrapper.vm.$nextTick()
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock/one.png')

      // Запуск загрузки: xhr.open() должен быть вызван ДО before-upload
      const uploadBtn = wrapper.findAll('.snc-fileupload-header button')[1]
      await uploadBtn?.trigger('click')
      expect(openCalledBeforeBeforeUpload).toBe(true)
      expect(headerSet).toEqual(['Authorization', 'Bearer token'])

      // Повторный клик во время активной загрузки не создаёт второй XHR
      await uploadBtn?.trigger('click')
      expect(instances).toHaveLength(1)

      // Успешное завершение загрузки освобождает превью загруженного файла
      instances[0]?.finish(200)
      await wrapper.vm.$nextTick()
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock/two.png')

      wrapper.unmount()
    } finally {
      URL.createObjectURL = origCreate
      URL.revokeObjectURL = origRevoke
    }
  })
})
