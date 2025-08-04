import { Component, EventEmitter, Output } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-search-bar',
  template: `
    <mat-form-field>
      <input matInput placeholder="Search stories..." [(ngModel)]="searchQuery" (ngModelChange)="searchSubject.next($event)">
    </mat-form-field>
  `
})
export class SearchBarComponent {
  searchQuery = '';
  @Output() search = new EventEmitter<string>();
  searchSubject = new Subject<string>();

  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(query => this.search.emit(query));
  }
}
