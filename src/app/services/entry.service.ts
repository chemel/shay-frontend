import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { Entry } from '../models/entry.model';
import { JsonService } from './json.service';

@Injectable({
    providedIn: 'root'
})
export class EntryService {

    constructor(
        private http: HttpClient,
        private jsonService: JsonService
    ) { }

    public getEntries(feedId: string): Observable<Entry[]> {
        return this.http.get<Entry[]>(environment.backendUrl + '/entries?feed.id='+feedId)
            .pipe(
                map(entries => this.jsonService.deserializeArray(entries, Entry))
            );
    }

    public getEntriesByCategory(categoryId: string): Observable<Entry[]> {
        return this.http.get<Entry[]>(environment.backendUrl + '/entries?feed.category.id='+categoryId)
            .pipe(
                map(entries => this.jsonService.deserializeArray(entries, Entry))
            );
    }

    public read(entry: Entry): Observable<any> {
        const data = {
            'readed': true
        };

        const options = {
            headers: {
                'Content-Type': 'application/merge-patch+json'
            }
        };

        return this.http.patch(environment.backendUrl + '/entries/' + entry.id, data, options);
    }

    /** Updates the read status of several entries in a single request. */
    public readMany(entries: Entry[], readed = true): Observable<void> {
        const data = {
            ids: entries.map(entry => entry.id),
            readed
        };

        return this.http.post<void>(environment.backendUrl + '/entries/readed', data);
    }
}
