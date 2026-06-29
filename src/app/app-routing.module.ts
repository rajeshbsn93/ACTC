import { NgModule, inject } from "@angular/core";
import { Routes, RouterModule, PreloadAllModules } from "@angular/router";
import { annonymousGuard, userRouteGuard } from "./_common/route-guards/annonymous-route.guard";
import { ErrorComponent } from "./_common/components/error/error.component";

const appRoutes:Routes = [
    { path: "",loadChildren: () => import("./outer-pages/outer-pages.module").then(event => event.OutterPagesModule)},
    { path: "" ,loadChildren: () => import("./inner-pages/inner-pages.module").then(event => event.InnerPagesModule), canMatch: [userRouteGuard]},
    { path:"**", component: ErrorComponent  }
]

@NgModule({
    declarations:[ ],
    exports:[ RouterModule ],
    imports:[ RouterModule.forRoot(appRoutes)]

    // imports:[ RouterModule.forRoot(appRoutes,{
    //     preloadingStrategy:PreloadAllModules
    // })]
})

export class AppRoutingModule{

}