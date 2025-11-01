import request from 'supertest';
import app from '../src/app';

describe('POST /api/shorten', () => {
  it('deve criar um link encurtado', async () => {
    const res = await request(app)
      .post('/api/shorten')
      .send({ longUrl: 'https://exemplo.com' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('code');
    expect(res.body).toHaveProperty('shortUrl');
    expect(res.body.longUrl).toBe('https://exemplo.com');
  });

  it('deve retornar erro se longUrl faltar', async () => {
    const res = await request(app)
      .post('/api/shorten')
      .send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
  it('deve criar um link com custom alias', async () => {
    const res = await request(app)
      .post('/api/shorten')
      .send({ longUrl: 'https://exemplo.com/alias', customAlias: 'meualias' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('meualias');
    expect(res.body.shortUrl).toContain('meualias');
  });

  it('deve retornar erro se custom alias já existir', async () => {
    // Cria primeiro
    await request(app)
      .post('/api/shorten')
      .send({ longUrl: 'https://exemplo.com/alias2', customAlias: 'duplicado' });
    // Tenta duplicar
    const res = await request(app)
      .post('/api/shorten')
      .send({ longUrl: 'https://exemplo.com/alias3', customAlias: 'duplicado' });
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('error');
  });

  it('deve criar link com expiração e recusar após expirar', async () => {
    const expireAt = new Date(Date.now() + 1000).toISOString();
    const res = await request(app)
      .post('/api/shorten')
      .send({ longUrl: 'https://exemplo.com/expira', expireAt });
    expect(res.status).toBe(201);
    const code = res.body.code;
    // Aguarda expirar
    await new Promise(r => setTimeout(r, 1200));
    const redirect = await request(app).get(`/${code}`);
    expect(redirect.status).toBe(410);
  });

  it('deve criar link com limite de cliques e recusar após atingir', async () => {
    const res = await request(app)
      .post('/api/shorten')
      .send({ longUrl: 'https://exemplo.com/limite', maxClicks: 2 });
    expect(res.status).toBe(201);
    const code = res.body.code;
    // Dois acessos OK
    expect((await request(app).get(`/${code}`)).status).toBe(302);
    expect((await request(app).get(`/${code}`)).status).toBe(302);
    // Terceiro acesso bloqueado
    expect((await request(app).get(`/${code}`)).status).toBe(410);
  });
});
