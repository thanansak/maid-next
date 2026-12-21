/**
 * Shared select/dropdown option types used across employee forms.
 */

export interface SelectOption {
  value: string;
  label: string;
}

export interface BankOption extends SelectOption {
  logo_url?: string | null;
}

export interface EmployeeFormOptions {
  prefixes: SelectOption[];
  genders: SelectOption[];
  positions: SelectOption[];
  educationLevels: SelectOption[];
  employeeTypes: SelectOption[];
  banks: BankOption[];
  contractStatuses: SelectOption[];
}
