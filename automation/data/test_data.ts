export interface TestCaseDefinition {
  id: string;
  module: string;
  name: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  preconditions: string;
  steps: string[];
  testData: Record<string, any>;
  expectedResult: string;
}

export interface TestExecutionResult extends TestCaseDefinition {
  actualResult: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'BLOCKED';
  executionTimeMs: number;
  screenshot?: string;
  error?: string;
}

export const TEST_DATA = {
  validUser: {
    email: 'harishwarreddyb1338.sse@saveethauniversity.ac.in',
    password: 'Password@123',
    name: 'Harishwar Reddy',
    phone: '+919876543210'
  },
  invalidCredentials: [
    { email: 'nonexistent@example.com', password: 'WrongPassword' },
    { email: 'invalid_email_format', password: 'Password@123' },
    { email: '', password: 'Password@123' },
    { email: 'user@example.com', password: '' }
  ],
  patients: [
    { name: 'Adam John', age: 23, gender: 'Male', smoking: 'Current', drinking: 'Heavy', risk: 'High' },
    { name: 'Dr. Sarah Connor', age: 45, gender: 'Female', smoking: 'Never', drinking: 'Social', risk: 'Low' },
    { name: 'Robert Vance', age: 61, gender: 'Male', smoking: 'Former', drinking: 'Heavy', risk: 'Medium' }
  ],
  securityInjectionStrings: [
    "' OR '1'='1",
    "<script>alert(1)</script>",
    "admin' --",
    "%00",
    "../../etc/passwd"
  ]
};
