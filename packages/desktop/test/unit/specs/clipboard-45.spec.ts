import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const handlers = vi.hoisted(() => new Map<string, (...args: unknown[]) => unknown>())
const clipboard = vi.hoisted(() => ({ read: vi.fn(), readText: vi.fn(), writeText: vi.fn() }))
vi.mock('electron', () => ({
  clipboard,
  shell: {},
  ipcMain: {
    handle: (name: string, handler: (...args: unknown[]) => unknown) => handlers.set(name, handler),
    on: (name: string, handler: (...args: unknown[]) => unknown) => handlers.set(name, handler)
  }
}))
vi.mock('electron-log', () => ({ default: { error: vi.fn() } }))
import { registerShellHandlers } from 'main_renderer/ipc/shell'

describe('Electron 45 clipboard IPC', () => {
  beforeEach(() => {
    handlers.clear()
    vi.resetAllMocks()
    registerShellHandlers()
  })

  it('reads text asynchronously and handles a rejected clipboard request', async() => {
    clipboard.readText.mockResolvedValueOnce('hello').mockRejectedValueOnce(new Error('unavailable'))
    const read = handlers.get('mt::clipboard::read-text')!
    await expect(read()).resolves.toBe('hello')
    await expect(read()).resolves.toBe('')
  })

  it('reads the first file URI, preserving Unicode and spaces', async() => {
    const first = join(tmpdir(), '文 note.png')
    const second = join(tmpdir(), 'second.png')
    clipboard.read.mockResolvedValue([{
      types: ['text/uri-list'],
      getType: async() => new Blob(['# comment\r\n', pathToFileURL(first).href, '\r\n', pathToFileURL(second).href])
    }])
    await expect(handlers.get('mt::clipboard::guess-file-path')!()).resolves.toBe(first)
  })

  it('returns an empty path for non-file clipboard entries', async() => {
    clipboard.read.mockResolvedValue([{ types: ['image/png'] }])
    await expect(handlers.get('mt::clipboard::guess-file-path')!()).resolves.toBe('')
  })
})
