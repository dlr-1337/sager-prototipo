import type { SagerDataset } from '../models/sager.models';

const baseData = {
  // Blocos: R3 (10 quartos masc.), R2 (6 quartos masc.), F1 (8 quartos fem.)
  blocks: [
    { id: "R3", name: "R3", gender: "Masculino", rooms: 10, label: "Bloco R3 — Masculino" },
    { id: "R2", name: "R2", gender: "Masculino", rooms: 6, label: "Bloco R2 — Masculino" },
    { id: "F1", name: "F1", gender: "Feminino", rooms: 8, label: "Bloco F1 — Feminino" },
  ],

  residents: [
    // F1 — Feminino
    { id: 1, name: "Ana Carolina Silva", room: "F1-201", block: "F1", course: "Téc. Agropecuária", year: "2º ano", age: 16, minor: true, photo: "AC", status: "Presente", warnings: 0, score: 9.2, rank: 3, phone: "(64) 9 9912-4452", email: "ana.silva@estudante.ifgoiano.edu.br", responsible: "Maria Silva — (64) 9 9912-0011", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: null },
    { id: 3, name: "Camila Oliveira Rocha", room: "F1-202", block: "F1", course: "Bach. Agronomia", year: "2º ano", age: 19, minor: false, photo: "CR", status: "Presente", warnings: 0, score: 9.7, rank: 1, phone: "(64) 9 9100-3344", email: "camila.rocha@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2024-08-01", lastWarning: null },
    { id: 5, name: "Eduarda Martins Sousa", room: "F1-203", block: "F1", course: "Téc. Informática", year: "2º ano", age: 17, minor: true, photo: "ES", status: "Presente", warnings: 0, score: 9.0, rank: 4, phone: "(64) 9 8821-5544", email: "eduarda.sousa@estudante.ifgoiano.edu.br", responsible: "Ricardo Sousa — (64) 9 8821-5500", medical: "Alergia a amendoim", since: "2024-02-15", lastWarning: null },
    { id: 7, name: "Gabriela Nunes Faria", room: "F1-204", block: "F1", course: "Téc. Agropecuária", year: "3º ano", age: 17, minor: true, photo: "GF", status: "Presente", warnings: 1, score: 8.1, rank: 9, phone: "(64) 9 9011-3322", email: "gabriela.faria@estudante.ifgoiano.edu.br", responsible: "Solange Faria — (64) 9 9011-3300", medical: "Nenhuma observação", since: "2023-02-20", lastWarning: "2026-03-30" },
    { id: 9, name: "Isabela Rodrigues Mota", room: "F1-205", block: "F1", course: "Bach. Agronomia", year: "1º ano", age: 18, minor: false, photo: "IM", status: "Presente", warnings: 0, score: 8.7, rank: 6, phone: "(64) 9 9445-6677", email: "isabela.mota@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2025-08-05", lastWarning: null },
    { id: 11, name: "Júlia Mendes Cabral", room: "F1-206", block: "F1", course: "Téc. Informática", year: "1º ano", age: 15, minor: true, photo: "JC", status: "Presente", warnings: 0, score: 9.1, rank: 5, phone: "(64) 9 9221-7788", email: "julia.cabral@estudante.ifgoiano.edu.br", responsible: "Vera Cabral — (64) 9 9221-7700", medical: "Nenhuma observação", since: "2025-02-10", lastWarning: null },
    { id: 12, name: "Larissa Queiroz Brito", room: "F1-207", block: "F1", course: "Téc. Agropecuária", year: "3º ano", age: 18, minor: false, photo: "LB", status: "Presente", warnings: 0, score: 8.5, rank: 11, phone: "(64) 9 9332-4455", email: "larissa.brito@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2023-02-20", lastWarning: null },
    { id: 13, name: "Marina Tavares Lopes", room: "F1-208", block: "F1", course: "Bach. Sist. Informação", year: "2º ano", age: 17, minor: true, photo: "ML", status: "Ausente justificado", warnings: 0, score: 8.8, rank: 10, phone: "(64) 9 9554-1122", email: "marina.lopes@estudante.ifgoiano.edu.br", responsible: "Paula Lopes — (64) 9 9554-1100", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: null },

    // R3 — Masculino (10 quartos)
    { id: 14, name: "Lucas Bernardes Reis", room: "R3-101", block: "R3", course: "Téc. Agropecuária", year: "1º ano", age: 15, minor: true, photo: "LR", status: "Presente", warnings: 0, score: 8.6, rank: 12, phone: "(62) 9 9123-4567", email: "lucas.reis@estudante.ifgoiano.edu.br", responsible: "Renato Reis — (62) 9 9123-4500", medical: "Nenhuma observação", since: "2025-02-10", lastWarning: null },
    { id: 15, name: "Mateus Carvalho Diniz", room: "R3-102", block: "R3", course: "Téc. Informática", year: "2º ano", age: 17, minor: true, photo: "MD", status: "Presente", warnings: 0, score: 8.0, rank: 14, phone: "(62) 9 9456-7788", email: "mateus.diniz@estudante.ifgoiano.edu.br", responsible: "Sandra Diniz — (62) 9 9456-7700", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: null },
    { id: 16, name: "Nícolas Ribeiro Alves", room: "R3-103", block: "R3", course: "Bach. Agronomia", year: "1º ano", age: 18, minor: false, photo: "NA", status: "Presente", warnings: 0, score: 8.2, rank: 13, phone: "(62) 9 9567-2211", email: "nicolas.alves@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2025-08-05", lastWarning: null },
    { id: 4, name: "Diego Almeida Pereira", room: "R3-104", block: "R3", course: "Téc. Agropecuária", year: "1º ano", age: 16, minor: true, photo: "DP", status: "Ausente sem justificativa", warnings: 2, score: 6.8, rank: 18, phone: "(62) 9 9842-7711", email: "diego.pereira@estudante.ifgoiano.edu.br", responsible: "Lúcia Pereira — (62) 9 9842-7700", medical: "Nenhuma observação", since: "2025-02-10", lastWarning: "2026-04-22" },
    { id: 2, name: "Bruno Henrique Costa", room: "R3-105", block: "R3", course: "Téc. Informática", year: "3º ano", age: 17, minor: true, photo: "BC", status: "Ausente justificado", warnings: 1, score: 8.4, rank: 7, phone: "(62) 9 8765-1133", email: "bruno.costa@estudante.ifgoiano.edu.br", responsible: "José Costa — (62) 9 8765-1100", medical: "Asma leve. Inalador no quarto.", since: "2023-02-20", lastWarning: "2026-04-12" },
    { id: 6, name: "Fábio Junior Lima", room: "R3-106", block: "R3", course: "Bach. Sist. Informação", year: "3º ano", age: 20, minor: false, photo: "FL", status: "Presente", warnings: 0, score: 8.9, rank: 5, phone: "(62) 9 9988-7766", email: "fabio.lima@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2023-08-01", lastWarning: null },
    { id: 8, name: "Henrique Souza Vieira", room: "R3-107", block: "R3", course: "Téc. Informática", year: "1º ano", age: 15, minor: true, photo: "HV", status: "Presente", warnings: 0, score: 9.3, rank: 2, phone: "(62) 9 9234-1122", email: "henrique.vieira@estudante.ifgoiano.edu.br", responsible: "Marcos Vieira — (62) 9 9234-1100", medical: "Nenhuma observação", since: "2025-02-10", lastWarning: null },
    { id: 10, name: "João Pedro Andrade", room: "R3-108", block: "R3", course: "Téc. Agropecuária", year: "2º ano", age: 16, minor: true, photo: "JA", status: "Presente", warnings: 0, score: 8.3, rank: 8, phone: "(62) 9 9778-5544", email: "joao.andrade@estudante.ifgoiano.edu.br", responsible: "Patricia Andrade — (62) 9 9778-5500", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: null },
    { id: 17, name: "Otávio Pires Mota", room: "R3-109", block: "R3", course: "Téc. Agropecuária", year: "3º ano", age: 19, minor: false, photo: "OM", status: "Presente", warnings: 0, score: 7.8, rank: 16, phone: "(62) 9 9678-3322", email: "otavio.mota@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2023-02-20", lastWarning: null },
    { id: 18, name: "Pedro Henrique Vasques", room: "R3-110", block: "R3", course: "Bach. Sist. Informação", year: "2º ano", age: 17, minor: true, photo: "PV", status: "Ausente sem justificativa", warnings: 1, score: 7.4, rank: 17, phone: "(62) 9 9789-4433", email: "pedro.vasques@estudante.ifgoiano.edu.br", responsible: "Rita Vasques — (62) 9 9789-4400", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: "2026-04-10" },

    // R2 — Masculino (6 quartos)
    { id: 19, name: "Rafael Cordeiro Santos", room: "R2-201", block: "R2", course: "Téc. Informática", year: "3º ano", age: 18, minor: false, photo: "RS", status: "Presente", warnings: 0, score: 8.4, rank: 13, phone: "(62) 9 9890-5544", email: "rafael.santos@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2023-02-20", lastWarning: null },
    { id: 20, name: "Samuel Borges Lacerda", room: "R2-202", block: "R2", course: "Téc. Agropecuária", year: "2º ano", age: 16, minor: true, photo: "SL", status: "Presente", warnings: 0, score: 8.1, rank: 15, phone: "(62) 9 9901-6655", email: "samuel.lacerda@estudante.ifgoiano.edu.br", responsible: "Bruno Lacerda — (62) 9 9901-6600", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: null },
    { id: 21, name: "Thiago Oliveira Reis", room: "R2-203", block: "R2", course: "Bach. Agronomia", year: "3º ano", age: 20, minor: false, photo: "TR", status: "Presente", warnings: 0, score: 9.0, rank: 4, phone: "(62) 9 9012-7766", email: "thiago.reis@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2023-02-20", lastWarning: null },
    { id: 22, name: "Vinícius Almeida Cruz", room: "R2-204", block: "R2", course: "Téc. Informática", year: "1º ano", age: 15, minor: true, photo: "VC", status: "Presente", warnings: 0, score: 8.7, rank: 11, phone: "(62) 9 9234-8877", email: "vinicius.cruz@estudante.ifgoiano.edu.br", responsible: "Carla Cruz — (62) 9 9234-8800", medical: "Nenhuma observação", since: "2025-02-10", lastWarning: null },
    { id: 23, name: "Wesley Furtado Neto", room: "R2-205", block: "R2", course: "Téc. Agropecuária", year: "2º ano", age: 17, minor: true, photo: "WN", status: "Ausente justificado", warnings: 0, score: 7.9, rank: 19, phone: "(62) 9 9345-9988", email: "wesley.neto@estudante.ifgoiano.edu.br", responsible: "Diná Neto — (62) 9 9345-9900", medical: "Nenhuma observação", since: "2024-02-15", lastWarning: null },
    { id: 24, name: "Yuri Bessa Cavalcante", room: "R2-206", block: "R2", course: "Bach. Sist. Informação", year: "3º ano", age: 19, minor: false, photo: "YC", status: "Presente", warnings: 0, score: 8.2, rank: 14, phone: "(62) 9 9456-1100", email: "yuri.cavalcante@estudante.ifgoiano.edu.br", responsible: "—", medical: "Nenhuma observação", since: "2023-02-20", lastWarning: null },
  ],

  rooms: [
    // R3 (10)
    { id: 1, number: "R3-101", block: "R3", capacity: 4, occupants: 1, score: 8.6, lastClean: "2026-04-22", floor: "1º piso" },
    { id: 2, number: "R3-102", block: "R3", capacity: 4, occupants: 1, score: 8.0, lastClean: "2026-04-21", floor: "1º piso" },
    { id: 3, number: "R3-103", block: "R3", capacity: 4, occupants: 1, score: 8.2, lastClean: "2026-04-22", floor: "1º piso" },
    { id: 4, number: "R3-104", block: "R3", capacity: 4, occupants: 1, score: 7.2, lastClean: "2026-04-20", floor: "1º piso" },
    { id: 5, number: "R3-105", block: "R3", capacity: 4, occupants: 1, score: 8.4, lastClean: "2026-04-22", floor: "1º piso" },
    { id: 6, number: "R3-106", block: "R3", capacity: 4, occupants: 1, score: 8.9, lastClean: "2026-04-22", floor: "1º piso" },
    { id: 7, number: "R3-107", block: "R3", capacity: 4, occupants: 1, score: 9.3, lastClean: "2026-04-23", floor: "2º piso" },
    { id: 8, number: "R3-108", block: "R3", capacity: 4, occupants: 1, score: 8.3, lastClean: "2026-04-21", floor: "2º piso" },
    { id: 9, number: "R3-109", block: "R3", capacity: 4, occupants: 1, score: 7.8, lastClean: "2026-04-21", floor: "2º piso" },
    { id: 10, number: "R3-110", block: "R3", capacity: 4, occupants: 1, score: 7.4, lastClean: "2026-04-20", floor: "2º piso" },
    // R2 (6)
    { id: 11, number: "R2-201", block: "R2", capacity: 4, occupants: 1, score: 8.4, lastClean: "2026-04-22", floor: "1º piso" },
    { id: 12, number: "R2-202", block: "R2", capacity: 4, occupants: 1, score: 8.1, lastClean: "2026-04-21", floor: "1º piso" },
    { id: 13, number: "R2-203", block: "R2", capacity: 4, occupants: 1, score: 9.0, lastClean: "2026-04-23", floor: "1º piso" },
    { id: 14, number: "R2-204", block: "R2", capacity: 4, occupants: 1, score: 8.7, lastClean: "2026-04-22", floor: "2º piso" },
    { id: 15, number: "R2-205", block: "R2", capacity: 4, occupants: 1, score: 7.9, lastClean: "2026-04-21", floor: "2º piso" },
    { id: 16, number: "R2-206", block: "R2", capacity: 4, occupants: 1, score: 8.2, lastClean: "2026-04-22", floor: "2º piso" },
    // F1 (8)
    { id: 17, number: "F1-201", block: "F1", capacity: 4, occupants: 1, score: 9.2, lastClean: "2026-04-23", floor: "2º piso" },
    { id: 18, number: "F1-202", block: "F1", capacity: 4, occupants: 1, score: 9.7, lastClean: "2026-04-24", floor: "2º piso" },
    { id: 19, number: "F1-203", block: "F1", capacity: 4, occupants: 1, score: 9.0, lastClean: "2026-04-22", floor: "2º piso" },
    { id: 20, number: "F1-204", block: "F1", capacity: 4, occupants: 1, score: 8.1, lastClean: "2026-04-21", floor: "2º piso" },
    { id: 21, number: "F1-205", block: "F1", capacity: 4, occupants: 1, score: 8.7, lastClean: "2026-04-22", floor: "2º piso" },
    { id: 22, number: "F1-206", block: "F1", capacity: 4, occupants: 1, score: 9.1, lastClean: "2026-04-23", floor: "2º piso" },
    { id: 23, number: "F1-207", block: "F1", capacity: 4, occupants: 1, score: 8.5, lastClean: "2026-04-22", floor: "2º piso" },
    { id: 24, number: "F1-208", block: "F1", capacity: 4, occupants: 1, score: 8.8, lastClean: "2026-04-22", floor: "2º piso" },
  ],

  supervisors: [
    { id: 1, name: "Lúcia Helena Pacheco", email: "lucia.pacheco@ifgoiano.edu.br", phone: "(64) 9 9911-2233", shift: "Diurno", since: "2021-03-10", active: true },
    { id: 2, name: "Roberto Carlos Mendes", email: "roberto.mendes@ifgoiano.edu.br", phone: "(64) 9 9822-4411", shift: "Noturno", since: "2019-08-15", active: true },
    { id: 3, name: "Fernanda Aguiar Lopes", email: "fernanda.lopes@ifgoiano.edu.br", phone: "(64) 9 9733-5522", shift: "Noturno", since: "2022-02-01", active: true },
    { id: 4, name: "Carlos Eduardo Tavares", email: "carlos.tavares@ifgoiano.edu.br", phone: "(64) 9 9644-6633", shift: "Diurno", since: "2020-09-22", active: false },
  ],
  exitTypeRules: {
    "Curta": {
      label: "Curta",
      summary: "Até 3 horas",
      authorization: "Sem autorização dos pais",
      channels: ["WhatsApp"],
      needsFamilyAuthorization: false,
    },
    "Breve": {
      label: "Breve",
      summary: "Mais de 3 horas, retorno no mesmo dia",
      authorization: "Sem autorização dos pais",
      channels: ["WhatsApp"],
      needsFamilyAuthorization: false,
    },
    "Pernoite": {
      label: "Pernoite",
      summary: "Pode durar vários dias",
      authorization: "Exige ligação e assinatura do documento",
      channels: ["WhatsApp", "Ligação", "Documento"],
      needsFamilyAuthorization: true,
    },
    "Ir para casa": {
      label: "Ir para casa",
      summary: "Aluno indo para casa dos pais",
      authorization: "Notifica os responsáveis",
      channels: ["WhatsApp", "Responsáveis"],
      needsFamilyAuthorization: true,
    },
  },
  exitRequests: [
    { id: 101, residentId: 4, residentName: "Diego Almeida Pereira", room: "R3-104", type: "Curta", out: "2026-04-26 14:00", back: "2026-04-26 18:30", reason: "Consulta médica em Urutaí", status: "Pendente", created: "2026-04-25 19:12", responsibleConfirmed: true },
    { id: 102, residentId: 7, residentName: "Gabriela Nunes Faria", room: "F1-204", type: "Pernoite", out: "2026-04-27 16:00", back: "2026-04-29 22:00", reason: "Visita à família — final de semana em Goiânia", status: "Pendente", created: "2026-04-25 20:44", responsibleConfirmed: true, documentSigned: false, callConfirmed: true },
    { id: 103, residentId: 1, residentName: "Ana Carolina Silva", room: "F1-201", type: "Curta", out: "2026-04-26 09:00", back: "2026-04-26 12:00", reason: "Compras pessoais — supermercado", status: "Aprovada", created: "2026-04-25 08:30", responsibleConfirmed: true, decidedBy: "Lúcia Pacheco", decidedAt: "2026-04-25 09:10" },
    { id: 104, residentId: 8, residentName: "Henrique Souza Vieira", room: "R3-107", type: "Pernoite", out: "2026-04-30 17:00", back: "2026-05-03 21:00", reason: "Feriado prolongado em casa", status: "Pendente", created: "2026-04-25 21:10", responsibleConfirmed: true, documentSigned: false, callConfirmed: false },
    { id: 105, residentId: 2, residentName: "Bruno Henrique Costa", room: "R3-105", type: "Curta", out: "2026-04-24 15:00", back: "2026-04-24 19:00", reason: "Dentista", status: "Aprovada", created: "2026-04-23 10:00", responsibleConfirmed: true, decidedBy: "Roberto Mendes", decidedAt: "2026-04-23 11:32" },
    { id: 106, residentId: 5, residentName: "Eduarda Martins Sousa", room: "F1-203", type: "Curta", out: "2026-04-22 14:00", back: "2026-04-22 17:00", reason: "Reunião escolar com responsável", status: "Rejeitada", created: "2026-04-21 18:00", reasonReject: "Documento de autorização do responsável não foi anexado.", decidedBy: "Lúcia Pacheco", decidedAt: "2026-04-21 19:00" },
    { id: 107, residentId: 13, residentName: "Marina Tavares Lopes", room: "F1-208", type: "Breve", out: "2026-04-29 19:00", back: "2026-04-29 23:00", reason: "Atendimento médico em Catalão", status: "Aprovada", created: "2026-04-28 17:20", responsibleConfirmed: true, decidedBy: "Lúcia Pacheco", decidedAt: "2026-04-28 18:02" },
    { id: 108, residentId: 11, residentName: "Júlia Mendes Cabral", room: "F1-206", type: "Ir para casa", out: "2026-04-30 15:30", back: "2026-05-04 07:30", reason: "Ir para casa dos pais em Goiânia", status: "Pendente", created: "2026-04-29 20:10", responsibleConfirmed: false, documentSigned: false, callConfirmed: false },
    { id: 109, residentId: 14, residentName: "Lucas Bernardes Reis", room: "R3-101", type: "Ir para casa", out: "2026-05-01 12:00", back: "2026-05-01 17:00", reason: "Saída do instituto para casa dos pais", status: "Pendente", created: "2026-04-29 21:05", responsibleConfirmed: false },
  ],
  warnings: [
    { id: 201, residentId: 4, residentName: "Diego Almeida Pereira", date: "2026-04-22", level: "Grave", reason: "Ausência não justificada na chamada noturna", description: "Residente não compareceu à chamada das 22h30 e não havia autorização de saída registrada.", read: false, supervisor: "Roberto Mendes" },
    { id: 202, residentId: 4, residentName: "Diego Almeida Pereira", date: "2026-04-15", level: "Leve", reason: "Limpeza abaixo do mínimo", description: "Avaliação de limpeza do quarto R3-104 abaixo de 6.0.", read: true, supervisor: "Lúcia Pacheco" },
    { id: 203, residentId: 2, residentName: "Bruno Henrique Costa", date: "2026-04-12", level: "Leve", reason: "Ruído após silêncio", description: "Música em volume alto após 23h. Advertência verbal registrada.", read: true, supervisor: "Roberto Mendes" },
    { id: 204, residentId: 7, residentName: "Gabriela Nunes Faria", date: "2026-03-30", level: "Leve", reason: "Atraso na chamada", description: "Compareceu à chamada noturna 12 minutos após o horário.", read: true, supervisor: "Fernanda Lopes" },
  ],
  notices: [
    { id: 301, date: "2026-04-25", title: "Manutenção da água — Bloco R2", body: "A caixa d'água do Bloco R2 passará por limpeza no dia 27/04 das 08h às 12h. O fornecimento será interrompido neste período.", category: "Aviso geral" },
    { id: 302, date: "2026-04-23", title: "Reunião com a Assistência Estudantil", body: "Reunião obrigatória com todos os residentes sexta-feira (25/04) às 19h no auditório.", category: "Reunião" },
    { id: 303, date: "2026-04-20", title: "Mudança no horário da chamada", body: "Em casos excepcionais, a chamada noturna poderá ser antecipada para 22h00. Os supervisores avisarão com antecedência.", category: "Procedimento" },
  ],
  cleaningHistory: [
    { id: 401, room: "F1-202", date: "2026-04-24", organization: 10, hygiene: 10, beds: 9, score: 9.7, supervisor: "Lúcia Pacheco", note: "Excelente." },
    { id: 402, room: "R3-107", date: "2026-04-23", organization: 9, hygiene: 10, beds: 9, score: 9.3, supervisor: "Lúcia Pacheco", note: "Quarto bem cuidado." },
    { id: 403, room: "F1-201", date: "2026-04-23", organization: 9, hygiene: 9, beds: 10, score: 9.2, supervisor: "Lúcia Pacheco", note: "" },
    { id: 404, room: "R3-104", date: "2026-04-21", organization: 6, hygiene: 7, beds: 8, score: 7.2, supervisor: "Roberto Mendes", note: "Necessita melhora na organização das mesas e armário." },
  ],
} satisfies Omit<SagerDataset, 'rollCallToday'>;

export const mockSagerData: SagerDataset = {
  ...baseData,
  rollCallToday: baseData.residents
    .filter((resident) => resident.minor)
    .map((resident) => ({
      residentId: resident.id,
      name: resident.name,
      room: resident.room,
      block: resident.block,
      status: null,
    })),
};

export const mockExitTypes = Object.keys(mockSagerData.exitTypeRules);
