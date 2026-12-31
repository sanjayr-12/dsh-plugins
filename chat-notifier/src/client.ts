(globalThis as any).__ModuleLoader__.load({
  id: '@oppiz/chat-notifier',
  factory(require: (id: string) => any) {
    type Translator = (key: string, params?: Record<string, unknown>) => string
    type DefaultSoundId = 'chime' | 'bell' | 'success' | 'soft'
    type SoundId = DefaultSoundId | 'custom'
    type PermissionState = NotificationPermission
    type StatusKind = 'info' | 'error'
    interface StatusMessage {
      readonly kind: StatusKind
      readonly text: string
    }
    interface Settings {
      readonly soundEnabled: boolean
      readonly notifyEnabled: boolean
      readonly sound: SoundId
      readonly customName: string | null
    }
    interface StoredSound {
      readonly name: string
      readonly type: string
      readonly data: ArrayBuffer
      readonly savedAt: number
    }
    interface PresetTone {
      readonly freq: number
      readonly at: number
      readonly duration: number
      readonly peak: number
      readonly wave: OscillatorType
    }
    interface SessionSummaryLike {
      readonly running: boolean
      readonly displayTitle: string
      readonly origin?: string
    }
    interface SessionListStateLike {
      readonly ids: readonly string[]
      readonly byId: Readonly<Record<string, SessionSummaryLike | undefined>>
    }
    interface ObservableLike<T> {
      getSnapshot(): T
      subscribe(listener: () => void): () => void
    }
    interface SessionsServiceLike {
      readonly list: ObservableLike<SessionListStateLike>
    }
    interface LocaleServiceLike {
      register(ns: string, locale: string, dict: Record<string, string>): () => void
      bind(ns: string): Translator
    }
    interface SlotsServiceLike {
      inject(key: string, callback: () => (() => void) | void): () => void
      register(options: Record<string, unknown>, component: (props: SettingsProps) => any): () => void
    }
    interface ClientContextLike {
      readonly slots: SlotsServiceLike
      readonly locale: LocaleServiceLike
      readonly sessions: SessionsServiceLike
      effect(callback: () => (() => void) | void, label?: string): void
    }
    interface SettingsProps {
      readonly t?: Translator
      readonly view?: string
    }
    interface ReactLike {
      createElement(type: any, props?: any, ...children: any[]): any
      useState<T>(initial: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void]
      useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void
      useId(): string
      useRef<T>(initial: T): { current: T }
    }

    const React: ReactLike = require('react')
    const NS = 'chatNotifier'
    const BUNDLE = '@oppiz/chat-notifier'
    const SETTINGS_KEY = 'chat-notifier.settings.v1'
    const DB_NAME = 'chat-notifier'
    const DB_STORE = 'sounds'
    const DB_KEY = 'custom'
    const MAX_CUSTOM_BYTES = 10 * 1024 * 1024

    const EN: Record<string, string> = {
      'section.title': 'Chat completion alerts',
      'section.intro': 'Play a sound and show a notification when an agent finishes a chat. Settings are saved in this browser.',
      'sound.toggle': 'Play a sound when a chat finishes',
      'notify.toggle': 'Show a notification when a chat finishes',
      'sound.label': 'Notification sound',
      'sound.chime': 'Chime',
      'sound.bell': 'Bell',
      'sound.success': 'Success',
      'sound.soft': 'Soft',
      'sound.custom': 'Custom: {name}',
      'sound.customDefaultName': 'Custom sound',
      'sound.upload': 'Upload your own sound',
      'sound.uploadHint': 'Choose an audio file up to 10 MB. It stays in this browser.',
      'sound.uploading': 'Reading audio...',
      'sound.uploaded': 'Custom sound saved.',
      'sound.uploadFailed': 'Could not save the sound. Choose a valid audio file up to 10 MB and try again.',
      'sound.empty': 'The audio file is empty.',
      'sound.tooLarge': 'The audio file must be 10 MB or smaller.',
      'sound.removed': 'Custom sound removed.',
      'sound.remove': 'Remove custom sound',
      'sound.removeFailed': 'Could not remove the custom sound.',
      'test.button': 'Test sound and notification',
      'test.testing': 'Testing...',
      'test.sent': 'Test sent.',
      'test.soundOnly': 'Sound played. Notifications are off.',
      'test.soundPlayed': 'Sound played.',
      'test.notificationSent': 'Notification sent.',
      'test.notificationOnly': 'Notification sent. Sound is off.',
      'test.none': 'Turn on sound or notifications to test them.',
      'test.soundFailed': 'Could not play the sound.',
      'test.notificationFailed': 'Could not show the notification.',
      'test.notificationBlocked': 'Notifications are blocked.',
      'test.notificationNotAllowed': 'Notification permission was not granted.',
      'test.notificationUnsupported': 'Notifications are not supported in this environment.',
      'permission.label': 'Notification permission',
      'permission.granted': 'Allowed',
      'permission.default': 'Not requested',
      'permission.denied': 'Blocked',
      'permission.allow': 'Allow notifications',
      'permission.requesting': 'Requesting...',
      'permission.help': 'Allow notifications to show chat completion alerts while you are in another window.',
      'permission.blockedHelp': 'Notifications are blocked. Allow them in your browser or app settings, then reload.',
      'permission.grantedHelp': 'Notifications are allowed on this device.',
      'permission.unsupported': 'Notifications are not supported in this environment.',
      'notify.body': 'Agent finished a chat.',
      'notify.fallbackTitle': 'Chat finished',
      'test.title': 'Test notification',
      'test.body': 'This is how a chat completion notification will look.',
    }

    const DEFAULT_SOUNDS: ReadonlyArray<{ readonly id: DefaultSoundId; readonly labelKey: string }> = [
      { id: 'chime', labelKey: 'sound.chime' },
      { id: 'bell', labelKey: 'sound.bell' },
      { id: 'success', labelKey: 'sound.success' },
      { id: 'soft', labelKey: 'sound.soft' },
    ]

    const PRESETS: Readonly<Record<DefaultSoundId, readonly PresetTone[]>> = {
      chime: [
        { freq: 783.99, at: 0, duration: 0.9, peak: 0.2, wave: 'sine' },
        { freq: 1046.5, at: 0.14, duration: 1.0, peak: 0.18, wave: 'sine' },
      ],
      bell: [
        { freq: 880, at: 0, duration: 1.2, peak: 0.22, wave: 'triangle' },
        { freq: 1760, at: 0, duration: 0.7, peak: 0.05, wave: 'sine' },
      ],
      success: [
        { freq: 523.25, at: 0, duration: 0.5, peak: 0.18, wave: 'triangle' },
        { freq: 659.25, at: 0.12, duration: 0.5, peak: 0.18, wave: 'triangle' },
        { freq: 783.99, at: 0.24, duration: 0.65, peak: 0.2, wave: 'triangle' },
      ],
      soft: [
        { freq: 659.25, at: 0, duration: 0.8, peak: 0.11, wave: 'sine' },
        { freq: 783.99, at: 0.18, duration: 0.9, peak: 0.1, wave: 'sine' },
      ],
    }

    const CSS = `
.chat-notifier-root { display: flex; flex-direction: column; gap: 12px; max-width: 640px; font-size: 13px; color: var(--dsw-alias-label-primary); }
.chat-notifier-root * { box-sizing: border-box; }
.chat-notifier-heading { margin: 0; font-size: 14px; font-weight: 600; }
.chat-notifier-intro { margin: 0; color: var(--dsw-alias-label-secondary); line-height: 1.5; }
.chat-notifier-check { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.chat-notifier-check input { margin: 0; width: 15px; height: 15px; accent-color: var(--dsw-alias-brand-primary); }
.chat-notifier-field { display: flex; flex-direction: column; gap: 6px; }
.chat-notifier-label { font-weight: 500; }
.chat-notifier-help { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.45; }
.chat-notifier-select { width: min(100%, 320px); height: 36px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; }
.chat-notifier-button { height: 36px; padding: 0 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; cursor: pointer; }
.chat-notifier-button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.chat-notifier-button:disabled { opacity: .5; cursor: default; }
.chat-notifier-file { max-width: 100%; color: var(--dsw-alias-label-secondary); font: inherit; }
.chat-notifier-file::file-selector-button { height: 36px; margin-right: 10px; padding: 0 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; cursor: pointer; }
.chat-notifier-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.chat-notifier-permission { display: flex; flex-direction: column; gap: 6px; }
.chat-notifier-permission-state { color: var(--dsw-alias-label-secondary); }
.chat-notifier-custom-name { color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.chat-notifier-status { margin: 0; color: var(--dsw-alias-label-secondary); line-height: 1.45; }
.chat-notifier-status-error { color: var(--dsw-alias-state-error-primary); }
.chat-notifier-root :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
`

    function apply(ctx: ClientContextLike): void {
      ctx.effect(() => ctx.locale.register(NS, 'en', EN), 'chat-notifier: locale')
      const translate = ctx.locale.bind(NS)
      const h = React.createElement
      let settings: Settings
      const settingsListeners = new Set<() => void>()
      let audioContext: AudioContext | undefined

      function isSoundId(value: unknown): value is SoundId {
        return value === 'chime' || value === 'bell' || value === 'success' || value === 'soft' || value === 'custom'
      }

      function normalizeSettings(value: Partial<Settings> | undefined): Settings {
        const soundEnabled = typeof value?.soundEnabled === 'boolean' ? value.soundEnabled : true
        const notifyEnabled = typeof value?.notifyEnabled === 'boolean' ? value.notifyEnabled : true
        const customName = typeof value?.customName === 'string' && value.customName !== '' ? value.customName : null
        let sound: SoundId = isSoundId(value?.sound) ? value.sound : 'chime'
        if (sound === 'custom' && customName === null) sound = 'chime'
        return { soundEnabled, notifyEnabled, sound, customName }
      }

      function readStoredSettings(): Partial<Settings> | undefined {
        try {
          const storage = (globalThis as any).localStorage
          if (storage === undefined) return undefined
          const raw = storage.getItem(SETTINGS_KEY)
          if (typeof raw !== 'string') return undefined
          const parsed = JSON.parse(raw) as unknown
          return parsed !== null && typeof parsed === 'object' ? parsed as Partial<Settings> : undefined
        } catch {
          return undefined
        }
      }

      function persistSettings(): void {
        try {
          (globalThis as any).localStorage?.setItem(SETTINGS_KEY, JSON.stringify(settings))
        } catch {}
      }

      function getSettings(): Settings {
        return settings
      }

      function subscribeSettings(listener: () => void): () => void {
        settingsListeners.add(listener)
        return () => { settingsListeners.delete(listener) }
      }

      function updateSettings(patch: Partial<Settings>): void {
        settings = normalizeSettings({ ...settings, ...patch })
        persistSettings()
        for (const listener of [...settingsListeners]) {
          try { listener() } catch (error) { console.warn('[chat-notifier] settings listener failed', error) }
        }
      }

      function stopActiveAudio(): void {
        for (const source of activeSources.splice(0)) {
          try { source.stop() } catch {}
        }
      }

      const activeSources: Array<{ stop(): void }> = []

      function getAudioContext(): AudioContext {
        if (audioContext !== undefined) return audioContext
        const Ctor = (globalThis as any).AudioContext ?? (globalThis as any).webkitAudioContext
        if (typeof Ctor !== 'function') throw new Error('AudioContext is unavailable')
        audioContext = new Ctor() as AudioContext
        return audioContext
      }

      async function ensureAudioRunning(ac: AudioContext): Promise<void> {
        if (ac.state === 'suspended') await ac.resume()
        if (ac.state !== 'running') throw new Error('Audio output is unavailable')
      }

      function playPreset(soundId: DefaultSoundId, ac: AudioContext): void {
        stopActiveAudio()
        const now = ac.currentTime
        for (const tone of PRESETS[soundId]) {
          const oscillator = ac.createOscillator()
          const gain = ac.createGain()
          oscillator.type = tone.wave
          const start = now + tone.at
          oscillator.frequency.setValueAtTime(tone.freq, start)
          gain.gain.setValueAtTime(0, start)
          gain.gain.linearRampToValueAtTime(tone.peak, start + 0.02)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration)
          oscillator.connect(gain)
          gain.connect(ac.destination)
          oscillator.start(start)
          oscillator.stop(start + tone.duration + 0.05)
          activeSources.push(oscillator)
        }
      }

      async function getStoredSound(): Promise<StoredSound | undefined> {
        const factory = (globalThis as any).indexedDB as IDBFactory | undefined
        if (factory === undefined) throw new Error('IndexedDB is unavailable')
        const db = await openSoundDb(factory)
        try {
          return await new Promise<StoredSound | undefined>((resolve, reject) => {
            const transaction = db.transaction(DB_STORE, 'readonly')
            const request = transaction.objectStore(DB_STORE).get(DB_KEY)
            request.onsuccess = () => { resolve(request.result as StoredSound | undefined) }
            request.onerror = () => { reject(request.error ?? new Error('Sound storage read failed')) }
            transaction.onabort = () => { reject(transaction.error ?? new Error('Sound storage read failed')) }
          })
        } finally {
          db.close()
        }
      }

      function openSoundDb(factory: IDBFactory): Promise<IDBDatabase> {
        return new Promise<IDBDatabase>((resolve, reject) => {
          const request = factory.open(DB_NAME, 1)
          request.onupgradeneeded = () => {
            const db = request.result
            if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE)
          }
          request.onerror = () => { reject(request.error ?? new Error('Sound storage is unavailable')) }
          request.onsuccess = () => { resolve(request.result) }
        })
      }

      async function putStoredSound(record: StoredSound): Promise<void> {
        const factory = (globalThis as any).indexedDB as IDBFactory | undefined
        if (factory === undefined) throw new Error('IndexedDB is unavailable')
        const db = await openSoundDb(factory)
        try {
          await new Promise<void>((resolve, reject) => {
            const transaction = db.transaction(DB_STORE, 'readwrite')
            transaction.oncomplete = () => { resolve() }
            transaction.onerror = () => { reject(transaction.error ?? new Error('Sound storage write failed')) }
            transaction.onabort = () => { reject(transaction.error ?? new Error('Sound storage write failed')) }
            transaction.objectStore(DB_STORE).put(record, DB_KEY)
          })
        } finally {
          db.close()
        }
      }

      async function deleteStoredSound(): Promise<void> {
        const factory = (globalThis as any).indexedDB as IDBFactory | undefined
        if (factory === undefined) throw new Error('IndexedDB is unavailable')
        const db = await openSoundDb(factory)
        try {
          await new Promise<void>((resolve, reject) => {
            const transaction = db.transaction(DB_STORE, 'readwrite')
            transaction.oncomplete = () => { resolve() }
            transaction.onerror = () => { reject(transaction.error ?? new Error('Sound storage delete failed')) }
            transaction.onabort = () => { reject(transaction.error ?? new Error('Sound storage delete failed')) }
            transaction.objectStore(DB_STORE).delete(DB_KEY)
          })
        } finally {
          db.close()
        }
      }

      async function decodeAudioForUpload(bytes: ArrayBuffer): Promise<void> {
        const ac = getAudioContext()
        await ac.decodeAudioData(bytes.slice(0))
      }

      async function playSelectedSound(): Promise<void> {
        const current = getSettings()
        const ac = getAudioContext()
        await ensureAudioRunning(ac)
        if (current.sound === 'custom' && current.customName !== null) {
          const stored = await getStoredSound()
          if (stored === undefined) throw new Error('Custom sound is unavailable')
          const buffer = await ac.decodeAudioData(stored.data.slice(0))
          stopActiveAudio()
          const source = ac.createBufferSource()
          source.buffer = buffer
          const gain = ac.createGain()
          gain.gain.value = 0.85
          source.connect(gain)
          gain.connect(ac.destination)
          source.start()
          activeSources.push(source)
          return
        }
        playPreset(current.sound === 'custom' ? 'chime' : current.sound, ac)
      }

      async function playCompletionSound(): Promise<void> {
        try {
          await playSelectedSound()
        } catch {
          try {
            const ac = getAudioContext()
            await ensureAudioRunning(ac)
            playPreset('chime', ac)
          } catch {}
        }
      }

      function notificationSupported(): boolean {
        return typeof Notification !== 'undefined'
      }

      function getNotificationPermission(): PermissionState {
        return notificationSupported() ? Notification.permission : 'denied'
      }

      async function requestNotificationPermission(): Promise<PermissionState> {
        if (!notificationSupported()) return 'denied'
        try {
          return await Notification.requestPermission()
        } catch {
          return getNotificationPermission()
        }
      }

      function presentNotification(title: string, body: string, tag: string): void {
        if (!notificationSupported() || Notification.permission !== 'granted') throw new Error('Notifications are not allowed')
        const notification = new Notification(title, { body, tag, silent: true })
        notification.onclick = () => {
          try { (globalThis as any).focus?.() } catch {}
          notification.close()
        }
      }

      async function reconcileCustomSound(): Promise<void> {
        const current = getSettings()
        if (current.customName === null) return
        try {
          const stored = await getStoredSound()
          if (stored !== undefined) return
        } catch {
          return
        }
        updateSettings({ customName: null, ...(getSettings().sound === 'custom' ? { sound: 'chime' as SoundId } : {}) })
      }

      function announceCompletion(sessionId: string, row: SessionSummaryLike): void {
        const current = getSettings()
        if (current.soundEnabled) void playCompletionSound()
        if (current.notifyEnabled) {
          try {
            if (notificationSupported() && Notification.permission === 'granted') {
              const title = row.displayTitle !== '' ? row.displayTitle : translate('notify.fallbackTitle')
              presentNotification(title, translate('notify.body'), 'chat-notifier:' + sessionId)
            }
          } catch (error) {
            console.warn('[chat-notifier] notification failed', error)
          }
        }
      }

      settings = normalizeSettings(readStoredSettings())

      let previousRunning = new Map<string, boolean>()
      const initialList = ctx.sessions.list.getSnapshot()
      for (const id of initialList.ids) {
        const row = initialList.byId[id]
        if (row !== undefined && row.origin !== 'subagent') previousRunning.set(id, Boolean(row.running))
      }
      ctx.effect(() => ctx.sessions.list.subscribe(() => {
        const snapshot = ctx.sessions.list.getSnapshot()
        const nextRunning = new Map<string, boolean>()
        for (const id of snapshot.ids) {
          const row = snapshot.byId[id]
          if (row === undefined || row.origin === 'subagent') continue
          const running = Boolean(row.running)
          nextRunning.set(id, running)
          if (previousRunning.get(id) === true && !running) announceCompletion(id, row)
        }
        previousRunning = nextRunning
      }), 'chat-notifier: completion watcher')

      ctx.effect(() => () => {
        stopActiveAudio()
        if (audioContext !== undefined) {
          const ac = audioContext
          audioContext = undefined
          void ac.close().catch(() => {})
        }
      }, 'chat-notifier: audio')

      ctx.effect(() => {
        const doc = (globalThis as any).document
        if (doc === undefined) return undefined
        const unlock = (): void => {
          if (!getSettings().soundEnabled) return
          try {
            const ac = getAudioContext()
            if (ac.state === 'suspended') void ac.resume().catch(() => {})
          } catch {}
        }
        doc.addEventListener('pointerdown', unlock, true)
        doc.addEventListener('keydown', unlock, true)
        return () => {
          doc.removeEventListener('pointerdown', unlock, true)
          doc.removeEventListener('keydown', unlock, true)
        }
      }, 'chat-notifier: audio unlock')

      function ChatNotifierSettings(props: SettingsProps): any {
        const t: Translator = typeof props.t === 'function' ? props.t : translate
        const [current, setCurrent] = React.useState<Settings>(() => getSettings())
        const [permission, setPermission] = React.useState<PermissionState>(() => getNotificationPermission())
        const [status, setStatus] = React.useState<StatusMessage | null>(null)
        const [fileStatus, setFileStatus] = React.useState<StatusMessage | null>(null)
        const [uploading, setUploading] = React.useState(false)
        const [testing, setTesting] = React.useState(false)
        const [permissionBusy, setPermissionBusy] = React.useState(false)
        const permissionLabelRef = React.useRef<HTMLElement | null>(null)
        const id = React.useId()
        const soundId = id + '-sound'
        const fileId = id + '-file'

        React.useEffect(() => subscribeSettings(() => { setCurrent(getSettings()) }), [])
        React.useEffect(() => { void reconcileCustomSound() }, [])
        React.useEffect(() => {
          const refresh = (): void => { setPermission(getNotificationPermission()) }
          window.addEventListener('focus', refresh)
          return () => { window.removeEventListener('focus', refresh) }
        }, [])

        const supported = notificationSupported()
        const options: Array<{ value: SoundId; label: string }> = DEFAULT_SOUNDS.map((sound) => ({
          value: sound.id,
          label: t(sound.labelKey),
        }))
        if (current.customName !== null) {
          options.push({ value: 'custom', label: t('sound.custom', { name: current.customName }) })
        }
        const selectedSound: SoundId = options.some((option) => option.value === current.sound) ? current.sound : 'chime'

        async function handleFileChange(event: { currentTarget: HTMLInputElement }): Promise<void> {
          const input = event.currentTarget
          const file = input.files?.[0]
          input.value = ''
          if (file === undefined) return
          if (file.size === 0) {
            setFileStatus({ kind: 'error', text: t('sound.empty') })
            return
          }
          if (file.size > MAX_CUSTOM_BYTES) {
            setFileStatus({ kind: 'error', text: t('sound.tooLarge') })
            return
          }
          setUploading(true)
          setStatus(null)
          setFileStatus(null)
          try {
            const bytes = await file.arrayBuffer()
            await decodeAudioForUpload(bytes)
            const name = file.name !== '' ? file.name : t('sound.customDefaultName')
            await putStoredSound({ name, type: file.type, data: bytes, savedAt: Date.now() })
            updateSettings({ customName: name, sound: 'custom' })
            setFileStatus({ kind: 'info', text: t('sound.uploaded') })
          } catch {
            setFileStatus({ kind: 'error', text: t('sound.uploadFailed') })
          } finally {
            setUploading(false)
          }
        }

        async function handleRemoveCustom(): Promise<void> {
          setStatus(null)
          setFileStatus(null)
          try {
            await deleteStoredSound()
            const latest = getSettings()
            updateSettings({ customName: null, ...(latest.sound === 'custom' ? { sound: 'chime' as SoundId } : {}) })
            setFileStatus({ kind: 'info', text: t('sound.removed') })
          } catch {
            setFileStatus({ kind: 'error', text: t('sound.removeFailed') })
          }
        }

        async function handleAllowNotifications(): Promise<void> {
          setPermissionBusy(true)
          try {
            const result = await requestNotificationPermission()
            setPermission(result)
            if (result !== 'default') setTimeout(() => { permissionLabelRef.current?.focus() }, 0)
          } finally {
            setPermissionBusy(false)
          }
        }

        async function handleTest(): Promise<void> {
          setTesting(true)
          setStatus(null)
          setFileStatus(null)
          const latest = getSettings()
          const errors: string[] = []
          let played = false
          let notified = false
          let permissionRequest: Promise<PermissionState> | undefined
          try {
            if (!latest.soundEnabled && !latest.notifyEnabled) {
              setStatus({ kind: 'info', text: t('test.none') })
              return
            }
            if (latest.notifyEnabled && notificationSupported() && getNotificationPermission() === 'default') {
              permissionRequest = requestNotificationPermission()
            }
            if (latest.soundEnabled) {
              try {
                await playSelectedSound()
                played = true
              } catch {
                errors.push(t('test.soundFailed'))
              }
            }
            if (latest.notifyEnabled) {
              if (!notificationSupported()) {
                errors.push(t('test.notificationUnsupported'))
              } else {
                let nextPermission = getNotificationPermission()
                if (nextPermission === 'default') {
                  nextPermission = await (permissionRequest ?? requestNotificationPermission())
                }
                setPermission(nextPermission)
                if (nextPermission === 'granted') {
                  try {
                    presentNotification(t('test.title'), t('test.body'), 'chat-notifier:test')
                    notified = true
                  } catch {
                    errors.push(t('test.notificationFailed'))
                  }
                } else if (nextPermission === 'denied') {
                  errors.push(t('test.notificationBlocked'))
                } else {
                  errors.push(t('test.notificationNotAllowed'))
                }
              }
            }
            const successes: string[] = []
            if (played) successes.push(t('test.soundPlayed'))
            if (notified) successes.push(t('test.notificationSent'))
            if (errors.length > 0) {
              setStatus({ kind: 'error', text: [...successes, ...errors].join(' ') })
            } else if (played && notified) {
              setStatus({ kind: 'info', text: t('test.sent') })
            } else if (played) {
              setStatus({ kind: 'info', text: t('test.soundOnly') })
            } else if (notified) {
              setStatus({ kind: 'info', text: t('test.notificationOnly') })
            }
          } finally {
            setTesting(false)
          }
        }

        return h('div', { className: 'chat-notifier-root' },
          h('style', { key: 'style' }, CSS),
          h('h4', { className: 'chat-notifier-heading' }, t('section.title')),
          h('p', { className: 'chat-notifier-intro' }, t('section.intro')),
          h('label', { className: 'chat-notifier-check' },
            h('input', {
              type: 'checkbox',
              checked: current.soundEnabled,
              onChange: (event: any) => { updateSettings({ soundEnabled: Boolean(event.currentTarget.checked) }) },
            }),
            h('span', null, t('sound.toggle')),
          ),
          h('label', { className: 'chat-notifier-check' },
            h('input', {
              type: 'checkbox',
              checked: current.notifyEnabled,
              onChange: (event: any) => { updateSettings({ notifyEnabled: Boolean(event.currentTarget.checked) }) },
            }),
            h('span', null, t('notify.toggle')),
          ),
          h('div', { className: 'chat-notifier-permission' },
            h('div', { className: 'chat-notifier-row' },
              h('span', { className: 'chat-notifier-label' }, t('permission.label')),
              supported && h('span', {
                ref: permissionLabelRef,
                tabIndex: -1,
                className: 'chat-notifier-permission-state',
                role: 'status',
                'aria-live': 'polite',
              }, t('permission.' + permission)),
              supported && permission === 'default' && h('button', {
                type: 'button',
                className: 'chat-notifier-button',
                disabled: permissionBusy,
                onClick: () => { void handleAllowNotifications() },
              }, t(permissionBusy ? 'permission.requesting' : 'permission.allow')),
            ),
            h('p', { className: 'chat-notifier-help' },
              supported
                ? (permission === 'denied' ? t('permission.blockedHelp') : permission === 'granted' ? t('permission.grantedHelp') : t('permission.help'))
                : t('permission.unsupported'),
            ),
          ),
          h('div', { className: 'chat-notifier-field' },
            h('label', { htmlFor: soundId, className: 'chat-notifier-label' }, t('sound.label')),
            h('select', {
              id: soundId,
              className: 'chat-notifier-select',
              value: selectedSound,
              onChange: (event: any) => {
                const value = event.currentTarget.value
                if (isSoundId(value)) updateSettings({ sound: value })
              },
            }, options.map((option) => h('option', { key: option.value, value: option.value }, option.label))),
          ),
          h('div', { className: 'chat-notifier-field' },
            h('label', { htmlFor: fileId, className: 'chat-notifier-label' }, t('sound.upload')),
            h('input', {
              id: fileId,
              type: 'file',
              accept: 'audio/*',
              className: 'chat-notifier-file',
              disabled: uploading || testing,
              onChange: (event: any) => { void handleFileChange(event) },
            }),
            h('p', {
              className: 'chat-notifier-help',
              role: uploading ? 'status' : undefined,
              'aria-live': uploading ? 'polite' : undefined,
            }, uploading ? t('sound.uploading') : t('sound.uploadHint')),
            fileStatus !== null && h('p', {
              className: 'chat-notifier-status' + (fileStatus.kind === 'error' ? ' chat-notifier-status-error' : ''),
              role: fileStatus.kind === 'error' ? 'alert' : 'status',
            }, fileStatus.text),
            current.customName !== null && h('div', { className: 'chat-notifier-row' },
              h('span', { className: 'chat-notifier-custom-name' }, current.customName),
              h('button', {
                type: 'button',
                className: 'chat-notifier-button',
                disabled: uploading || testing,
                onClick: () => { void handleRemoveCustom() },
              }, t('sound.remove')),
            ),
          ),
          h('div', { className: 'chat-notifier-row' },
            h('button', {
              type: 'button',
              className: 'chat-notifier-button',
              disabled: testing || uploading || permissionBusy,
              onClick: () => { void handleTest() },
            }, t(testing ? 'test.testing' : 'test.button')),
          ),
          status !== null && h('p', {
            className: 'chat-notifier-status' + (status.kind === 'error' ? ' chat-notifier-status-error' : ''),
            role: status.kind === 'error' ? 'alert' : 'status',
          }, status.text),
        )
      }

      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config',
        key: BUNDLE,
        locale: NS,
      }, ChatNotifierSettings))
    }

    return {
      inject: ['slots', 'locale', 'sessions'],
      apply,
    }
  },
})
