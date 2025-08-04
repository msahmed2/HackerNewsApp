import { Component, Input, OnInit } from '@angular/core';
import { HackerNewsService } from '../../services/hacker-news.service';
import { Story } from '../../models/story';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-story-list',
  templateUrl: './story-list.component.html',
  styleUrls: ['./story-list.component.css']
})
export class StoryListComponent implements OnInit {
  @Input() stories: Story[] = [];
  @Input() isLoading = false;
  totalStories = 100;
  pageSize = 10;
  pageIndex = 0;
  

  constructor(private hackerNewsService: HackerNewsService) { }

  ngOnInit() {
    this.loadStories();    
  }

  loadStories() {
    this.isLoading = true;
    this.hackerNewsService.getNewestStories(this.pageIndex + 1, this.pageSize)
      .subscribe(stories => {
        this.stories = stories;
        this.isLoading = false; 
      }
      );
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadStories();
  }
}
