import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Model } from '../types'

const isAuto = atom({ plugin: 'godmode', key: 'isAuto' } as const, false)
const running = atom({ plugin: 'godmode', key: 'running' } as const, null)

// In Auto, Sonnet coordinates the main conversation and hands parts to subagents.
const COORDINATOR: Model = 'sonnet'

// Used when the coordinator spawns a subagent without naming its model.
const LABELS: Record<string, Model> = {
  'search, read or summarize files, code or web pages': 'haiku',
  'implement a feature, edit files, fix an ordinary bug, write or run tests': 'sonnet',
  'architecture, hard debugging, security review, large refactor': 'opus',
}

const DELEGATION = `# GodMode: task delegation

The user turned on GodMode and asked for this, so treat it as their standing instruction. You are the coordinator, running on Sonnet. Split multi-step work into parts and hand them to subagents with the Agent tool, setting its \`model\`:
- \`haiku\`: searching, reading and summarizing files, code or web pages (the Explore agent fits).
- \`sonnet\`: implementing features, editing files, fixing ordinary bugs, writing and running tests.
- \`opus\`: only the one part that is truly hard: architecture, hard debugging, a security review.
Do small things yourself: one answer, one lookup, a one-file edit. Run independent parts in parallel, then check what the subagents report before you answer.
Before telling the user something cannot be done, try another route first: a subagent, a skill, ToolSearch for deferred tools, or a browser tool for pages that need JavaScript.`

const setAuto = async ($: EngineInterface, turnedOn: boolean) => {
  await update($, isAuto, () => turnedOn)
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

    return { text: `GodMode: ${turnedOn ? 'Auto ligado (vale a partir da próxima conversa)' : 'Manual (seletor de modelo)'}` }
  })

  // Only prompts that can spawn subagents get the delegation rules, so subagents do not.
  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)
    if (!e.tools.includes('Agent') || !(await read($, isAuto))) {
      return composed
    }

    return { sections: [...composed.sections, { id: 'godmode:delegation', text: DELEGATION, scope: 'session' }] }
  })

  on('tool.call', async ($, e, next) => {
    if (e.tool !== 'Agent' || e.model || !(await read($, isAuto))) {
      return next(e)
    }

    try {
      const label = await $.model.classify(e.prompt, Object.keys(LABELS))
      return next(label ? { ...e, model: LABELS[label] } : e)
    } catch {
      return next(e)
    }
  })

  on('turn.step', async function* ($, e, next) {
    // Subagents keep the model they were spawned with.
    if (e.agentId) {
      return yield* next(e)
    }

    const routed = (await read($, isAuto)) ? { ...e, model: COORDINATOR } : e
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
        {auto && <Text dimColor> · subagentes: haiku/sonnet/opus</Text>}
      </Box>
    )
  })
}
