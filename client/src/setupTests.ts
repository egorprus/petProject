/// <reference types="@testing-library/jest-dom/vitest" />
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend the global `expect` (tests use globals: true) rather than importing it from 'vitest':
// on Windows the drive-letter case can differ (c:\ vs C:\), which loads a second vitest copy
// and the matchers end up on an `expect` the tests never see.
expect.extend(matchers);
