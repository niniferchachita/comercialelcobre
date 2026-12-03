DELETE FROM pos_movimientos;
DELETE FROM pos_bancos;
DELETE FROM pos_cierres;
DELETE FROM pos_cxp;
DELETE FROM pos_inventario;
DELETE FROM pos_contingencia;
DELETE FROM pos_cierres_mes;
DELETE FROM pos_cierres_mes_emp;
DELETE FROM pos_usuarios;

INSERT OR REPLACE INTO pos_usuarios (id, nombre, usuario, pass, rol, sueldoBase, diasLab, anticipos)
VALUES ('1', 'Admin General', 'admin', 'admin123', 'admin', 0, 0, 0);

DELETE FROM pos_meta;

INSERT INTO pos_meta (clave, valor, updated_at)
VALUES (
  'estado_principal',
  '{"usuarios":[{"id":"1","nombre":"Admin General","usuario":"admin","pass":"admin123","rol":"admin","sueldoBase":0,"diasLab":0,"anticipos":0}],"saldoCajaGeneral":0,"cajaChicaAbierta":false,"turnosActivos":[],"movimientosGenerales":[],"cxp":[],"transferenciasBancos":[],"historialCierres":[],"movimientos":[],"bancos":[],"cierres":[],"contingencia":[],"cierresMes":[],"cierresMesEmp":[]}',
  datetime('now')
);
