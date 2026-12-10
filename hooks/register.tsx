import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Model } from '../types'

const isAuto = atom({ plugin: 'godmode', key: 'isAuto' } as const, false)
const model = atom({ plugin: 'godmode', key: 'model' } as const, null)
const running = atom({ plugin: 'godmode', key: 'running' } as const, null)

// "follow-up" keeps the previous choice, so a bare "yes, do it" does not drop to Haiku.
const LABELS: Record<string, Model | null> = {
  'simple: question, lookup, rename or mechanical edit': 'haiku',
  'medium: implement a feature, fix an ordinary bug, write tests': 'sonnet',
  'complex: architecture, hard debugging, security, large refactor': 'opus',
  'follow-up: short approval or continuation of the previous task': null,
}

const setAuto = async ($: EngineInterface, turnedOn: boolean) => {
  await update($, isAuto, () => turnedOn)
  await update($, model, () => null)
  await $.store.set('isAuto', turnedOn)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'godmode',
      description: 'Liga ou desliga o modo automático de modelo (on, off ou nada para alternar)',
    })

    const saved = (await $.store.get('isAuto')) === true
    await update($, isAuto, () => saved)

    return next(e)
  })

  on('command.run', { command: 'godmode' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    const turnedOn = word === '' ? !(await read($, isAuto)) : word === 'on'
    await setAuto($, turnedOn)

    return { text: `GodMode: ${turnedOn ? 'Auto ligado' : 'Manual (seletor de modelo)'}` }
  })

  on('prompt.submit', async ($, e, next) => {
    if (e.command || e.isMeta || !(await read($, isAuto))) {
      return next(e)
    }

    try {
      const label = await $.model.classify(e.text, Object.keys(LABELS))
      const picked = label === undefined ? null : LABELS[label]

      if (picked) {
        await update($, model, () => picked)
      }
    } catch {
      $.ui.toast('GodMode: não consegui avaliar a tarefa, mantive o modelo')
    }

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const picked = await read($, model)

    // Subagents keep the model they were started with.
    if (e.agentId) {
      return yield* next(e)
    }

    const routed =
      picked && (await read($, isAuto))
        ? { ...e, model: picked, effort: picked === 'haiku' ? undefined : e.effort }
        : e
    await update($, running, () => routed.model)

    return yield* next(routed)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    const auto = await read($, isAuto)
    const used = await read($, running)
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box>
        <Text dimColor>GodMode </Text>
        <Button
          key="toggle"
          label={auto ? '⚡ Auto' : '✋ Manual'}
          onPress={async () => setAuto($, !(await read($, isAuto)))}
        />
        <Text dimColor>
          {auto ? ' (seletor de modelo ignorado)' : ' usando o modelo do seletor'}
        </Text>
        <Text bold> · em uso: {used ?? 'aguardando'}</Text>
      </Box>
    )
  })
}
