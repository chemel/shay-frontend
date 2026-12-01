import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { Category } from '@app/models/category.model';
import { JsonService } from './json.service';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {

    constructor(
        private http: HttpClient,
        private jsonService: JsonService
    ) { }

    public getAll(): Observable<Category[]> {
        return this.http.get<Category[]>(environment.backendUrl + '/categories')
            .pipe(
                map(categories => this.jsonService.deserializeArray(categories, Category))
            );
    }
    
    public create(category: Category): Observable<Category> {
        return this.http.post<Category>(environment.backendUrl + '/categories', category)
            .pipe(
                map(category => this.jsonService.deserialize(category, Category))
            );
    }

    /** Returns the number of unread entries of a category. */
    public getUnreads(categoryId: string): Observable<number> {
        return this.http.get<{ id: string; unreads: number }>(environment.backendUrl + '/categories/' + categoryId + '/unreads')
            .pipe(
                map(response => response.unreads)
            );
    }

    /** Updates the read status of all the entries of the given categories. */
    public readMany(categories: Category[], readed = true): Observable<void> {
        const data = {
            ids: categories.map(category => category.id),
            readed
        };

        return this.http.post<void>(environment.backendUrl + '/categories/readed', data);
    }

    public delete(category: Category): Observable<any> {
        return this.http.delete(environment.backendUrl + '/categories/' + category.id);
    }
}
