import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonApp, IonRouterOutlet }           from '@ionic/angular/standalone';
import { CustomIconsServiceService }         from './services/custom-icons-service.service';
import { NgxSpinnerModule }                  from 'ngx-spinner';
import { CommonModule }                      from '@angular/common';
import { ModalController }                   from '@ionic/angular';
import { InitPageComponent }                 from './modals/init-page/init-page.component';
import { OnBoardingComponent }               from './modals/on-boarding/on-boarding.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, NgxSpinnerModule, CommonModule],
  providers: [ModalController],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppComponent {
  isAuthenticated = true;
  constructor(
    public CustomIconsServiceService: CustomIconsServiceService,
    private modalCtrl: ModalController
  ) {
    if (!localStorage.getItem('appUnika_onBoarding')) {
      this.openModalOnBoarding();
      return;
    }
  }
  async openModalOnBoarding() {
    const modal = await this.modalCtrl.create({
      component: OnBoardingComponent,
      backdropDismiss: false,
    });
    await modal.present();
    // const data = await modal.onDidDismiss();
    // if(!localStorage.getItem('appUnika_initView')) {
    //   this.openModalInit()
    //   return;
    // }
  }
  async openModalInit() {
    const modal = await this.modalCtrl.create({
      component: InitPageComponent,
      backdropDismiss: false,
    });
    await modal.present();
  }
}
