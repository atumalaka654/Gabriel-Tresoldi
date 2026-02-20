# Lista de Tarefas (projeto simples)

Projeto mínimo solicitado: aplicação web simples em HTML/CSS/JS que permite adicionar tarefas, com validação e feedback.

Estrutura criada:
- index.html — página principal e formulário
- css/style.css — estilos
- js/script.js — lógica (tarefas, validação, DOM, eventos)

Como testar:
1. Abra o arquivo `index.html` no navegador (duplo clique ou via terminal).

Exemplo de comando PowerShell para abrir no navegador padrão (execute na pasta do projeto):

```powershell
Start-Process .\index.html
```

Persistência
-----------
Este projeto agora salva as tarefas no `localStorage` do navegador. As tarefas adicionadas permanecem após recarregar a página ou fechar/abrir o navegador no mesmo computador e perfil do navegador.

Checklist de requisitos (status):
- Organização de pastas (css/ e js/) — Done
- JS conectado corretamente ao HTML — Done
- Uso de variáveis, array `tarefas`, funções — Done
- Manipulação do DOM (querySelector, textContent, classList) — Done
- Eventos com addEventListener e preventDefault — Done
- Validação com trim() e mensagem no DOM — Done

Observações:
- Implementei um botão "Remover" por item como melhoria opcional (não requerido, mas útil).
- Persistência com `localStorage` — Done
- Se quiser, posso adicionar testes automatizados ou sincronização entre abas.
 - Melhorias de acessibilidade no modal de confirmação: foco inicial, trap de foco (Tab) e restauração do foco ao fechar — Done
