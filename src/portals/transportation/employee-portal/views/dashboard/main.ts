import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";

@Component({
  templateUrl: './main.html', standalone: false
})
export class DashboardView implements OnInit {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  title: string;
  constructor(private activatedRoute: ActivatedRoute){
    this.title = this.activatedRoute.snapshot.data['title'];
  }

  ngOnInit(){}
}
