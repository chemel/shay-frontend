import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ImportExportService {

    constructor(
        private http: HttpClient,
    ) { }

    public import(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post(environment.backendUrl + '/opml/import', formData);
    }

    public export(): Observable<Blob> {
        return this.http.get(environment.backendUrl + '/opml/export', { responseType: 'blob' });
    }
}
