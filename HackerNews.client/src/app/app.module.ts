import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { AppComponent } from './app.component';
import { StoryListComponent } from './components/story-list/story-list.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { LoaderComponent } from './components/loader/loader.component';
import { FormsModule } from '@angular/forms';


@NgModule({
  declarations: [AppComponent, StoryListComponent, SearchBarComponent, LoaderComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    BrowserAnimationsModule,
    MatCardModule,
    MatInputModule,
    MatPaginatorModule,
    MatButtonModule,    
    FormsModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
