# SAGER Prototipo Angular

Frontend Angular do SAGER, Sistema de Apoio a Gestao de Residentes para o IF Goiano - Campus Urutai.

## Como Rodar

```powershell
npm install
npm start
```

Depois acesse:

```text
http://localhost:4200
```

## Backend

O frontend nao possui dados fixos nem contas preconfiguradas. Todas as telas usam contratos HTTP preparados para uma API em `/api`.

Login esperado:

```http
POST /api/auth/login
```

Resposta esperada:

```json
{
  "token": "jwt-ou-token-equivalente",
  "user": {
    "id": 1,
    "name": "Nome",
    "email": "nome@ifgoiano.edu.br",
    "role": "gestor"
  }
}
```

O token e armazenado no `localStorage` e enviado como `Authorization: Bearer <token>` pelo interceptor.

## Estrutura

- `src/app/core/models`: contratos TypeScript separados por dominio.
- `src/app/core/services/api`: servicos HTTP por dominio, apontando para `/api`.
- `src/app/core/guards`: protecao de rotas por perfil.
- `src/app/core/interceptors`: interceptor de autenticacao.
- `src/app/auth/login`: tela de login fora dos modulos de perfil.
- `src/app/components/ui`: componentes visuais reutilizaveis e CSS global de UI.
- `src/app/components/state`: estados de loading, erro e vazio.
- `src/app/components/layout`: sidebar, topbar e shell mobile do residente.
- `src/app/modules/gestor`: telas do perfil gestor.
- `src/app/modules/supervisor`: telas do perfil supervisor.
- `src/app/modules/residente`: telas do perfil residente.
- `src/styles.css`: tokens, reset/base e utilitarios globais minimos.

## Scripts Uteis

```powershell
npm run build
npm test -- --watch=false
```
