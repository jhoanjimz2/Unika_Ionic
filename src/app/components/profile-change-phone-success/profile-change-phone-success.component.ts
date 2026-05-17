import { Component }                                                           from '@angular/core';
import { NavController }                                                       from '@ionic/angular';
import { IonCard, IonCardHeader, IonIcon, IonText, IonButton, IonCardContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-profile-change-phone-success',
  templateUrl: './profile-change-phone-success.component.html',
  styleUrls: ['./profile-change-phone-success.component.scss'],
  imports: [
    IonCard,
    IonCardHeader,
    IonIcon,
    IonText,
    IonCardContent,
    IonButton
  ]
})
export class ProfileChangePhoneSuccessComponent {

  constructor(private navController: NavController) {}

  backToProfile() {
    this.navController.navigateBack(['pages/profile/contact']);
  }

}
