import { Component }                                                                                                           from '@angular/core';
import { CommonModule }                                                                                                        from '@angular/common';
import { FormsModule }                                                                                                         from '@angular/forms';
import { CardComponent }                                                                                                       from 'src/app/components/card/card.component';
import { ProjectsService }                                                                                                     from 'src/app/services/projects.service';
import { Project }                                                                                                             from 'src/app/interfaces/projects/project';
import { Observable, Subscription }                                                                                            from 'rxjs';
import { FormattNumberPipe }                                                                                                   from 'src/app/pipes/formatt-number.pipe';
import { IonInfiniteScroll, IonInfiniteScrollContent, IonContent, IonSelect, IonSelectOption, IonIcon, IonButton, IonInput }   from '@ionic/angular/standalone';
import { CategoryProyect }                                                                                                     from 'src/app/interfaces/projects/categories';
import { TypeProyect }                                                                                                         from 'src/app/interfaces/projects/type';
import { FilterProjectsPipe }                                                                                                  from 'src/app/pipes/filter-projects.pipe';
import { HeaderComponent }                                                                                                     from 'src/app/components/header/header.component';
import { ModalController }                                                                                                     from '@ionic/angular';
import { BuyTokenService }                                                                                                     from 'src/app/services/buy-token.service';
import { BuyTokenComponent }                                                                                                   from 'src/app/modals/buy-token/buy-token.component';
import { ViewProjectTradeComponent }                                                                                           from 'src/app/modals/view-project-trade/view-project-trade.component';

export interface FilterList {
  name:        string;
  type_id:     string;
  category_id: string;
}

@Component({
  selector: 'app-all',
  templateUrl: './all.page.html',
  styleUrls: ['./all.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    CardComponent,
    FormattNumberPipe,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonContent,
    IonSelect,
    IonSelectOption,
    IonIcon,
    IonInput,
    IonButton,
    FilterProjectsPipe
  ]
})
export class AllPage {
  selectedYear = 2025;
  selectedMonth = 'Maggio';
  years = Array.from({ length: 2025 - 2020 + 1 }, (_, i) => 2025 - i);
  months = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];

  subscriptions: Subscription[] = [];
  categories: CategoryProyect[] = [];
  types: TypeProyect[] = [];
  allProjects: Project[] = [];

  filterList: FilterList = {
    type_id: '',
    category_id: '',
    name: ''
  };


  limit = 10;
  offset = 1;
  isLoading = false;
  hasMore = true;

  constructor(
    private projectsService: ProjectsService,
    private modalCtrl: ModalController,
    private buyTokenService: BuyTokenService
  ) {
    this.autoSubscribe(this.projectsService.getAllCategories(), v => this.categories = v);
    this.autoSubscribe(this.projectsService.getAllTypes(), v => this.types = v);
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

  clearFilters() {
    this.filterList = {
      name: '',
      type_id: '',
      category_id: ''
    };
  }

  selectMonth(month: string) {
    this.selectedMonth = month;
    this.resetScroll();
    this.cargarData(true);
  }

  selectYear(year: number) {
    this.selectedYear = year;
    this.resetScroll();
    this.cargarData(true);
  }

  getMonthIndex(monthName: string): string {
    const index = this.months.indexOf(monthName) + 1;
    return index.toString().padStart(2, '0');
  }

  updateFilter(key: keyof FilterList, value: string) {
    this.filterList = { ...this.filterList, [key]: value };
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
      this.allProjects = [];
    }

    this.isLoading = true;

    const userId = JSON.parse(user).userID;
    const month = this.getMonthIndex(this.selectedMonth);
    const year = this.selectedYear.toString();

    this.projectsService
      .getProjectsWithUserBalancePaginated(userId, month, year, this.limit, this.offset)
      .subscribe({
        next: (response: any) => {
          const newData = response.data || [];

          this.allProjects = [...this.allProjects, ...newData];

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

  resetScroll() {
    this.offset = 1;
    this.hasMore = true;
    this.allProjects = [];
  }

  loadMore(event: any) {
    this.cargarData(false, event);
  }


  async viewProject(project: Project) {
    const modal = await this.modalCtrl.create({
      component: ViewProjectTradeComponent,
      componentProps: {
        project
      }
    })
    await modal.present();
  }

  async buyNow(project: any) {
    this.buyTokenService.getProjectSelect = project;
    const modal = await this.modalCtrl.create({
      component: BuyTokenComponent
    })
    await modal.present();
  }
}
