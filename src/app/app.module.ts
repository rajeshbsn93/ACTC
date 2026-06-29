import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { HashLocationStrategy, LocationStrategy, DatePipe } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppComponent } from './app.component';
import { SharedModule } from './_common/shared.module';
import { CoreInterceptor } from './_common/interceptors/core.interceptor';
import { LoadingInterceptor } from './_common/interceptors/loading.interceptor';
@NgModule({
  declarations: [ AppComponent ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    HttpClientModule,
    SharedModule
  ],
  providers: [
    DatePipe,
    { provide:HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
    { provide:HTTP_INTERCEPTORS, useClass: CoreInterceptor, multi: true },
    { provide:LocationStrategy, useClass:HashLocationStrategy },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
