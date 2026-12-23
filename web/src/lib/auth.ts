import { createAuthClient } from 'better-auth/react';
import { adminClient, inferAdditionalFields } from 'better-auth/client/plugins';
import { API_URL } from './api';

/**
 * Better Auth React client. Uses session cookies.
 *
 * Surface:
 *   auth.signIn.email({ email, password })
 *   auth.signUp.email({ email, password, name, country, city })
 *   auth.forgetPassword({ email })
 *   auth.signOut()
 *   const { data: session } = auth.useSession()
 */
export const auth = createAuthClient({
  baseURL: API_URL,
  plugins: [
    adminClient(),
    // Sign-up accepts these too. They are stored on the profile, so read them
    // from /api/me; they are not on session.user.
    inferAdditionalFields({
      user: {
        country: { type: 'string', required: false, returned: false },
        city: { type: 'string', required: false, returned: false },
      },
    }),
  ],
});

export type Role = 'customer' | 'business_owner' | 'staff' | 'admin';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};
