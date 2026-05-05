import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login.component';
import {
  GestorDashboardComponent,
  GestorReportsComponent,
  GestorResidentsComponent,
  GestorRoomsComponent,
  GestorSupervisorsComponent,
} from './features/gestor/gestor-pages.component';
import {
  CleaningEvalComponent,
  ExitApprovalComponent,
  RollCallComponent,
  SupervisorDashboardComponent,
  WarningsPanelComponent,
} from './features/supervisor/supervisor-pages.component';
import {
  ResidentExitsComponent,
  ResidentHomeComponent,
  ResidentNoticesComponent,
  ResidentProfileComponent,
  ResidentRankingComponent,
} from './features/residente/resident-pages.component';
import { MainLayoutComponent } from './layout/main-layout.component';
import { ResidentShellComponent } from './layout/resident-shell.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  {
    path: 'gestor',
    component: MainLayoutComponent,
    canActivate: [roleGuard('gestor')],
    children: [
      {
        path: '',
        component: GestorDashboardComponent,
        data: { title: 'Painel do Gestor', subtitle: 'Visão geral da Assistência Estudantil' },
      },
      {
        path: 'residentes',
        component: GestorResidentsComponent,
        data: { title: 'Gerenciar Residentes', subtitle: 'Cadastro, edição e dados pessoais' },
      },
      {
        path: 'supervisores',
        component: GestorSupervisorsComponent,
        data: { title: 'Gerenciar Supervisores', subtitle: 'Equipe de Assistência Estudantil' },
      },
      {
        path: 'quartos',
        component: GestorRoomsComponent,
        data: { title: 'Gerenciar Quartos', subtitle: 'Dormitórios e ocupação' },
      },
      {
        path: 'relatorios',
        component: GestorReportsComponent,
        data: { title: 'Relatórios', subtitle: 'Presença, limpeza e saídas' },
      },
    ],
  },
  {
    path: 'supervisor',
    component: MainLayoutComponent,
    canActivate: [roleGuard('supervisor')],
    children: [
      {
        path: '',
        component: SupervisorDashboardComponent,
        data: {
          title: 'Painel do Supervisor',
          subtitle: 'Bem-vinda, Lúcia · segunda-feira, 4 de maio',
        },
      },
      {
        path: 'chamada',
        component: RollCallComponent,
        data: { title: 'Chamada Noturna', subtitle: '22:30 — Verificação de presença dos menores de idade' },
      },
      {
        path: 'saidas',
        component: ExitApprovalComponent,
        data: { title: 'Autorizações de Saída', subtitle: 'Aprovar ou rejeitar solicitações' },
      },
      {
        path: 'limpeza',
        component: CleaningEvalComponent,
        data: { title: 'Avaliação de Limpeza', subtitle: 'Registrar avaliação dos dormitórios' },
      },
      {
        path: 'advertencias',
        component: WarningsPanelComponent,
        data: {
          title: 'Notificações de Advertência',
          subtitle: 'Ocorrências detectadas — supervisor decide se aplica',
        },
      },
      {
        path: 'residentes',
        component: GestorResidentsComponent,
        data: { title: 'Residentes', subtitle: 'Consulta de dados e histórico' },
      },
      {
        path: 'relatorios',
        component: GestorReportsComponent,
        data: { title: 'Relatórios', subtitle: 'Presença, limpeza e ocorrências' },
      },
    ],
  },
  {
    path: 'residente',
    component: ResidentShellComponent,
    canActivate: [roleGuard('residente')],
    children: [
      { path: '', component: ResidentHomeComponent },
      { path: 'saidas', component: ResidentExitsComponent },
      { path: 'avisos', component: ResidentNoticesComponent },
      { path: 'ranking', component: ResidentRankingComponent },
      { path: 'perfil', component: ResidentProfileComponent },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
