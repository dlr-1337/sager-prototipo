# SAGER Protótipo Angular

Frontend Angular do SAGER, Sistema de Apoio à Gestão de Residentes para o IF Goiano - Campus Urutaí.

## Como rodar

```powershell
npm install
npm start
```

Depois acesse:

```text
http://localhost:4200
```

## Contas de demonstração

Use qualquer senha.

| Perfil | E-mail |
| --- | --- |
| Gestor | `ana.coordenadora@ifgoiano.edu.br` |
| Supervisor | `lucia.pacheco@ifgoiano.edu.br` |
| Residente | `ana.silva@estudante.ifgoiano.edu.br` |

## Estrutura

- `src/app/core/models`: contratos TypeScript do domínio.
- `src/app/core/data`: dados mockados tipados enquanto o backend não existe.
- `src/app/core/services`: autenticação demo, dados do SAGER, tema e toast.
- `src/app/shared`: componentes visuais e utilitários reutilizáveis.
- `src/app/layout`: shells de navegação administrativo e residente.
- `src/app/features`: telas por perfil.

## Scripts úteis

```powershell
npm run build
npm test -- --watch=false
```

## Backend futuro

Os componentes consomem `SagerDataService`. Para integrar com backend, substitua a implementação interna desse serviço por chamadas `HttpClient`, preservando os métodos públicos usados pelas telas.
