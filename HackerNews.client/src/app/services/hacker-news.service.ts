import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Story } from '../models/story';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HackerNewsService {
  [x: string]: any;
  private apiUrl = environment.apiUrl
  

  constructor(private http: HttpClient) { }

  getNewestStories(page: number, pageSize: number): Observable<Story[]> {
    return this.http.get<Story[]>(`${this.apiUrl}/newest?page=${page}&pageSize=${pageSize}`);
  }

  searchStories(query: string, page: number, pageSize: number): Observable<Story[]> {
    return this.http.get<Story[]>(`${this.apiUrl}/search?query=${query}&page=${page}&pageSize=${pageSize}`);

  }
}
