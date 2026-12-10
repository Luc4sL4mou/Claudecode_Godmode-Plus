# Claudecode_Godmode-Plus

Modo automático de modelo para o Claude Code: cada pedido é avaliado e a conversa roda em **Haiku** (tarefa simples), **Sonnet** (tarefa média) ou **Opus** (tarefa complexa). Você liga e desliga quando quiser.

## Como aparece no VS Code

![GodMode no VS Code, em modo Auto, com o modelo em uso indicado](docs/img/vscode-godmode.png)

Acima da caixa de texto, o botão **Auto** e o indicador **em uso: haiku** mostram o modelo que a conversa está usando naquele momento.

## O que faz

- **Botão na faixa acima da caixa de texto:** `✋ Manual` ou `⚡ Auto`.
- **Manual:** usa o modelo que estiver no seletor, como sempre.
- **Auto:** o seletor fica ignorado, e a faixa mostra o modelo em uso, por exemplo `em uso: opus`.
- **Comando `/godmode`:** alterna entre Auto e Manual. `/godmode on` liga o Auto e `/godmode off` desliga.
- O modo escolhido fica salvo entre sessões.

Um pedido curto de continuação ("sim, pode fazer") mantém o modelo da tarefa anterior, para não cair no Haiku no meio de algo difícil.

Subagentes mantêm o modelo com que foram iniciados.

## Requisitos

- Claude Code com suporte a mods de funções (hooks) com `$.model.classify` e `turn.step`.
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

- A troca acontece **por pedido**, não no meio de uma resposta.
- Trocar de modelo no meio de uma conversa longa perde o cache, então o Auto pode gastar mais nesse caso.
- O indicador mostra o modelo **pedido**. Se o Claude Code usar um modelo de reserva, a faixa não percebe.
- Um mod não consegue desativar o seletor de modelo; em Auto ele apenas é ignorado.

## Licença

MIT. Veja [LICENSE](LICENSE).
