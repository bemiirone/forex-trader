import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { describe, it, beforeEach, expect } from 'vitest';

describe('AppComponent', () => {
  let component: AppComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AppComponent]
    });

    component = TestBed.inject(AppComponent);
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct title', () => {
    expect(component.title).toBe('forex-client');
  });
});
