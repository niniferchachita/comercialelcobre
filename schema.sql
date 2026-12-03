CREATE TABLE IF NOT EXISTS pos_meta (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pos_usuarios (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL,
  pass TEXT NOT NULL,
  rol TEXT NOT NULL,
  sueldoBase REAL DEFAULT 0,
  diasLab INTEGER DEFAULT 0,
  anticipos REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pos_movimientos (
  id INTEGER PRIMARY KEY,
  fechaHora TEXT,
  usuarioId INTEGER,
  usuario TEXT,
  origen TEXT,
  categoria TEXT,
  proveedor TEXT,
  concepto TEXT,
  monto REAL DEFAULT 0,
  tipo TEXT
);

CREATE TABLE IF NOT EXISTS pos_bancos (
  id INTEGER PRIMARY KEY,
  movId INTEGER,
  fechaHora TEXT,
  usuarioId INTEGER,
  usuario TEXT,
  banco TEXT,
  tipo TEXT,
  comprobante TEXT,
  concepto TEXT,
  monto REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pos_cierres (
  id INTEGER PRIMARY KEY,
  fechaHora TEXT,
  cajeroId INTEGER,
  cajeroNombre TEXT,
  baseInicial REAL DEFAULT 50,
  saldoTeorico REAL DEFAULT 0,
  montoContado REAL DEFAULT 0,
  diferencia REAL DEFAULT 0,
  noContoDinero INTEGER DEFAULT 0,
  usoContador INTEGER DEFAULT 0,
  desglose_json TEXT,
  aprobadoCajaGeneral INTEGER DEFAULT 0,
  montoSumadoCajaGeneral REAL DEFAULT 0,
  observacionAdmin TEXT
);

CREATE TABLE IF NOT EXISTS pos_cxp (
  id INTEGER PRIMARY KEY,
  acreedor TEXT,
  doc TEXT,
  total REAL DEFAULT 0,
  saldo REAL DEFAULT 0,
  vence TEXT
);

CREATE TABLE IF NOT EXISTS pos_inventario (
  id INTEGER PRIMARY KEY,
  codigo TEXT,
  nombre TEXT,
  precio REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pos_contingencia (
  id INTEGER PRIMARY KEY,
  ticket TEXT,
  fechaHora TEXT,
  usuarioId INTEGER,
  usuario TEXT,
  items_json TEXT,
  resumen TEXT,
  total REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pos_cierres_mes (
  id INTEGER PRIMARY KEY,
  periodo TEXT,
  fechaArchivo TEXT,
  usuario TEXT,
  datos_json TEXT
);

CREATE TABLE IF NOT EXISTS pos_cierres_mes_emp (
  id INTEGER PRIMARY KEY,
  periodo TEXT,
  fechaCierre TEXT,
  cerradoPor TEXT,
  usuarioId INTEGER,
  nombre TEXT,
  rol TEXT,
  turnosCount INTEGER DEFAULT 0,
  efectivoEntregado REAL DEFAULT 0,
  gastosCajaChica REAL DEFAULT 0,
  diferenciaEfectivo REAL DEFAULT 0,
  bancoLoja REAL DEFAULT 0,
  bancoPichincha REAL DEFAULT 0,
  totalOperadoMes REAL DEFAULT 0
);
