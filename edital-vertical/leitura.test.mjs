import {readRoles,outline} from './leitura.mjs';
import assert from 'node:assert/strict';
const sample=`/Área
CONHECIMENTOS BÁSICOS
LÍNGUA PORTUGUESA: 1 Interpretação de textos.
CONHECIMENTOS ESPECÍFICOS
[INICIO PAGINA 10]
CARGO 1: Perito Oficial de
Natureza Criminal – Área 1: Informática
REDES: 1 Protocolos.
CARGO 2: Perito Oficial de
Natureza Criminal – Área 2: Engenharia
FÍSICA: 1 Mecânica.`;
const rows=readRoles(sample);
assert.equal(rows.length,2);
assert.match(rows[0].cargo,/Informática/);
assert.equal(rows[0].page,10);
assert.match(outline(rows[0]),/PORTUGUESA/);
assert.doesNotMatch(outline(rows[0]),/Mecânica/);
assert.match(outline(rows[1]),/Mecânica/);
assert.equal(readRoles('CONTEÚDO PROGRAMÁTICO\n01\nAnalista – Área Judiciária\nDireito Civil: Pessoas.')[0].cargo,'01 – Analista – Área Judiciária');
