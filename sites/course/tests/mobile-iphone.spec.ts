/** Sales pages and checkout on an iPhone 15 (WebKit, the engine of iOS Safari). Tests: ../mobile-suite.ts */
import { test } from '../fixtures';
import { defineMobileEnrollTests, mobileDevice } from '../mobile-suite';

test.use(mobileDevice('iPhone 15'));
defineMobileEnrollTests('iPhone 15');
