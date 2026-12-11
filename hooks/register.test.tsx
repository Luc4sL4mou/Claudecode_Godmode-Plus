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

test('auto runs the main loop on sonnet and leaves subagents alone', async ($, on) => {
  const asked: string[] = []
  on('store.set', () => ({ value: undefined }))
  on('turn.step', async function* (_, e) {
    asked.push(e.model)

    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [] }
  })

  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'toggle' })

  const step = { turnId: 't', index: 0, model: 'opus', messageCount: 1 }
  for (const input of [step, { ...step, agentId: 'a', model: 'haiku' }]) {
    for await (const _ of $.turn.step(input)) {
    }
  }

  expect(asked).toEqual(['sonnet', 'haiku'])
  expect((await ui.find({ type: 'Text', text: /em uso/ }))?.text).toContain('sonnet')
  await ui.unmount()
})

test('auto picks a model for a subagent spawned without one and keeps a named one', async ($, on) => {
  const spawned: unknown[] = []
  on('store.set', () => ({ value: undefined }))
  on('model.classify', (_, e) => ({ value: e.labels[0] }))
  on('tool.call', (_, e) => {
    spawned.push((e as { model?: string }).model)

    return { result: '' } as never
  })

  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'toggle' })
  const call = { tool: 'Agent', description: 'ler', prompt: 'leia os arquivos' } as const
  await $.tool.call(call as never)
  await $.tool.call({ ...call, model: 'opus' } as never)

  expect(spawned).toEqual(['haiku', 'opus'])
  await ui.unmount()
})

test('auto adds the delegation rules only where subagents can be spawned', async ($, on) => {
  on('store.set', () => ({ value: undefined }))
  on('prompt.compose', () => ({ sections: [{ id: 'intro', text: 'x', scope: 'shared' }] }))

  const ui = await $.ui.mount(BAND)
  const ids = async (tools: string[]) =>
    (await $.prompt.compose({ tools, model: 'claude-sonnet-5-5', promptModel: 'claude-sonnet-5-5', surfaces: [], outputStyle: null, traits: [] } as never)).sections.map(s => s.id)

  expect(await ids(['Agent'])).toEqual(['intro'])
  await ui.press({ key: 'toggle' })
  expect(await ids(['Agent'])).toEqual(['intro', 'godmode:delegation'])
  expect(await ids(['Read'])).toEqual(['intro'])
  await ui.unmount()
})
