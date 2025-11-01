import request from 'supertest';
import app from '../src/app';
import Link from '../src/models/Link';

describe('GET /api/stats/:code', () => {
  let code: string;
  beforeAll(async () => {
    const link = new Link({ code: 'stats123', longUrl: 'https://exemplo.com', isActive: true });
    await link.save();
    code = link.code;
  });

  it('deve retornar estatísticas do link', async () => {
    // Simula cliques de diferentes países e referers
    await request(app).get(`/${code}`).set('x-forwarded-for', '8.8.8.8').set('referer', 'https://google.com');
    await request(app).get(`/${code}`).set('x-forwarded-for', '1.1.1.1').set('referer', 'https://bing.com');
    await request(app).get(`/${code}`).set('x-forwarded-for', '8.8.8.8').set('referer', 'https://google.com');
    const res = await request(app).get(`/api/stats/${code}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('code', code);
    expect(res.body).toHaveProperty('longUrl', 'https://exemplo.com');
    expect(res.body).toHaveProperty('clickCount', 3);
    expect(res.body.countries.length).toBeGreaterThan(0);
    expect(res.body.referrers.length).toBeGreaterThan(0);
    expect(res.body.daily.length).toBeGreaterThan(0);
  });

  it('deve retornar 404 para código inexistente', async () => {
    const res = await request(app).get('/api/stats/naoencontrado');
    expect(res.status).toBe(404);
  });
});
