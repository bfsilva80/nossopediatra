/*
 * Teste da data local (src/lib/dataLocal.ts).
 *
 * Falha real que este teste trava: "hoje" era calculado com
 * toISOString().slice(0, 10), que é UTC. No Brasil, das 21h à meia-noite, o app
 * gravava o dia seguinte. Se alguém trocar a função de volta para UTC, ou voltar
 * a usar toISOString() para o dia em alguma tela, falha aqui.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// Precisa vir antes de qualquer Date: fixa o fuso do teste em Brasília (UTC-3).
process.env.TZ = 'America/Sao_Paulo';

const base = new URL('../src/', import.meta.url);
const { dataLocalISO } = await import(new URL('lib/dataLocal.ts', base).href);

test('fuso do teste é UTC-3', () => {
  assert.equal(new Date('2026-03-10T12:00:00Z').getTimezoneOffset(), 180);
});

test('22h30 em Brasília ainda é o mesmo dia (em UTC já seria o dia seguinte)', () => {
  const jantar = new Date('2026-03-10T01:30:00Z'); // 09/03 às 22h30 em Brasília
  assert.equal(jantar.toISOString().slice(0, 10), '2026-03-10', 'premissa: em UTC o dia já virou');
  assert.equal(dataLocalISO(jantar), '2026-03-09');
});

test('o dia vira à meia-noite local, não às 21h', () => {
  assert.equal(dataLocalISO(new Date('2026-03-10T02:59:59Z')), '2026-03-09'); // 23h59 local
  assert.equal(dataLocalISO(new Date('2026-03-10T03:00:00Z')), '2026-03-10'); // 00h00 local
});

test('virada de mês e de ano à noite', () => {
  assert.equal(dataLocalISO(new Date('2026-03-01T01:00:00Z')), '2026-02-28');
  assert.equal(dataLocalISO(new Date('2027-01-01T02:00:00Z')), '2026-12-31');
});

test('mês e dia sempre com dois dígitos', () => {
  assert.equal(dataLocalISO(new Date(2026, 0, 5, 9, 0)), '2026-01-05');
});

test('sem argumento, devolve o dia de hoje no fuso local', () => {
  const agora = new Date();
  const esperado = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, '0'),
    String(agora.getDate()).padStart(2, '0'),
  ].join('-');
  assert.equal(dataLocalISO(), esperado);
});

test('nenhuma tela calcula o dia com toISOString()', () => {
  const achados = [];
  const varrer = dir => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const url = new URL(item.name + (item.isDirectory() ? '/' : ''), dir);
      if (item.isDirectory()) varrer(url);
      else if (/\.tsx?$/.test(item.name)) {
        readFileSync(url, 'utf8').split('\n').forEach((linha, i) => {
          const codigo = linha.replace(/\/\/.*$/, '').replace(/^\s*\*.*$/, '');
          if (codigo.includes('toISOString(')) achados.push(`${url.pathname.split('/src/')[1]}:${i + 1}`);
        });
      }
    }
  };
  varrer(base);
  assert.deepEqual(achados, [], 'use dataLocalISO() de src/lib/dataLocal.ts');
});
