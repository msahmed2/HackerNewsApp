import { ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { StoryListComponent } from '../app/components/story-list/story-list.component';
import { HackerNewsService } from '../app/services/hacker-news.service';
import { of, Subject } from 'rxjs';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LoaderComponent } from '../app/components/loader/loader.component';
import { Story } from '../app/models/story';
import { By } from '@angular/platform-browser';

describe('StoryListComponent', () => {
  let component: StoryListComponent;
  let fixture: ComponentFixture<StoryListComponent>;
  let mockHackerNewsService: jasmine.SpyObj<HackerNewsService>;
  let storiesSubject: Subject<Story[]>;

  beforeEach(async () => {
    storiesSubject = new Subject<Story[]>();
    mockHackerNewsService = jasmine.createSpyObj('HackerNewsService', ['getNewestStories']);
    await TestBed.configureTestingModule({
      declarations: [StoryListComponent, LoaderComponent],
      imports: [MatPaginatorModule, MatCardModule, BrowserAnimationsModule],
      providers: [{ provide: HackerNewsService, useValue: mockHackerNewsService }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StoryListComponent);
    component = fixture.componentInstance;
    storiesSubject = new Subject<Story[]>();
    mockHackerNewsService.getNewestStories.and.returnValue(of([
      { id: 1, title: 'Test Story', url: 'http://example.com', by: 'Author', time: 1234567890 }
    ]));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show loader before data is received', () => {
    component.isLoading = true;
    fixture.detectChanges();
    const loader = fixture.nativeElement.querySelector('app-loader');
    expect(loader).toBeTruthy();
    expect(loader.getAttribute('ng-reflect-show')).toBe('true');
    const cards = fixture.nativeElement.querySelectorAll('mat-card');
    expect(cards.length).toBe(0);
  });

  it('should load stories and hide LoaderComponent when data is received', () => {
    const testStories: Story[] = [
      { id: 1, title: 'Test Story', url: 'http://example.com', by: 'Author', time: 1234567890 }
    ];
    storiesSubject.next(testStories);
    fixture.detectChanges();

    expect(component.stories.length).toBe(1);
    expect(component.stories[0].title).toBe('Test Story');
    expect(component.isLoading).toBeFalse();
    const loaderDebugElement = fixture.debugElement.query(By.directive(LoaderComponent));
    const loaderInstance = loaderDebugElement.componentInstance as LoaderComponent;
    expect(loaderInstance.show).toBeFalse();
    expect(fixture.nativeElement.querySelector('mat-card')).toBeTruthy();
  });  

  it('should load stories on init', () => {
    expect(mockHackerNewsService.getNewestStories).toHaveBeenCalledWith(1, 10);
    expect(component.stories.length).toBe(1);
  });

  it('should call getNewestStories on page change when no query', () => {
    const event = new PageEvent();
    event.pageIndex = 1;
    event.pageSize = 20;
    component.onPageChange(event);    
    expect(mockHackerNewsService.getNewestStories).toHaveBeenCalledWith(2, 20);    
    expect(component.isLoading).toBeFalse();
  });

  it('should handle empty story list', () => {
    const storiesSubject = new Subject<Story[]>();
    mockHackerNewsService.getNewestStories.and.returnValue(storiesSubject.asObservable());

    fixture = TestBed.createComponent(StoryListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges(); 

    storiesSubject.next([]); 
    fixture.detectChanges();

    expect(component.stories.length).toBe(0);
    expect(component.isLoading).toBeFalse();
        
    const loader = fixture.nativeElement.querySelector('app-loader');
    expect(loader).toBeTruthy();
    expect(loader.getAttribute('ng-reflect-show')).toBe('false');
        
    expect(fixture.nativeElement.querySelector('mat-card')).toBeFalsy();
  });

  it('should simulate network delay and keep LoaderComponent visible', fakeAsync(() => {    
    const subject = new Subject<Story[]>();
    mockHackerNewsService.getNewestStories.and.returnValue(subject.asObservable());

    fixture = TestBed.createComponent(StoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); 
        
    expect(component.isLoading).toBeTrue();
    let loaderDebugElement = fixture.debugElement.query(By.directive(LoaderComponent));
    let loaderInstance = loaderDebugElement.componentInstance as LoaderComponent;
    expect(loaderInstance.show).toBeTrue();

    
    tick(1000);
    subject.next([
      { id: 1, title: 'Delayed Story', url: 'http://example.com', by: 'Author', time: 1234567890 }
    ]);
    subject.complete();
    fixture.detectChanges();

    
    expect(component.isLoading).toBeFalse();
    loaderDebugElement = fixture.debugElement.query(By.directive(LoaderComponent));
    loaderInstance = loaderDebugElement.componentInstance as LoaderComponent;
    expect(loaderInstance.show).toBeFalse();
  }));

 
  
});
