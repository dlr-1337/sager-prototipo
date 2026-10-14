# SAGER — protótipo Angular

**Uma interface para explorar a gestão de residentes, as tarefas dos supervisores e a experiência do estudante.**

Protótipo frontend do Sistema de Apoio à Gestão de Residentes, contextualizado no **IF Goiano — Campus Urutaí**. Reúne jornadas para gestor, supervisor e residente, com uma API simulada no navegador e dados de demonstração persistidos em `localStorage`.

> Esta versão é uma demonstração de interface. As rotas de perfil podem ser abertas sem login; o modo mock não implementa segurança de produção nem um backend institucional.

[Perfis](#jornadas-por-perfil) · [Executar](#como-executar) · [Dados simulados](#dados-simulados) · [Integração](#contrato-para-um-backend) · [Código](#organização-do-código)

## Jornadas por perfil

| Perfil | Telas disponíveis |
| --- | --- |
| Gestor | Painel geral, residentes, supervisores, quartos e relatórios. |
| Supervisor | Painel, chamada noturna, autorizações de saída, avaliação de limpeza, advertências, residentes e relatórios. |
| Residente | Início, solicitações de saída, avisos, ranking e perfil. |

As rotas estão concentradas em [`src/app/app.routes.ts`](src/app/app.routes.ts). O layout de gestão utiliza sidebar e topbar; o residente possui um shell próprio para a experiência móvel.

## Como executar

Use Node.js compatível com Angular 21.2 e npm. O projeto declara `npm@11.11.0` em [`package.json`](package.json).

```bash
git clone https://github.com/dlr-1337/sager-prototipo.git
cd sager-prototipo
npm install
npm start
```

Abra **http://localhost:4200**. Para explorar diretamente os perfis:

| Perfil | Endereço local |
| --- | --- |
| Gestor | http://localhost:4200/gestor |
| Supervisor | http://localhost:4200/supervisor |
| Residente | http://localhost:4200/residente |

A tela de login também oferece acessos rápidos de demonstração. No modo mock, qualquer senha preenchida funciona para os acessos previstos pelo protótipo; isso não deve ser reutilizado como autenticação real.

## Dados simulados

Com `environment.mockApi = true`, um interceptor responde localmente às chamadas de `/api`. Não é necessário iniciar um servidor de dados para explorar essa versão.

```mermaid
flowchart LR
    T[Telas Angular] --> S[Serviços HTTP por domínio]
    S --> I[Interceptor da API simulada]
    I --> L[(localStorage)]
```

Para restaurar o conjunto inicial, execute no console do navegador aberto na aplicação:

```javascript
localStorage.removeItem('sager.mock.database.v2');
location.reload();
```

Esse comando remove os registros da demonstração naquele navegador. Não use dados pessoais reais para testar um protótipo que permite acesso direto às telas.

## Contrato para um backend

Os serviços HTTP foram organizados para uma API em `/api`. A configuração `mockApi` fica em [`src/environments/environment.ts`](src/environments/environment.ts). Desativá-la apenas deixa de interceptar as chamadas: **não cria nem configura um backend por conta própria**.

O contrato de login documentado é:

```http
POST /api/auth/login
```

Formato esperado da resposta:

```json
{
  "token": "TOKEN_DE_EXEMPLO",
  "user": {
    "id": 1,
    "name": "Pessoa de Demonstração",
    "email": "pessoa@exemplo.invalid",
    "role": "gestor"
  }
}
```

O interceptor envia o token como `Authorization: Bearer <token>`, utilizando o armazenamento local previsto pelo protótipo. Uma implantação real precisa de uma estratégia própria de sessão, autorização no servidor e proteção dos dados; esse contrato de apresentação não representa uma validação de segurança.

## Organização do código

| Caminho em `src/app` | Responsabilidade |
| --- | --- |
| `core/models` | Contratos TypeScript por domínio. |
| `core/services/api` | Serviços HTTP. |
| `core/interceptors` | Interceptor de autenticação. |
| `core/mock` | Dados e respostas da API simulada. |
| `auth/login` | Tela de acesso. |
| `components/ui` | Componentes visuais reutilizáveis. |
| `components/state` | Estados de carregamento, erro e vazio. |
| `components/layout` | Sidebar, topbar e shell do residente. |
| `modules/gestor` | Jornada de gestão. |
| `modules/supervisor` | Operação e acompanhamento. |
| `modules/residente` | Experiência do estudante. |

Os tokens visuais, o reset e os utilitários globais estão em `src/styles.css`.

## Stack e verificação

**Angular 21.2, TypeScript 5.9, RxJS, CSS e Vitest**, conforme o manifesto do projeto.

```bash
npm run build
npm test -- --watch=false
```

O script `watch` mantém a compilação de desenvolvimento acompanhando mudanças. Use o protótipo para avaliar navegação, linguagem, estados e fluxos antes de implementar ou homologar integrações reais.
