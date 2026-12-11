# Claudecode_Godmode-Plus

Divisão de tarefas entre modelos para o Claude Code: no modo Auto, o **Sonnet** coordena a conversa e entrega as partes do trabalho a subagentes, com **Haiku** para buscar e ler, **Sonnet** para implementar e **Opus** só para a parte realmente difícil. Você liga e desliga quando quiser.

## Como aparece no VS Code

![GodMode no VS Code, em modo Auto, com o modelo em uso indicado](docs/img/vscode-godmode.png)

Acima da caixa de texto, o botão **Auto** e o indicador **em uso** mostram o modelo da conversa principal (em Auto, `sonnet`).

## O que faz

- **Botão na faixa acima da caixa de texto:** `✋ Manual` ou `⚡ Auto`.
- **Manual:** usa o modelo que estiver no seletor, como sempre.
- **Auto:** o seletor fica ignorado. A conversa principal roda no Sonnet, que recebe instruções para dividir tarefas de várias etapas entre subagentes e escolher o modelo de cada um. Se ele criar um subagente sem escolher o modelo, o GodMode avalia o pedido do subagente e escolhe.
- **Comando `/godmode`:** alterna entre Auto e Manual. `/godmode on` liga o Auto e `/godmode off` desliga.
- O modo escolhido fica salvo entre sessões.

Tarefas pequenas (uma resposta, uma consulta, uma edição em um arquivo) o Sonnet faz sozinho, sem criar subagentes.

## Requisitos

- Claude Code com suporte a mods de funções (hooks) com `$.model.classify`, `turn.step`, `tool.call` e `prompt.compose`.
- Testado com o Claude Code no VS Code.

## Instalação

1. Clone o repositório em uma pasta fixa, por exemplo `C:\Ferramentas\Claudecode_Godmode-Plus`.
2. Aponte a variável de ambiente `CLAUDE_CODE_PLUGIN_DIRS` para a pasta do repositório. No `settings.json` do Claude Code (`~/.claude/settings.json`):

   ```json
   {
     "env": {
       "CLAUDE_CODE_PLUGIN_DIRS": "C:/Ferramentas/Claudecode_Godmode-Plus"
     }
   }
   ```

3. Abra uma sessão nova. O botão aparece acima da caixa de texto.

Sessões já abertas não recebem a mudança: feche e abra de novo.

## Limitações

- Ligar ou desligar o Auto muda as instruções de divisão **a partir da próxima conversa**; o modelo da conversa principal muda na hora.
- Quem decide dividir é o Sonnet: em alguns pedidos ele pode preferir fazer tudo sozinho.
- O indicador mostra o modelo **pedido**. Se o Claude Code usar um modelo de reserva, a faixa não percebe.
- Um mod não consegue desativar o seletor de modelo; em Auto ele apenas é ignorado.

## Licença

MIT. Veja [LICENSE](LICENSE).
