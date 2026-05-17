import { bootstrapApplication }             from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import {
  provideHttpClient,
  withInterceptorsFromDi,
  HttpClient,
} from '@angular/common/http';
import { HTTP_INTERCEPTORS }                from '@angular/common/http';

import { AppComponent }                     from './app/app.component';
import { routes }                           from './app/app.routes';
import { HttpInterceptorService }           from './app/core/interceptors/http.interceptor.service';

import { provideToastr }                    from 'ngx-toastr';
import { NgxSpinnerModule }                 from 'ngx-spinner';
import { importProvidersFrom }              from '@angular/core';

import { register }                         from 'swiper/element/bundle';
import { provideAnimations }                from '@angular/platform-browser/animations';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { HttpLoaderFactory }                from './app/translate-loader';

import { registerLocaleData }               from '@angular/common';
import localeIt                             from '@angular/common/locales/it';
import { ModalController }                  from '@ionic/angular';
import { NgCircleProgressModule }           from 'ng-circle-progress';

registerLocaleData(localeIt);

register();

bootstrapApplication(AppComponent, {
  providers: [
    ModalController,
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideAnimations(),

    // ngx-spinner
    importProvidersFrom(
      NgxSpinnerModule.forRoot({
        type: 'ball-scale-multiple',
      })
    ),

    importProvidersFrom(
      NgCircleProgressModule.forRoot({
        radius: 60,
        outerStrokeWidth: 10,
        innerStrokeWidth: 5,
        outerStrokeColor: '#78C000',
        innerStrokeColor: '#C7E596',
        animation: true,
        animationDuration: 300,
      })
    ),

    // ngx-toastr
    provideToastr({
      positionClass: 'toast-bottom-center',
      timeOut: 4000,
      preventDuplicates: true,
    }),

    // ngx-translate (i18n)
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'es',
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      })
    ),

    // HTTP client e interceptores
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptorService,
      multi: true,
    },

    // Rutas con precarga
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
