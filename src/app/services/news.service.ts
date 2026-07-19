import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { News } from '../interface/news';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private http = inject(HttpClient);
  private apiUrl = 'https://667882b00bd45250561ee916.mockapi.io/news';

  private mapFromApi(item: any): News {
    return {
      id: item.id,
      title: item.title,
      imageUrl: item.url || '/images/news/placeholder.png',
      tags: Array.isArray(item.tags) ? item.tags : ['fulbo'],
      contentHtml: item.description || '',
      createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
    };
  }

  private mapToApi(item: News): any {
    return {
      id: item.id,
      title: item.title,
      url: item.imageUrl,
      tags: item.tags,
      description: item.contentHtml,
      createdAt: item.createdAt,
    };
  }

  getAll(): Observable<News[]> {
    return this.http
      .get<any[]>(this.apiUrl)
      .pipe(map((items) => items.map((item) => this.mapFromApi(item))));
  }

  getById(id: string): Observable<News> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(map((item) => this.mapFromApi(item)));
  }

  add(item: News): Observable<News> {
    const payload = this.mapToApi(item);
    delete payload.id;
    return this.http.post<any>(this.apiUrl, payload).pipe(map((res) => this.mapFromApi(res)));
  }

  update(item: News): Observable<News> {
    return this.http
      .put<any>(`${this.apiUrl}/${item.id}`, this.mapToApi(item))
      .pipe(map((res) => this.mapFromApi(res)));
  }

  delete(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  searchByTitle(query: string): Observable<News[]> {
    return this.getAll().pipe(
      map((news) => {
        const normalized = query.trim().toLowerCase();
        if (!normalized) return news;
        return news.filter((n) => n.title.toLowerCase().includes(normalized));
      }),
    );
  }

  getAllSortedByDate(): Observable<News[]> {
    return this.getAll().pipe(
      map((news) => [...news].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())),
    );
  }
}
