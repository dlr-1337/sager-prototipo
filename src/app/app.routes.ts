import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login.component';
import { GestorDashboardComponent } from './features/gestor/dashboard/dashboard.component';
import { GestorReportsComponent } from './features/gestor/reports/reports.component';
import { GestorResidentsComponent } from './features/gestor/residents/residents.component';
import { GestorRoomsComponent } from './features/gestor/rooms/rooms.component';
import { GestorSupervisorsComponent } from './features/gestor/supervisors/supervisors.component';
import { CleaningEvalComponent } from './features/supervisor/cleaning-eval/cleaning-eval.component';
import { ExitApprovalComponent } from './features/supervisor/exit-approval/exit-approval.component';
import { RollCallComponent } from './features/supervisor/roll-call/roll-call.component';
import { SupervisorDashboardComponent } from './features/supervisor/dashboard/dashboard.component';
import { WarningsPanelComponent } from './features/supervisor/warnings/warnings.component';
import { ResidentExitsComponent } from './features/residente/exits/exits.component';
import { ResidentHomeComponent } from './features/residente/home/home.component';
import { ResidentNoticesComponent } from './features/residente/notices/notices.component';
import { ResidentProfileComponent } from './features/residente/profile/profile.component';
import { ResidentRankingComponent } from './features/residente/ranking/ranking.component';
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
        data: { title: 'Painel do Gestor', subtitle: 'Visao geral da Assistencia Estudantil' },
      },
      {
        path: 'residentes',
        component: GestorResidentsComponent,
        data: { title: 'Gerenciar Residentes', subtitle: 'Cadastro, edicao e dados pessoais' },
      },
      {
        path: 'supervisores',
        component: GestorSupervisorsComponent,
        data: { title: 'Gerenciar Supervisores', subtitle: 'Equipe de Assistencia Estudantil' },
      },
      {
        path: 'quartos',
        component: GestorRoomsComponent,
        data: { title: 'Gerenciar Quartos', subtitle: 'Dormitorios e ocupacao' },
      },
      {
        path: 'relatorios',
        component: GestorReportsComponent,
        data: { title: 'Relatorios', subtitle: 'Presenca, limpeza e saidas' },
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
        data: { title: 'Painel do Supervisor', subtitle: 'Resumo operacional da residencia' },
      },
      {
        path: 'chamada',
        component: RollCallComponent,
        data: { title: 'Chamada Noturna', subtitle: 'Verificacao de presenca dos menores de idade' },
      },
      {
        path: 'saidas',
        component: ExitApprovalComponent,
        data: { title: 'Autorizacoes de Saida', subtitle: 'Aprovar ou rejeitar solicitacoes' },
      },
      {
        path: 'limpeza',
        component: CleaningEvalComponent,
        data: { title: 'Avaliacao de Limpeza', subtitle: 'Registrar avaliacao dos dormitorios' },
      },
      {
        path: 'advertencias',
        component: WarningsPanelComponent,
        data: { title: 'Notificacoes de Advertencia', subtitle: 'Ocorrencias retornadas pelo backend' },
      },
      {
        path: 'residentes',
        component: GestorResidentsComponent,
        data: { title: 'Residentes', subtitle: 'Consulta de dados e historico' },
      },
      {
        path: 'relatorios',
        component: GestorReportsComponent,
        data: { title: 'Relatorios', subtitle: 'Presenca, limpeza e ocorrencias' },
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
