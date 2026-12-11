// Web-only domain logic: input validation schemas and database queries.
export { ParseEmail } from "./schemas/email-parser";
export { listURLs, isDomainInDatabase } from './queries/urls';
export { ParseUrl } from "./schemas/url-parser";
