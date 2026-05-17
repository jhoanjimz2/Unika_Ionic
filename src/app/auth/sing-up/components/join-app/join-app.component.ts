import { Component, Input, OnInit } from '@angular/core';
import { NavController }            from '@ionic/angular';
import { User }                     from 'src/app/interfaces/roles/user';

import { environment }              from 'src/environments/environment';

@Component({
  selector: 'app-join-app',
  templateUrl: './join-app.component.html',
  styleUrls: ['./join-app.component.scss'],
  standalone: false,
})
export class JoinAppComponent implements OnInit {
  @Input() user: User = {} as User;

  constructor(private navController: NavController) {}

  ngOnInit() {}

  goToApp() {
    // window.open(environment.appPlayStore, '_blank');
  }

  goToAppIos() {
    // window.open(environment.appAppStore, '_blank');
  }

  goToLogin() {
    localStorage.setItem('appUnika_start', 'true');
    this.navController.navigateRoot(['login']);

    const code = this.user.country?.phonePrefix.substring(1);
    const phone = this.user.phoneNumber;
    let url = `${environment.urlPWA}/login`;
    if (code && phone)
      url = `${environment.urlPWA}/login?code=${code}&phone=${phone}`;

    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('target', '');
    a.click();
  }
}
