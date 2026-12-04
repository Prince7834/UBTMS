export const BUS_STATUSES = ['Active', 'On Route', 'Inactive', 'Maintenance'];
export const DUTY_STATUSES = ['On Duty', 'Off Duty'];
export const EMPLOYMENT_STATUSES = ['Active', 'Inactive'];
export const ROUTE_STATUSES = ['Active', 'Inactive'];

export const BUS_DOC_TYPES = ['RC', 'Insurance', 'PUC', 'Permit', 'Fitness Certificate'];
export const DRIVER_DOC_TYPES = ['Driving Licence'];
export const ALL_DOC_TYPES = [...BUS_DOC_TYPES, ...DRIVER_DOC_TYPES];
export const DOC_STATUSES = ['Valid', 'Expiring Soon', 'Expired'];

export const DOC_TYPE_LABELS = {
  RC: 'Registration Certificate (RC)',
  Insurance: 'Insurance',
  PUC: 'Pollution Under Control (PUC)',
  Permit: 'Permit',
  'Fitness Certificate': 'Fitness Certificate',
  'Driving Licence': 'Driving Licence',
};

export const STATUS_TONE = {
  Active: 'green',
  'On Route': 'blue',
  Inactive: 'gray',
  Maintenance: 'amber',
  Valid: 'green',
  'Expiring Soon': 'amber',
  Expired: 'red',
  'On Duty': 'green',
  'Off Duty': 'gray',
};
