// Define the return type for validation functions
type ValidationFunctionRetrnType = boolean | string;

// Define a set of validation rules
const allRules = {
  // Rule to validate an email
  isEmail: (value: string): ValidationFunctionRetrnType => {
    // If the value is empty, return an error message
    if (!value) {
      return 'Email is empty';
    }
    // If the value is a valid email, return true
    if (validateEmail(value)) {
      return true;
    }
    // If the value is not a valid email, return an error message
    return 'Email is not correct';
  },
  // Rule to check if a value is provided
  isRequired: (value: any): ValidationFunctionRetrnType => {
    // If the value is not provided, return an error message
    if (!value) return 'Required';
    // If the value is provided, return true
    return true;
  },
  isPassword(value: string): ValidationFunctionRetrnType {
    if (/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/g.test(value)) {
      return true;
    }

    return 'Password must contain letters, numbers, and at least one special character';
  },
  isAtLeastOneSelected(value: Array<any>): ValidationFunctionRetrnType {
    if (value.length) {
      return true;
    }
    return 'At least one option must be selected';
  },
  // Rule to check if confirm password matches the password
  isPasswordMatch: (
    value: string,
    formValues?: any
  ): ValidationFunctionRetrnType => {
    // If no form values are provided, we can't validate
    if (!formValues) {
      return 'Unable to validate password match';
    }
    // If the confirm password matches the password, return true
    if (value === formValues.password) {
      return true;
    }
    // If passwords don't match, return an error message
    return 'Passwords do not match';
  },
};

// Helper function to validate an email
function validateEmail(value: string): boolean {
  // Use a regular expression to check if the value is a valid email
  return /.+@.+/.test(value);
}

// Define a type for all rule names
export type AllRulesType = keyof typeof allRules;

// Function to get a validation rule by name
export function getRule(name: AllRulesType, formValues?: any) {
  // If the rule exists, return it with form values support, otherwise return a function that always returns true
  const rule = allRules[name];
  if (rule) {
    return function (value: any) {
      // Pass both value and formValues to the rule function
      return rule(value, formValues);
    };
  }
  return function (value: any) {
    return true;
  };
}
