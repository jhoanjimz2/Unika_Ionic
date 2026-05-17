import { Component }                                                                                                                     from '@angular/core';
import { CommonModule }                                                                                                                  from '@angular/common';
import { FormsModule }                                                                                                                   from '@angular/forms';
import { IonContent, IonInput, IonIcon, IonButton, IonSelect, IonSelectOption, IonInfiniteScrollContent, IonInfiniteScroll }             from '@ionic/angular/standalone';
import { HeaderComponent }                                                                                                               from 'src/app/components/header/header.component';
import { ProjectsService }                                                                                                               from 'src/app/services/projects.service';
import { ListProjectsStagesComponent }                                                                                                   from 'src/app/components/list-projects-stages/list-projects-stages.component';
import { Observable, Subscription }                                                                                                      from 'rxjs';
import { CategoryProyect }                                                                                                               from 'src/app/interfaces/projects/categories';
import { TypeProyect }                                                                                                                   from 'src/app/interfaces/projects/type';
import { Project }                                                                                                                       from 'src/app/interfaces/projects/project';

export interface FilterList {
  name:        string;
  type_id:     string;
  category_id: string;
}

@Component({
  selector: 'app-new-co',
  templateUrl: './new-co.page.html',
  styleUrls: ['./new-co.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonInput,
    IonIcon,
    IonButton,
    CommonModule,
    FormsModule,
    HeaderComponent,
    IonSelect,
    IonSelectOption,
    ListProjectsStagesComponent,
    IonInfiniteScroll,
    IonInfiniteScrollContent
  ]
})
export class NewCoPage {

  subscriptions: Subscription[] = [];
  categories: CategoryProyect[] = [];
  types: TypeProyect[] = [];

  allProjectsStages: Project[] = [];

  filterList: FilterList = {
    type_id: '',
    category_id: '',
    name: ''
  };

  limit = 3;
  offset = 1;
  isLoading = false;
  hasMore = true;

  constructor(
    private projectsService: ProjectsService,
  ) {
    this.autoSubscribe(this.projectsService.getAllCategories(), v => this.categories = v);
    this.autoSubscribe(this.projectsService.getAllTypes(), v => this.types = v);
    this.autoSubscribe(this.projectsService.getAllProjectsStages, v => this.allProjectsStages = v);
    this.projectsService.categoriesProyects();
    this.projectsService.typeProyects();
    this.cargarData(true);
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  updateFilter(key: keyof FilterList, value: string) {
    this.filterList = { ...this.filterList, [key]: value };
  }

  loadMore(event: any) {
    this.cargarData(false, event);
  }

  clearFilters() {
    this.filterList = {
      name: '',
      type_id: '',
      category_id: ''
    };
  }
  cargarData(reset: boolean = false, event?: any) {
    const user = localStorage.getItem('appUnika_user');
    if (!user || this.isLoading || (!this.hasMore && !reset)) {
      event?.target.complete?.();
      return;
    }

    if (reset) {
      this.offset = 1;
      this.hasMore = true;
      this.allProjectsStages = [];
    }

    this.isLoading = true;

    this.projectsService.allProjectsStages( this.limit, this.offset)
      .subscribe({
        next: (response: any) => {
          const newData = response.data || [];

          this.projectsService.getAllProjectsStages = [...this.allProjectsStages, ...newData];

          if (newData.length < this.limit) {
            this.hasMore = false;
          } else {
            this.offset++;
          }

          this.isLoading = false;
          event?.target.complete?.();
        },
        error: () => {
          this.isLoading = false;
          event?.target.complete?.();
        }
      });
  }

}
