export type SurelyIssue = {
  message: string;
  input?: any;
  code: string;
  path: string;
  subIssues?: SurelyIssue[];
};
