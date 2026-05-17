import { Injectable }                  from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { WalletDistribution }          from '../interfaces/wallet/wallet-distribution';
import { environment }                 from 'src/environments/environment';
import { HttpClient, HttpContext }     from '@angular/common/http';
import { API_TOKEN }                   from '../core/interceptors/http.interceptor.service';
import { Project, ResponseProject }    from '../interfaces/projects/project';
import { CategoryProyect }             from '../interfaces/projects/categories';
import { TypeProyect }                 from '../interfaces/projects/type';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService {

  private myAllProjects$        = new BehaviorSubject<WalletDistribution>({} as WalletDistribution);
  private allProjects$          = new BehaviorSubject<Project[]>([]);
  private allProjectsStages$    = new BehaviorSubject<Project[]>([]);
  private allProjectsMap$       = new BehaviorSubject<Project[]>([]);
  private allProjectsMapDetail$ = new BehaviorSubject<Project[]>([]);

  private categoriesProject$ = new BehaviorSubject<CategoryProyect[]>([]);
  private typesProject$ = new BehaviorSubject<TypeProyect[]>([]);

  constructor(private http: HttpClient) {}

  get getAllProjectsStages(): Observable<Project[]> {
    return this.allProjectsStages$.asObservable();
  }
  set getAllProjectsStages(projects: Project[]) {
    this.allProjectsStages$.next(projects);
  }


  getMyAllProjects(): Observable<WalletDistribution> {
    return this.myAllProjects$.asObservable();
  }
  getAllProjects(): Observable<Project[]> {
    return this.allProjects$.asObservable();
  }
  getAllProjectsMap(): Observable<Project[]> {
    return this.allProjectsMap$.asObservable();
  }
  getAllProjectsMapDetail(): Observable<Project[]> {
    return this.allProjectsMapDetail$.asObservable();
  }
  getAllCategories(): Observable<CategoryProyect[]> {
    return this.categoriesProject$.asObservable();
  }
  getAllTypes(): Observable<TypeProyect[]> {
    return this.typesProject$.asObservable();
  }


  myAllProjects(userId: string): void {
    this.http.get<WalletDistribution>(
      `${environment.apiKrathemis}/project/balance-tokens-project-by-userId/${userId}`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).subscribe((response) => {
      this.myAllProjects$.next(response);
    });
  }

  categoriesProyects() {
    this.http.get<CategoryProyect[]>(
      `${environment.apiKrathemis}/project/category/findAll?limit=100000&offset=1`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).subscribe((response) => {
      this.categoriesProject$.next(response);
    });
  }
  typeProyects() {
    this.http.get<TypeProyect[]>(
      `${environment.apiKrathemis}/project/type-token/findAll?limit=100000&offset=1`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).subscribe((response) => {
      this.typesProject$.next(response);
    });
  }

  allProjects() {
    this.http.get<ResponseProject>(
      `${environment.apiKrathemis}/project/findAll/active?limit=100000&offset=1`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).subscribe((response) => {
      this.allProjects$.next(response.data);
    });
  }
  allProjectsMap() {
    this.http.get<any>(
      `${environment.apiKrathemis}/project/LocalInvesting/findAll?limit=100000&offset=1`,
      { context: new HttpContext().set(API_TOKEN, { krathemis: true }) }
    ).subscribe((response) => {
      this.allProjectsMap$.next(response.data);
    });
  }


  allProjectsStages(limit: number, offset: number) {
    return this.http.get<ResponseProject>(`${environment.apiKrathemis}/project/stages/findAll`,
      {
        context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        params: { limit, offset }
      }
    );
  }

  getProjectsWithUserBalancePaginated(userID: string, month: string, year: string, limit: number, offset: number) {
    return this.http.get<any>(
      `${environment.apiKrathemis}/project/find-all-with-user-balance/${userID}/${month}/${year}`,
      {
        context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        params: { limit, offset }
      }
    );
  }

  allProjectsMapDetail({
    offset,
    limit,
    // categoryIds,
    // keyword,
  }: any) {
    this.http.get<ResponseProject>(`${environment.apiKrathemis}/project/LocalInvesting/findAll`,
      // categoryIds,
      {
        context: new HttpContext().set(API_TOKEN, { krathemis: true }),
        params: {
          limit,
          offset,
          // keyword
        }
      }
    ).subscribe((response) => {
      this.allProjectsMapDetail$.next(response.data);
    });
  }

}
