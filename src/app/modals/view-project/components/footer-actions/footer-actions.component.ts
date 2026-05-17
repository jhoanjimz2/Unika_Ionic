import { Component, EventEmitter, Output }       from '@angular/core';
import { IonIcon }                               from '@ionic/angular/standalone';
import { ModalController }                       from '@ionic/angular';

@Component({
  selector: 'app-footer-actions',
  templateUrl: './footer-actions.component.html',
  styleUrls: ['./footer-actions.component.scss'],
  imports: [
    IonIcon
  ]
})
export class FooterActionsComponent {
  @Output() simulate: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private modalCtrl: ModalController
  ) {}

  buyNow() {
    this.modalCtrl.dismiss({ buy: true })
  }

  simular() {
    this.simulate.emit('earning')
  }

}
