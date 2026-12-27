import {Routes} from '@angular/router';
import {DashboardView} from "./views/dashboard/dashboard";
import {ADMIN_SETUP_ROUES, EmployeePortalLayout} from "@app-global";
import {CoreCommonModuleRoutes, PortalCommonModuleRoutes} from "@app-core-module";

export const EDU_EMPLOYEE_Routes: Routes = [
    {
        path: '', component: EmployeePortalLayout,
        data: {
            workGroups: [
                {
                    key: 'Academics',
                    children: [
                        {routeTo: ['dashboard'], icon: "fa fa-dashboard", key: 'Dashboard'},
                        {routeTo: ['session'], icon: "fa fa-calendar", key: 'Session'},
                        {routeTo: ['class'], icon: "fa fa-chalkboard", key: 'Class'},
                        {routeTo: ['course'], icon: "fa fa-graduation-cap", key: 'Course', code: 'COURSE'},
                        {routeTo: ['student'], icon: "fa fa-user", key: 'Students', code: 'STD'},
                        {routeTo: ['student/fee'], icon: "fa fa-money", key: 'Fee Collection', code: 'FEE'},
                        {routeTo: ['fee-plan'], icon: "fa fa-group", key: 'Fee Plans', code: 'FEE'},
                        {routeTo: ['syllabus'], icon: "fa fa-book", key: 'Syllabus'}
                    ]
                }
            ]
        },
        children: [
            { path: '', pathMatch: 'full', redirectTo:'dashboard' },
            { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },// resolve: { items: DashboardAPIResolver },
            { path: 'session', loadChildren: () => import('portals/education/employee-portal/views/session').then(m => m.SessionModule), data: { title: 'Session', header:'Session'} },

            { path: 'class', loadChildren: () => import('portals/education/employee-portal/views/class/manage').then(m => m.ClassManageModule), data: { title: 'Class', header:'Class'} },
            { path: 'student', loadChildren: () => import('portals/education/employee-portal/views/student').then(m => m.StudentModule), data: { code: "STD", title: 'Student Fee', header:'Student Fee'} },//, canActivate:[ModuleGuard]

            { path: 'fee-plan', loadChildren: () => import('portals/education/employee-portal/views/fee/fee-plan').then(m => m.FeePlanModule), data: { code: "FEE", title: 'Student Fee', header:'Student Fee'} },

            { path: 'syllabus', loadChildren: () => import('portals/education/employee-portal/views/syllabus').then(m => m.SyllabusModule), data: { title: 'syllabus', header:'syllabus'} },

            { path: 'course', loadChildren: () => import('portals/education/employee-portal/views/course/manage').then(m => m.ManageCourseModule), data: { code:'COURSE', title: 'Course', header:'Course'} },
            { path: 'seed-course', loadChildren: () => import('portals/education/employee-portal/views/course/seed').then(m => m.CourseSeederModule), data: { title: 'Course', header:'Course'} },// todo remove
            ...PortalCommonModuleRoutes,
            ...CoreCommonModuleRoutes
        ]
    },
    ...ADMIN_SETUP_ROUES
];
export const EDU_EMPLOYEE_VIEWS = [DashboardView];
