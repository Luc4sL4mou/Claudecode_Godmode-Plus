import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'godmode',
  surface: 'vscode',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 5,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 5 },
    view: {},
  },
} as const

test('the button toggles between manual and auto and remembers it', async ($, on) => {
  const saved: unknown[] = []
  on('store.set', (_, e) => {
    saved.push(e.value)

    return { value: undefined }
  })

  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text', text: /seletor/ }))?.text).toContain('usando')

  await ui.press({ key: 'toggle' })
  expect((await ui.find({ type: 'Text', text: /seletor/ }))?.text).toContain('ignorado')

  await ui.press({ key: 'toggle' })
  expect(saved).toEqual([true, false])
  await ui.unmount()
})

test('auto routes the main loop to the picked model and leaves subagents alone', async ($, on) => {
  const asked: string[] = []
  on('store.set', () => ({ value: undefined }))
  on('model.classify', (_, e) => ({ value: e.labels[2] }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.step', async function* (_, e) {
    asked.push(e.model)

    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [] }
  })

  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'toggle' })
  await $.prompt.submit({ text: 'redesenhe a arquitetura', wait: false })

  const step = { turnId: 't', index: 0, model: 'sonnet', messageCount: 1 }
  for (const input of [step, { ...step, agentId: 'a' }]) {
    const stream = $.turn.step(input)
    for await (const _ of stream) {
    }
  }

  expect(asked).toEqual(['opus', 'sonnet'])
  expect((await ui.find({ type: 'Text', text: /em uso/ }))?.text).toContain('opus')
  await ui.unmount()
})
