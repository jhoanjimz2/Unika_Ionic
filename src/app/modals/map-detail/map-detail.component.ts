import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonContent, IonChip } from '@ionic/angular/standalone';
import { debounceTime, Subject, Subscription } from 'rxjs';
import { HeaderComponent } from 'src/app/components/header/header.component';
import { MapComponent } from 'src/app/components/map/map.component';
import { Project } from 'src/app/interfaces/projects/project';
import { ProjectsService } from 'src/app/services/projects.service';
import { ModalController } from '@ionic/angular';
import { ProjectMarkerComponent } from 'src/app/components/project-marker/project-marker.component';
import { GeolocationService } from 'src/app/services/geolocation.service';
import { Position } from '@capacitor/geolocation';

@Component({
  selector: 'app-map-detail',
  templateUrl: './map-detail.component.html',
  styleUrls: ['./map-detail.component.scss'],
  imports: [
    IonContent,
    MapComponent,
    HeaderComponent,
    // IonChip,
    CommonModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MapDetailComponent {
  subscriptions: Subscription[] = [];
  allProjectsMapDetail: Project[] = [];
  categories: any[] = [];

  categorySelect: string = '';
  categoryIds: string[] = [];

  keyword = '';
  inputSubject = new Subject<string>();
  position: Position = {} as Position;

  constructor(
    private projectsService: ProjectsService,
    private readonly modalController: ModalController,
    private geolocationService: GeolocationService
  ) {
    this.getLocation();
    const projectsSub = this.projectsService
      .getAllProjectsMapDetail()
      .subscribe((response: any) => {
        this.allProjectsMapDetail = response;
      });
    const categoriesSub = this.projectsService
      .getAllCategories()
      .subscribe((response: any) => {
        this.categories = response.map((category: any) => {
          return {
            ...category,
            projectCategoryTranslation: category.projectCategoryTranslation[0],
            selected: false,
          };
        });
      });
    this.subscriptions.push(projectsSub, categoriesSub);
    this.projectsService.categoriesProyects();
    this.projectsService.allProjectsMapDetail({
      offset: 1,
      limit: 100000,
      categoryIds: this.categoryIds,
    });
    this.inputSubject.pipe(debounceTime(1000)).subscribe(() => {
      this.projectsService.allProjectsMapDetail({
        offset: 1,
        limit: 100000,
        categoryIds: this.categoryIds,
        keyword: this.keyword,
      });
    });
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }
  onInputChange(event: any) {
    this.keyword = event.target.value;
    this.inputSubject.next(this.keyword);
  }
  onCategorySelected(category: any) {
    category.selected = !category.selected;
    const categoriesSeletected = this.categories.filter(
      (category: any) => category.selected
    );

    this.categoryIds = this.collectIds(categoriesSeletected, true);
    this.projectsService.allProjectsMapDetail({
      offset: 1,
      limit: 100000,
      categoryIds: this.categoryIds,
      keyword: this.keyword,
    });
  }

  collectIds(category: any, isArray: boolean) {
    let ids: any = [];
    if (isArray) {
      ids = category.map((category: any) => category.id);
      category.forEach((item: any) => {
        if (item.children && item.children.length > 0) {
          for (let child of item.children) {
            ids = ids.concat(this.collectIds(child, false));
          }
        }
      });
    } else {
      ids = [category.id];
      if (category.children && category.children.length > 0) {
        for (let child of category.children) {
          ids = ids.concat(this.collectIds(child, false));
        }
      }
    }

    return ids;
  }

  async openProjectDetail(ev: any) {
    const modal = await this.modalController.create({
      component: ProjectMarkerComponent,
      cssClass: 'modal-detail-project',
      backdropDismiss: true,
      breakpoints: [0, 0.3, 0.45, 0.5, 0.6, 0.7, 0.8],
      initialBreakpoint: 0.5,
      componentProps: {
        project: ev,
        position: this.position,
      },
      mode: 'md',
    });
    await modal.present();

    const { data } = await modal.onWillDismiss();
  }

  async getLocation() {
    this.position = await this.geolocationService.getLocation();
  }
}
