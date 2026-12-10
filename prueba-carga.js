import http from 'k6/http';
import { check, sleep } from 'k6';

const SUPABASE_URL = (__ENV.VITE_SUPABASE_URL || '').replace(/['"\r\n]/g, '').trim();
const ANON_KEY = (__ENV.VITE_SUPABASE_PUBLISHABLE_KEY || __ENV.VITE_SUPABASE_ANON_KEY || '').replace(/['"\r\n]/g, '').trim();
const EMAIL = 'admin@fundosancarlos.cl';
const PASSWORD = 'Admin.123';


export const options = {
  vus: 15,
  duration: '15s',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  const loginRes = http.post(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    JSON.stringify({ email: EMAIL, password: PASSWORD }),
    {
      headers: {
        apikey: ANON_KEY,
        'Content-Type': 'application/json',
      },
    }
  );
  return { token: loginRes.json('access_token') };
}

export default function (data) {
  const params = {
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${data.token}`,
      'Content-Type': 'application/json',
    },
  };

  const res = http.get(`${SUPABASE_URL}/rest/v1/corrales?select=*`, params);

  check(res, {
    'estado es 200': (r) => r.status === 200,
    'tiempo menor a 2s': (r) => r.timings.duration < 2000,
  });

  sleep(1);
}
