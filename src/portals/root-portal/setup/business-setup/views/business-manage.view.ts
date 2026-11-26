import {Component, Directive, Injectable, Injector, Input, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {BusinessActionsCell, BusinessCell, HostNamesCell} from "../components/grid.cell.component";
import {ActivatedRoute} from "@angular/router";
import {DateFormatCell, ASIDE_CLASS, ASIDE_SIZE, ViewExtender, GridUISwitchCellComponent} from "@app-global";
import {Business, BusinessQueryOptions} from "../domains/business.serializer";
import {BusinessAPIResolver} from "../services/api.resolver";
import {BusinessService} from "../services/business.service";

@Component({
    templateUrl: './templates/business-manage.html',
    standalone: false
})
export class BusinessManageView extends ViewExtender<Business> implements OnInit{
    override coreState: BusinessQueryOptions = new BusinessQueryOptions();
    constructor(protected override activatedRoute: ActivatedRoute,
                protected override service: BusinessService,
                public apiResolver: BusinessAPIResolver
    ) {
        super(activatedRoute, service);
        this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: true, delete: false };
        this.gridOptions.columnDefs = [
            {headerName: 'Name', field: 'name'},
            {headerName: 'Country', field: 'countryName'},
            {headerName: 'Business', field: 'businessTypeName', cellTemplate: BusinessCell },
            {headerName: 'Active License', field: 'activeLicenseCount' },
            {headerName: 'Modules', field: 'enabledModuleCount' },
            {headerName: 'Users', field: 'userCount' },
            {headerName: 'Hostnames', field: 'hostNames', cellTemplate: HostNamesCell },
            {headerName: '', field: 'actions', cellTemplate: BusinessActionsCell },
            {headerName: 'Active', field: 'isActive', cellTemplate: GridUISwitchCellComponent}
        ];
    }

    ngOnInit() {
      this.refreshGrid();
      // this.activatedRoute.paramMap.subscribe(params => {
      //   //this.coreState.countryId = this.activatedRoute.snapshot.params.countryId;
      //   this.refreshGrid();
      // });
    }

    actionCb(row: Business) {
        const inputData = {
            id: row.id,
            data: row
        };
        this.apiResolver.showBusinessCEPopup(inputData, { text: `Edit Org Unit`, desc: `Setup Business` }, ()=>{
            this.refreshGrid();
        });
    }

    newBusiness() {
        const inputData: any = {
            id: null,
            data: null
        };
        this.apiResolver.showBusinessCEPopup(inputData, { text: `New Business`, desc: `Setup Business` }, ()=>{
            this.refreshGrid();
        });
    }
}
