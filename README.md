# SAGER Prototipo

Protótipo estático do SAGER, um Sistema de Apoio à Gestão de Residentes para o IF Goiano - Campus Urutaí.

## Como rodar no Windows

1. Instale o Python, se ainda não estiver instalado: https://www.python.org/downloads/
2. Baixe ou clone este repositório.
3. Dê dois cliques em `rodar.bat`.
4. Abra a página:

```text
http://127.0.0.1:5173/SAGER%20Prot%C3%B3tipo.html
```

## Como rodar manualmente

No terminal, dentro da pasta do projeto:

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

Depois acesse:

```text
http://127.0.0.1:5173/SAGER%20Prot%C3%B3tipo.html
```

## Contas de demonstração

Use qualquer senha.

| Perfil | E-mail |
| --- | --- |
| Gestor | `ana.coordenadora@ifgoiano.edu.br` |
| Supervisor | `lucia.pacheco@ifgoiano.edu.br` |
| Residente | `ana.silva@estudante.ifgoiano.edu.br` |

## Estrutura principal

- `SAGER Protótipo.html`: página principal do protótipo.
- `app.jsx`: entrada da aplicação e alternância entre perfis.
- `gestor.jsx`, `supervisor.jsx`, `resident.jsx`: telas por perfil.
- `components.jsx`: componentes compartilhados.
- `data.js`: dados demonstrativos.
- `styles.css`: estilos visuais.
- `rodar.bat`: script para iniciar o servidor local no Windows.
