# SAGER Protótipo Angular

Frontend Angular do SAGER, Sistema de Apoio à Gestão de Residentes para o IF Goiano · Campus Urutaí.

## Como Rodar

```powershell
npm install
npm start
```

Depois acesse:

```text
http://localhost:4200
```

Como este projeto é um protótipo, as telas de perfil também podem ser abertas diretamente pela URL, sem login:

```text
http://localhost:4200/gestor
http://localhost:4200/supervisor
http://localhost:4200/residente
```

## Dados Mockados

O protótipo vem com uma API mockada no frontend (`environment.mockApi = true`). As chamadas para `/api` são respondidas localmente e os dados ficam salvos no `localStorage`.

Acessos rápidos na tela de login:

```text
ana.coordenadora@ifgoiano.edu.br
lucia.pacheco@ifgoiano.edu.br
ana.silva@estudante.ifgoiano.edu.br
```

Qualquer senha preenchida funciona no modo mockado.

Para resetar os dados do protótipo, execute no console do navegador:

```js
localStorage.removeItem('sager.mock.database.v2');
location.reload();
```

## Backend

Todas as telas usam contratos HTTP preparados para uma API em `/api`. Para conectar um backend real, desative `mockApi` em `src/environments/environment.ts`.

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

O token é armazenado no `localStorage` e enviado como `Authorization: Bearer <token>` pelo interceptor.

## Estrutura

- `src/app/core/models`: contratos TypeScript separados por domínio.
- `src/app/core/services/api`: serviços HTTP por domínio, apontando para `/api`.
- `src/app/core/interceptors`: interceptor de autenticação.
- `src/app/core/mock`: dados e interceptor da API mockada do protótipo.
- `src/app/auth/login`: tela de login fora dos módulos de perfil.
- `src/app/components/ui`: componentes visuais reutilizáveis e CSS global de UI.
- `src/app/components/state`: estados de loading, erro e vazio.
- `src/app/components/layout`: sidebar, topbar e shell mobile do residente.
- `src/app/modules/gestor`: telas do perfil gestor.
- `src/app/modules/supervisor`: telas do perfil supervisor.
- `src/app/modules/residente`: telas do perfil residente.
- `src/styles.css`: tokens, reset/base e utilitários globais mínimos.

## Scripts Úteis

```powershell
npm run build
npm test -- --watch=false
```
