import { definePageHealthTests } from '../../../core/suites/page-health';
import { COURSE_PAGE_PRODUCT } from '../config';

// One test per page in course.akashayogaacademy.com/sitemap.xml: see core/suites/page-health.ts
// Course pages that sell one product must only link to that product's checkout.
definePageHealthTests('course', { pageProduct: COURSE_PAGE_PRODUCT });
