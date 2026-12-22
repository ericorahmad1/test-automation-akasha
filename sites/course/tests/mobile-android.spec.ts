/** Sales pages and checkout on a Pixel 7 (Chrome for Android). Tests: ../mobile-suite.ts */
import { test } from '../fixtures';
import { defineMobileEnrollTests, mobileDevice } from '../mobile-suite';

test.use(mobileDevice('Pixel 7'));
defineMobileEnrollTests('Pixel 7');
