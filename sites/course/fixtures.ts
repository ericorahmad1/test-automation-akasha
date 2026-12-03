/**
 * Fixtures for course.akashayogaacademy.com: the shared ones (site, findings, errors, sitePage,
 * navigation) plus this site's Page Objects. Every spec in sites/course/tests/ imports from here.
 */
import { expect, test as core } from '../../core/fixtures';
import { CourseCheckoutPage } from './pages/course-checkout-page';
import { CourseLandingPage } from './pages/course-landing-page';

export const test = core.extend<{ courseLanding: CourseLandingPage; courseCheckout: CourseCheckoutPage }>({
  courseLanding: async ({ page }, use) => use(new CourseLandingPage(page)),
  courseCheckout: async ({ page }, use) => use(new CourseCheckoutPage(page)),
});

export { expect };
