// --- Interfaces de Datos Centralizadas ---

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

export interface Presentacion {
  precioventa: number;
  existencia: number;
}

export interface Producto {
  _id?: string; // Mongoose usa _id
  sku: string;
  nombreCorto: string;
  nombreLargo?: string;
  precioVenta: number; 
  existencia: number; 
  presentacion?: Map<string, Presentacion>;
  categoria?: string;
  fotos: string[];
  // La siguiente propiedad se puede derivar de 'fotos' en el componente si es necesario
  // imagenUrl?: string; 
}

export interface Empresa {
  _id?: string; // Mongoose usa _id
  code: string;
  nombre: string;
  logo?: string;
  leitmotiv?: string;
  empresaTipo?: string; // Debería ser un enum EmpresaTipo
  codigoPais: string; // Debería ser un enum PaisCodigo
  telefono?: string;
  whatsApp: string;
  email?: string;
  direccion?: string;
  geoUbicacion?: {
    type: string;
    coordinates: number[];
  };
  areaInfluencia?: number;
  opcionIA?: boolean;
  tipoWebPg?: string; // Debería ser un enum TipoWebPg
  saludoBienvenida?: string;
  saludoDespedida?: string;
  categorias?: string[];
  productos: Producto[];
  cuenta?: string; // Cuenta destino Bancolombia
  tipoCuenta?: 'AH' | 'CC'; // Tipo de cuenta Bancolombia
}