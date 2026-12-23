import { FirebaseWebConfig } from '../app/shared/models/auth.models';

export const environment: {
  production: boolean;
  apiBaseUrl: string;
  firebase: FirebaseWebConfig | null;
} = {
  production: false,
  apiBaseUrl: '/api/v1',
  firebase: null
};

