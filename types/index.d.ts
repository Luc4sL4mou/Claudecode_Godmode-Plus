export type Model = 'haiku' | 'sonnet' | 'opus'

declare module 'claude-code' {
  interface PluginState {
    godmode: { isAuto: boolean; running: string | null }
  }
}
