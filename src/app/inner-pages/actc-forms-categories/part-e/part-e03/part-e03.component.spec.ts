/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartE03Component } from './part-e03.component';

describe('PartE03Component', () => {
  let component: PartE03Component;
  let fixture: ComponentFixture<PartE03Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartE03Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartE03Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
