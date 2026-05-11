import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { GestorDashboardComponent } from './modules/gestor/dashboard/dashboard.component';
import { GestorReportsComponent } from './modules/gestor/reports/reports.component';
import { GestorResidentsComponent } from './modules/gestor/residents/residents.component';
import { GestorRoomsComponent } from './modules/gestor/rooms/rooms.component';
import { GestorSupervisorsComponent } from './modules/gestor/supervisors/supervisors.component';
import { CleaningEvalComponent } from './modules/supervisor/cleaning-eval/cleaning-eval.component';
import { ExitApprovalComponent } from './modules/supervisor/exit-approval/exit-approval.component';
import { RollCallComponent } from './modules/supervisor/roll-call/roll-call.component';
import { SupervisorDashboardComponent } from './modules/supervisor/dashboard/dashboard.component';
import { WarningsPanelComponent } from './modules/supervisor/warnings/warnings.component';
import { ResidentExitsComponent } from './modules/residente/exits/exits.component';
import { ResidentHomeComponent } from './modules/residente/home/home.component';
import { ResidentNoticesComponent } from './modules/residente/notices/notices.component';
import { ResidentProfileComponent } from './modules/residente/profile/profile.component';
import { ResidentRankingComponent } from './modules/residente/ranking/ranking.component';
import { MainLayoutComponent } from './components/layout/main-layout.component';
import { ResidentShellComponent } from './components/layout/resident-shell.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  {
    path: 'gestor',
    component: MainLayoutComponent,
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
    children: [
      {
        path: '',
        component: SupervisorDashboardComponent,
        data: { title: 'Painel do Supervisor', subtitle: 'Bem-vinda, Lúcia' },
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
        data: { title: 'Notificações de Advertência', subtitle: 'Ocorrências detectadas — supervisor decide se aplica' },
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
