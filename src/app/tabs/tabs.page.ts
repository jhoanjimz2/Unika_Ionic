import { CommonModule }                                        from '@angular/common';
import { Component, Inject }                                   from '@angular/core';
import { Router }                                              from '@angular/router';
import { IonIcon, IonTabButton, IonLabel, IonTabs, IonTabBar } from '@ionic/angular/standalone';
import { MenuComponent }                                       from '../components/menu/menu.component';
import { ExchangeComponent }                                   from '../modals/exchange/exchange.component';
import { ModalController }                                     from '@ionic/angular';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [ IonTabBar, IonTabs, IonLabel, IonTabButton, IonIcon, CommonModule, MenuComponent ]
})
export class TabsPage {

  currentTab = 'home';

  constructor(
    private router: Router,
    private modalCtrl: ModalController
  ) {
    this.router.events.subscribe((event: any) => {
      if (event?.url) {
        const match = event.url.match(/\/tabs\/([^\/]+)/);
        if (match) {
          this.currentTab = match[1];
        }
      }
    });
  }

  async exchange() {
    const modal = await this.modalCtrl.create({
      component: ExchangeComponent,
    });
    await modal.present();
  }

}
