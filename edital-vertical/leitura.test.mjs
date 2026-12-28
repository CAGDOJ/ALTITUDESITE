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
const areas=readRoles(`CARGO 8: PERITO OFICIAL DE POLÍCIA CIVIL – ÁREA 11 (FONOAUDIOLOGIA)
CARGO 9: PERITO OFICIAL DE POLÍCIA CIVIL – ÁREA 14 (MEDICINA LEGAL)
CONHECIMENTOS GERAIS PARA OS CARGOS DE PERITO OFICIAL
PORTUGUÊS: 1 Leitura.
CONHECIMENTOS ESPECÍFICOS PARA OS CARGOS DE PERITO OFICIAL
PERITO OFICIAL – ÁREA 11: FONOAUDIOLOGIA
1 Audição.
PERITO OFICIAL – ÁREA 14: MEDICINA LEGAL
1 Identificação.
ANEXO I
Cronograma`);
assert.deepEqual(areas.map(x=>x.number),['8','9']);
assert.match(outline(areas[0]),/Audição/);
assert.doesNotMatch(outline(areas[0]),/Identificação/);
assert.doesNotMatch(outline(areas[1]),/Cronograma/);
