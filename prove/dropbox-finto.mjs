// Un Dropbox finto per le prove della sincronizzazione, a schermo e senza: nessuna richiesta esce davvero, chiave e gettoni sono inventati.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export const CHIAVE = 'chiavediprova';
const risposta = (stato, corpo, intestazioni) => new Response(typeof corpo === 'object' && !(corpo instanceof Blob) ? JSON.stringify(corpo) : corpo, { status: stato, headers: intestazioni });
const no = (stato, perche, intestazioni) => risposta(stato, { error_summary: perche + '/..', error: { '.tag': perche } }, intestazioni);

// Un Dropbox finto: file con revisioni, gettoni che scadono, guasti a comando
export function dropboxFinto() {
  const x = {
    file: new Map(), n: 0, validi: new Set(), rinnovi: new Set(), senzaRete: false, primaDiCaricare: null, guasto: null, chiamate: [], sfida: null, ritorno: null, revocati: 0, caricati: [],
    metti(nome, testo) { x.file.set(nome, { rev: 'r' + (++x.n), blob: new Blob([testo]), quando: new Date(1700000000000 + x.n * 1000).toISOString() }); },
    testo: nome => x.file.get(nome).blob.text(),
    dati: async () => JSON.parse(await x.testo('/dati.json')).dati,
    async fetch(indirizzo, { body, headers = {} }) {
      const via = new URL(indirizzo).pathname;
      x.chiamate.push(via);
      if (x.senzaRete) throw new TypeError('Failed to fetch');
      if (via === '/oauth2/token') {
        const c = Object.fromEntries(body);
        assert.equal(c.client_id, CHIAVE);
        assert.equal('client_secret' in c, false);
        if (c.grant_type === 'authorization_code') {
          const giusto = createHash('sha256').update(c.code_verifier).digest('base64url') === x.sfida && c.code === 'codice' && c.redirect_uri === x.ritorno;
          if (!giusto) return risposta(400, { error: 'invalid_grant' });
          x.rinnovi.add('rinnovo-' + (++x.n));
          return risposta(200, { access_token: accesso(), refresh_token: [...x.rinnovi].at(-1), expires_in: 14400 });
        }
        if (!x.rinnovi.has(c.refresh_token)) return risposta(400, { error: 'invalid_grant' });
        return risposta(200, { access_token: accesso(), expires_in: 14400 });
      }
      if (!x.validi.has(String(headers.Authorization).replace('Bearer ', ''))) return no(401, 'expired_access_token');
      if (x.guasto && x.guasto.via.test(via)) return no(x.guasto.stato, x.guasto.perche, x.guasto.intestazioni);
      if (via === '/2/auth/token/revoke') { x.rinnovi.clear(); x.validi.clear(); x.revocati++; return risposta(200, 'null'); }
      const c = headers['Dropbox-API-Arg'] ? JSON.parse(headers['Dropbox-API-Arg']) : JSON.parse(body);
      const nome = String(c.path || '').startsWith('id:') ? c.path.slice(3) : c.path, f = x.file.get(nome);
      if (via === '/2/files/get_metadata') return f ? risposta(200, { '.tag': 'file', rev: f.rev }) : no(409, 'path/not_found');
      if (via === '/2/files/download') return f ? risposta(200, f.blob) : no(409, 'path/not_found');
      if (via === '/2/files/list_folder') return risposta(200, { entries: [...x.file].map(([k, v]) => ({ '.tag': 'file', name: k.slice(1), id: 'id:' + k, server_modified: v.quando })), has_more: false });
      if (via === '/2/files/upload') {
        if (x.primaDiCaricare) { const prima = x.primaDiCaricare; x.primaDiCaricare = null; await prima(); return x.fetch(indirizzo, { body, headers }); }
        const testo = await new Blob([body]).text();
        x.caricati.push(testo);
        let qui = nome;
        const ora = x.file.get(nome);
        if (c.mode['.tag'] === 'update' ? !ora || ora.rev !== c.mode.update : !!ora) {
          if (!c.autorename) return no(409, 'path/conflict/file');
          qui = nome.replace('.json', ' (1).json');
        }
        x.metti(qui, testo);
        return risposta(200, { rev: x.file.get(qui).rev });
      }
      throw new Error('chiamata non prevista: ' + via);
    }
  };
  const accesso = () => { const g = 'accesso-' + (++x.n); x.validi.add(g); return g; };
  return x;
}
