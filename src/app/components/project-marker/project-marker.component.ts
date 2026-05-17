import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { Position } from '@capacitor/geolocation';
import { IonIcon } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

import { TranslateModule } from '@ngx-translate/core';

import { GeolocationService } from 'src/app/services/geolocation.service';
import { ImagePipe } from 'src/app/pipes/image.pipe';
import { GeoPointModel } from 'src/app/interfaces/map/GeoPoint';
import { FormattNumberPipe } from 'src/app/pipes/formatt-number.pipe';
import { ViewProjectComponent } from 'src/app/modals/view-project/view-project.component';
import { ModalController } from '@ionic/angular';
import { BuyTokenService } from 'src/app/services/buy-token.service';
import { BuyTokenComponent } from 'src/app/modals/buy-token/buy-token.component';

@Component({
  selector: 'app-project-marker',
  templateUrl: './project-marker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonIcon,
    TranslateModule,
    ImagePipe,
    CommonModule,
    FormattNumberPipe,
  ],
})
export class ProjectMarkerComponent implements OnInit {
  @Input() project: any;
  dayName: string = '';
  distance = 0;
  @Input() position: Position = {} as Position;

  constructor(
    private geolocationService: GeolocationService,
    private modalCtrl: ModalController,
    private buyTokenService: BuyTokenService
  ) {}

  ngOnInit() {
    this.getLoction();
  }

  async suggestionSeat() {}

  howToGet() {
    const location: GeoPointModel = {
      latitude: parseFloat(this.project.latitude!),
      longitude: parseFloat(this.project.longitude!),
    };

    this.geolocationService.howToGet(location);
  }

  async getLoction() {
    if (!this.position.coords) {
      this.position = await this.geolocationService.getLocation();
    }

    this.distance = parseFloat(
      this.geolocationService
        .getDistance(
          parseFloat(this.project.latitude!),
          parseFloat(this.project.longitude!),
          this.position.coords.latitude,
          this.position.coords.longitude,
          'km'
        )
        .toFixed(2)
    );
  }

  async viewProject() {
    this.buyTokenService.getProjectSelect = this.project;
    const modal = await this.modalCtrl.create({
      component: ViewProjectComponent,
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();

    if (data?.buy) {
      this.buyNow();
    }
  }

  async buyNow() {
    this.buyTokenService.getProjectSelect = this.project;
    const modal = await this.modalCtrl.create({
      component: BuyTokenComponent,
    });
    await modal.present();
  }
}
