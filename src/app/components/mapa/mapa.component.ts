import { Component, OnInit } from '@angular/core';
import { CardComponent } from '../card/card.component';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { MapComponent } from '../map/map.component';
import { Subscription } from 'rxjs';
import { ProjectsService } from 'src/app/services/projects.service';
import { Project } from 'src/app/interfaces/projects/project';
import { MapDetailComponent } from 'src/app/modals/map-detail/map-detail.component';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.component.html',
  styleUrls: ['./mapa.component.scss'],
  imports: [IonIcon, CommonModule, CardComponent, MapComponent],
})
export class MapaComponent {
  subscriptions: Subscription[] = [];
  allProjectsMap: Project[] = [];

  constructor(
    private projectsService: ProjectsService,
    private modalCtrl: ModalController
  ) {
    const projectsSub = this.projectsService
      .getAllProjectsMap()
      .subscribe((response: any) => {
        this.allProjectsMap = response;
      });
    this.subscriptions.push(projectsSub);
    this.projectsService.allProjectsMap();
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  async openModalMapDetail() {
    const modal = await this.modalCtrl.create({
      component: MapDetailComponent,
    });
    await modal.present();
  }
}
