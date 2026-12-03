import {Component, Injectable, Injector, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {catchError, map, Observable, pairwise, startWith, tap} from "rxjs";
import {CoreEndpointBase, BusinessAPIResolver, AlertService, MessageSeverity, unwrap} from "@app-global";


@Component({
  templateUrl: './templates/trial.html',
  standalone: false
})
export class TrialBusinessView extends CoreEndpointBase implements OnInit {
    customForm: FormGroup;
    submitted: boolean = false;
    businessTypes: Array<any> = [];
    activating = false;

    private get url() { return `${this.baseSectorAPIUrl}/v1/appSetup`; }

    successResp: any;
    constructor(private formBuilder: FormBuilder, public apiResolver: BusinessAPIResolver, public override injector: Injector) {
        super(injector);
        this.customForm = this.formBuilder.group({
            name: [null, Validators.required],
            address: [null, Validators.required],
            // branchCode: [null],
            // establishedDate: [null, Validators.required],

            businessTypeId: [null, Validators.required],
            // licenseNo: [null, Validators.required],
            // validFromDate: [null, Validators.required],
            // validToDate: [null, Validators.required],
            contactPersonEmail: [null, Validators.required],
            contactPersonName: [null, Validators.required],
            contactPersonMobile: [null, Validators.required],
            userName: [null, Validators.required],
            referenceSource: [null],
            // referenceContact: [null],
            // referenceMail: [null],
            countryId: [null, Validators.required],
            softwareId: [null, Validators.required],
        });
    }
    ngOnInit(): void {
        // const date = new Date();
        // const d = DateHelper.toDateControlFormat(date);
        // const toDate = DateHelper.toDateControlFormat(date.setFullYear(date.getFullYear() + 1));
        // this.customForm.patchValue({
        //     name: ,
        //     address: 'test address',
        //     // branchCode: 'code 000',
        //     // establishedDate: d,
        //
        //     orgBusinessTypeId: null,
        //     // licenseNo: 'licenseNo',
        //     // validFromDate: d,
        //     // validToDate: toDate,
        //     contactPersonEmail: 'a@b.com',
        //     contactPersonName: 'test',
        //     contactPersonMobile: '9999999999',
        //     userName: 'test',
        //     operatedById: null,
        //     referenceSource: null,
        //     // referenceContact: null,
        //     // referenceMail: null,
        //     countryId: null
        // });

      const formItemChange=([prev, next]: [any, any])=>
      {
        if(prev != next)
        {
          const { businessTypes } =  this.apiResolver.masterType.softwares.find(r => r.id == next);
          this.businessTypes = businessTypes;
          if(this.businessTypes?.length == 1){
            this.formBusinessType.setValue(this.businessTypes[0].id);
          }
        }
      };
      this.customForm.get('softwareId').valueChanges.pipe(startWith(null as string), pairwise()).subscribe(formItemChange);
    }

    get formCountryId(){ return <FormArray>this.customForm.get('countryId'); }
    get formRefSource() { return <FormArray>this.customForm.get('referenceSource'); }
    get formSoftware() { return <FormArray>this.customForm.get('softwareId'); }
    get formBusinessType(){ return <FormArray>this.customForm.get('orgBusinessTypeId'); }

    /*updateSoftware(val){
        this.formSoftware.setValue(val);
        this.formBusinessType.reset();
        this.businessTypes = this.apiResolver.masterType.softwares.find(r => r.id == val).businessTypes;
        if(this.businessTypes?.length == 1){
            this.formBusinessType.setValue(this.businessTypes[0].id);
        }
    }*/

    // convenience getter for easy access to form fields
    get f() { return this.customForm.controls; }

    onSubmit(customForm: any) {
        // stop here if form is invalid
        if (customForm.invalid) {
            return;
        }
        this.submitted = true;

        const performAction = (resp: any)=> {
            this.submitted = false;
            this.successResp = resp;
        };

        const failure = ()=> {
            this.submitted = false;
            this.successResp = null;
        };

        const formValues = customForm.getRawValue();
        formValues.origin = location.host;
        // TrialTenantReq expects ownerUserName, not userName
        formValues.ownerUserName = formValues.userName;
        delete formValues.userName;
        this.trialRegister(formValues).subscribe(performAction, failure);
    }

    public trialRegister(item: any): Observable<any> {
        return this.httpClient.post(`${this.url}/trialRegister`, item)
            .pipe(
                tap(data => data),
                catchError(error => error)
            );
    }

    activateOrg() {
        if (!this.successResp?.data?.tenantId) return;
        this.activating = true;
        const { tenantId, orgUnitId } = this.successResp?.data;
        const req = { tenantId: tenantId, orgId: orgUnitId };

        this.httpClient.post(`${this.url}/${tenantId}/activate`, req).subscribe({
            next: (resp: any) => {
                this.activating = false;
                this.alertService.showMessage('Success', resp.message || 'Organization activated successfully', MessageSeverity.success);
                window.location.href = this.successResp.data.url;
            },
            error: (err) => {
                this.activating = false;
                this.alertService.showMessage('Error', 'Failed to activate organization', MessageSeverity.error);
            }
        });
    }
}
