import { Component } from '@angular/core';
import { Router }    from '@angular/router';
import { IonIcon }   from '@ionic/angular/standalone';

@Component({
  selector: 'app-change-success',
  templateUrl: './change-success.component.html',
  styleUrls: ['./change-success.component.scss'],
  imports: [
    IonIcon
  ]
})
export class ChangeSuccessComponent {

  constructor(
    private router: Router
  ) { }

  goToLogin() {
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

}
