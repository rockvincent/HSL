import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { StaticDataComponent } from './components/static-data/static-data.component';

const routes: Routes = [
  {
    path: 'staticDataScreen', component: StaticDataComponent,
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [ RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})

export class StaticDatasRoutes { }


