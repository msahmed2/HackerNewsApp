import { Component } from '@angular/core';
import { HackerNewsService } from './services/hacker-news.service';
import { Story } from './models/story';

@Component({
  selector: 'app-root',
  template: `
    <h1>Hacker News Viewer</h1>
    <app-search-bar (search)="onSearch($event)"></app-search-bar>
    <app-story-list [stories] = "stories" [isLoading]="isLoading"></app-story-list>
  `
})
export class AppComponent {
  stories: Story[] = [];
  isLoading: boolean = false; 
  constructor(private hackerNewsService: HackerNewsService) { }

  onSearch(query: string) {
    if (query) {
      this.isLoading = true;
      this.hackerNewsService.searchStories(query, 1, 10)
        .subscribe(stories => {
          this.stories = stories;
          this.isLoading = false;
        });
    } else {
      
    }
  }
}
