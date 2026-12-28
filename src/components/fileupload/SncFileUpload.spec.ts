import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncFileUpload from './SncFileUpload.vue'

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
})
