import { Component }           from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { ModalController }     from '@ionic/angular';

@Component({
  selector: 'app-init-page',
  templateUrl: './init-page.component.html',
  styleUrls: ['./init-page.component.scss'],
  imports: [
    IonContent,
    IonIcon
  ]
})
export class InitPageComponent {

  constructor(
    private modalCtrl: ModalController
  ) { }

  closeInitPage() {
    localStorage.setItem('appUnika_initView', 'true')
    this.modalCtrl.dismiss()
  }

}
