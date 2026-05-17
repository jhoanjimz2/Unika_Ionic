import { Component }                                                           from '@angular/core';
import { NavController }                                                       from '@ionic/angular';
import { IonCard, IonCardContent, IonCardHeader, IonIcon, IonText, IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-change-pin-success',
  templateUrl: './change-pin-success.component.html',
  styleUrls: ['./change-pin-success.component.scss'],
  imports: [
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonIcon,
    IonText,
    IonButton
  ]
})
export class ChangePinSuccessComponent {

  constructor(private navController: NavController) {}

  backToProfile() {
    this.navController.navigateBack(['pages/profile/security-account']);
  }
}
