import request from 'supertest';
import app from '../src/app';
import Link from '../src/models/Link';

describe('GET /:code', () => {
  let code: string;
  beforeAll(async () => {
    const link = new Link({ code: 'test123', longUrl: 'https://exemplo.com', isActive: true });
    await link.save();
    code = link.code;
  });

  it('deve redirecionar para a URL original', async () => {
    const res = await request(app).get(`/${code}`);
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('https://exemplo.com');
  });

  it('deve retornar 404 para código inexistente', async () => {
    const res = await request(app).get('/naoencontrado');
    expect(res.status).toBe(404);
  });

  it('deve redirecionar preservando query string', async () => {
    const link = new Link({ code: 'query123', longUrl: 'https://exemplo.com/search', isActive: true });
    await link.save();
    const res = await request(app).get('/query123?foo=bar&x=1');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('https://exemplo.com/search?foo=bar&x=1');
  });

  it('deve retornar 404 para link inativo', async () => {
    const link = new Link({ code: 'inativo', longUrl: 'https://exemplo.com', isActive: false });
    await link.save();
    const res = await request(app).get('/inativo');
    expect(res.status).toBe(404);
  });
});
