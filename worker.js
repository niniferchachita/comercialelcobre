export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json; charset=utf-8'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      if (url.pathname === '/api/estado' && request.method === 'GET') {
        const row = await env.DB.prepare('SELECT valor, updated_at FROM pos_meta WHERE clave = ?').bind('estado_principal').first();
        return new Response(JSON.stringify({ ok: true, estado: row ? JSON.parse(row.valor) : null, updated_at: row?.updated_at || null }), { headers: cors });
      }

      if (url.pathname === '/api/estado' && request.method === 'POST') {
        const body = await request.json();
        const estado = body.estado || body;
        const nowIso = new Date().toISOString();
        await env.DB.prepare(`
          INSERT INTO pos_meta (clave, valor, updated_at) VALUES ('estado_principal', ?, ?)
          ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor, updated_at = excluded.updated_at
        `).bind(JSON.stringify(estado), nowIso).run();
        return new Response(JSON.stringify({ ok: true, updated_at: nowIso }), { headers: cors });
      }

      if (url.pathname === '/api/batch' && request.method === 'POST') {
        const body = await request.json();
        const { entidad, filas, reemplazar } = body;
        const lista = Array.isArray(filas) ? filas : [];
        const nowIso = new Date().toISOString();
        const tablas = {
          movimientos: 'pos_movimientos', bancos: 'pos_bancos', cierres: 'pos_cierres',
          cxp: 'pos_cxp', inventario: 'pos_inventario', contingencia: 'pos_contingencia',
          usuarios: 'pos_usuarios', cierres_mes: 'pos_cierres_mes', cierres_mes_emp: 'pos_cierres_mes_emp'
        };
        if (reemplazar && tablas[entidad]) await env.DB.prepare(`DELETE FROM ${tablas[entidad]}`).run();

        const stmts = lista.map(item => {
          if (entidad === 'movimientos') return env.DB.prepare('INSERT OR REPLACE INTO pos_movimientos (id, fechaHora, usuarioId, usuario, origen, categoria, proveedor, concepto, monto, tipo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(item.id, item.fechaHora || '', item.usuarioId || null, item.usuario || '', item.origen || '', item.categoria || '', item.proveedor || '', item.concepto || '', Number(item.monto) || 0, item.tipo || 'egreso');
          if (entidad === 'bancos') return env.DB.prepare('INSERT OR REPLACE INTO pos_bancos (id, movId, fechaHora, usuarioId, usuario, banco, tipo, comprobante, concepto, monto) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(item.id, item.movId || item.id, item.fechaHora || '', item.usuarioId || null, item.usuario || '', item.banco || '', item.tipo || 'ingreso', item.comprobante || '', item.concepto || '', Number(item.monto) || 0);
          if (entidad === 'cxp') return env.DB.prepare('INSERT OR REPLACE INTO pos_cxp (id, acreedor, doc, total, saldo, vence) VALUES (?, ?, ?, ?, ?, ?)').bind(item.id, item.acreedor || '', item.doc || '', Number(item.total) || 0, Number(item.saldo) || 0, item.vence || '');
          if (entidad === 'inventario') return env.DB.prepare('INSERT OR REPLACE INTO pos_inventario (id, codigo, nombre, precio) VALUES (?, ?, ?, ?)').bind(item.id, item.codigo || '', item.nombre || '', Number(item.precio) || 0);
          if (entidad === 'contingencia') return env.DB.prepare('INSERT OR REPLACE INTO pos_contingencia (id, ticket, fechaHora, usuarioId, usuario, items_json, resumen, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(item.id, item.ticket || '', item.fechaHora || '', item.usuarioId || null, item.usuario || '', JSON.stringify(item.items || []), item.resumen || '', Number(item.total) || 0);
          if (entidad === 'cierres') return env.DB.prepare('INSERT OR REPLACE INTO pos_cierres (id, fechaHora, cajeroId, cajeroNombre, baseInicial, saldoTeorico, montoContado, diferencia, noContoDinero, usoContador, desglose_json, aprobadoCajaGeneral, montoSumadoCajaGeneral, observacionAdmin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(item.id, item.fechaHora || '', item.cajeroId || null, item.cajeroNombre || '', Number(item.baseInicial) || 50, Number(item.saldoTeorico) || 0, Number(item.montoContado) || 0, Number(item.diferencia) || 0, item.noContoDinero ? 1 : 0, item.usoContador ? 1 : 0, JSON.stringify(item.desglose || []), item.aprobadoCajaGeneral ? 1 : 0, Number(item.montoSumadoCajaGeneral) || 0, item.observacionAdmin || '');
          if (entidad === 'usuarios') return env.DB.prepare('INSERT OR REPLACE INTO pos_usuarios (id, nombre, usuario, pass, rol, sueldoBase, diasLab, anticipos) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(item.id, item.nombre || '', item.user || item.usuario || '', item.pass || '', item.rol || 'cajero', Number(item.sueldoBase) || 0, Number(item.diasLab) || 0, Number(item.anticipos) || 0);
          if (entidad === 'cierres_mes') return env.DB.prepare('INSERT OR REPLACE INTO pos_cierres_mes (id, periodo, fechaArchivo, usuario, datos_json) VALUES (?, ?, ?, ?, ?)').bind(item.id, item.periodo || '', item.fechaArchivo || '', item.usuario || '', JSON.stringify(item));
          if (entidad === 'cierres_mes_emp') return env.DB.prepare('INSERT OR REPLACE INTO pos_cierres_mes_emp (id, periodo, fechaCierre, cerradoPor, usuarioId, nombre, rol, turnosCount, efectivoEntregado, gastosCajaChica, diferenciaEfectivo, bancoLoja, bancoPichincha, totalOperadoMes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(item.id, item.periodo || '', item.fechaCierre || '', item.cerradoPor || '', item.usuarioId || null, item.nombre || '', item.rol || '', Number(item.turnosCount) || 0, Number(item.efectivoEntregado) || 0, Number(item.gastosCajaChica) || 0, Number(item.diferenciaEfectivo) || 0, Number(item.bancoLoja) || 0, Number(item.bancoPichincha) || 0, Number(item.totalOperadoMes) || 0);
          return null;
        }).filter(Boolean);

        if (stmts.length) await env.DB.batch(stmts);
        if (body.estado) {
          await env.DB.prepare(`
            INSERT INTO pos_meta (clave, valor, updated_at) VALUES ('estado_principal', ?, ?)
            ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor, updated_at = excluded.updated_at
          `).bind(JSON.stringify(body.estado), nowIso).run();
        }
        return new Response(JSON.stringify({ ok: true, procesados: stmts.length, updated_at: nowIso }), { headers: cors });
      }

      return new Response(JSON.stringify({ ok: false, error: 'Ruta no encontrada' }), { status: 404, headers: cors });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500, headers: cors });
    }
  }
};

  if (!url.pathname.startsWith('/api/') && env.ASSETS) {
    return await env.ASSETS.fetch(request);
  }
  return new Response(JSON.stringify({ ok: false, error: 'Ruta no encontrada' }), { status: 404, headers: cors });
} catch (err) {
  return new Response(JSON.stringify({ ok: false, error: err.message || 'Error interno' }), { status: 500, headers: cors });
}
}
};