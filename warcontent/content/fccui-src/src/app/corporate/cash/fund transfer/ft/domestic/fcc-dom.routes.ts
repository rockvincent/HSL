import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const fccDomRoutes: Routes = [
];

@NgModule({
 imports: [RouterModule.forChild(fccDomRoutes)],
 exports: [RouterModule ]
})
export class FccDomRoutes { }
