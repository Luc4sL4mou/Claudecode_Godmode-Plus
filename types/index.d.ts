export type Model = 'haiku' | 'sonnet' | 'opus'

declare module 'claude-code' {
  interface PluginState {
    godmode: { isAuto: boolean; model: Model | null; running: string | null }
  }
}
