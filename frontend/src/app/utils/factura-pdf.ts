import { jsPDF } from 'jspdf';
import { DetalleFactura } from '../interfaces/detalle-factura';
import { Empresa } from '../interfaces/empresa';
import { FacturaCompleta } from '../interfaces/factura-completa';
import { Pago } from '../interfaces/pago';

interface Columna {
  titulo: string;
  ancho: number;
  alinear?: 'left' | 'center' | 'right';
}

type ColorRGB = [number, number, number];

export function formatearDinero(valor: string | number | null | undefined): string {
  const numero = Number(valor ?? 0);
  return '$' + (Number.isFinite(numero) ? numero.toFixed(2) : '0.00');
}

export function formatearFecha(valor: string | null | undefined): string {
  if (!valor) return '-';
  const partes = valor.substring(0, 10).split('-');
  if (partes.length !== 3) return valor;
  const [anio, mes, dia] = partes;
  return `${dia}/${mes}/${anio}`;
}

export function generarReporteFacturaPDF(f: FacturaCompleta, empresa?: Empresa): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const azul: ColorRGB = [30, 41, 59];
  const gris: ColorRGB = [241, 245, 249];
  const grisAlterno: ColorRGB = [248, 250, 252];
  const margen = 15;
  const ancho = 180;
  const limiteInferior = 272;
  let y = 15;

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);

  const asegurarEspacio = (altura: number): void => {
    if (y + altura > limiteInferior) {
      doc.addPage();
      y = 18;
    }
  };

  const subtitulo = (texto: string): void => {
    asegurarEspacio(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...azul);
    doc.text(texto, margen, y);
    y += 4;
  };

  const tabla = (columnas: Columna[], filas: string[][]): void => {
    const dibujarCabecera = (): void => {
      doc.setFillColor(...azul);
      doc.rect(margen, y, ancho, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      let x = margen;
      for (const c of columnas) {
        doc.text(c.titulo, x + c.ancho / 2, y + 5.3, { align: 'center' });
        x += c.ancho;
      }
      y += 8;
    };

    asegurarEspacio(18);
    dibujarCabecera();

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(34, 34, 34);

    filas.forEach((fila, indiceFila) => {
      const lineasPorCol = fila.map((celda, i) => {
        const c = columnas[i];
        return doc.splitTextToSize(celda ?? '', c.ancho - 4) as string[];
      });
      const maxLineas = Math.max(1, ...lineasPorCol.map((l) => l.length));
      const altoFila = Math.max(7.5, maxLineas * 4.2 + 3.2);

      if (y + altoFila > limiteInferior) {
        doc.addPage();
        y = 18;
        dibujarCabecera();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(34, 34, 34);
      }

      if (indiceFila % 2 === 1) {
        doc.setFillColor(...grisAlterno);
        doc.rect(margen, y, ancho, altoFila, 'F');
      }

      let x = margen;
      lineasPorCol.forEach((lineas, i) => {
        const c = columnas[i];
        const alinear = c.alinear ?? 'center';
        const tx =
          alinear === 'left'
            ? x + 2
            : alinear === 'right'
              ? x + c.ancho - 2
              : x + c.ancho / 2;
        doc.text(lineas, tx, y + 4.8, { align: alinear });
        doc.rect(x, y, c.ancho, altoFila);
        x += c.ancho;
      });

      y += altoFila;
    });

    y += 6;
  };

  // 1. Encabezado
  doc.rect(margen, y, 90, 50);
  doc.rect(margen + 90, y, 90, 50);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...azul);
  doc.text(f.nombre_comercial || f.empresa, margen + 5, y + 9);

  doc.setFontSize(9.5);
  doc.setTextColor(34, 34, 34);
  doc.text(f.empresa, margen + 5, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const dirMatriz = doc.splitTextToSize('Dirección: ' + (f.direccion_matriz ?? ''), 80) as string[];
  doc.text(dirMatriz, margen + 5, y + 22);
  const offsetDir = Math.max(0, (dirMatriz.length - 1) * 4);
  doc.text('Teléfono: ' + (empresa?.telefono ?? ''), margen + 5, y + 27 + offsetDir);
  doc.text('Correo: ' + (empresa?.correo ?? ''), margen + 5, y + 32 + offsetDir);
  doc.text(
    'Obligado a llevar contabilidad: ' + (empresa?.obligado_contabilidad ?? 'NO'),
    margen + 5,
    y + 37 + offsetDir
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...azul);
  doc.text('FACTURA', margen + 95, y + 9);

  const datos: [string, string][] = [
    ['RUC:', f.ruc],
    ['No.:', f.numero_factura],
    ['Emisión:', formatearFecha(f.fecha_emision)],
    ['Ambiente:', empresa?.ambiente === '2' ? 'PRODUCCIÓN' : 'PRUEBAS'],
    ['Tipo emisión:', 'NORMAL'],
    ['Estado:', f.estado],
  ];

  let yd = y + 16;
  doc.setFontSize(8.5);
  doc.setTextColor(34, 34, 34);
  for (const [etq, valor] of datos) {
    doc.setFont('helvetica', 'bold');
    doc.text(etq, margen + 95, yd);
    doc.setFont('helvetica', 'normal');
    doc.text(valor ?? '', margen + 123, yd);
    yd += 5;
  }

  y += 58;

  // 2. Datos del cliente
  subtitulo('Datos del cliente');
  const celda = (etq: string, valor: string, x: number, w: number): void => {
    doc.setFillColor(...gris);
    doc.rect(x, y, 28, 8, 'FD');
    doc.rect(x + 28, y, w - 28, 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(34, 34, 34);
    doc.text(etq, x + 2, y + 5.2);
    doc.setFont('helvetica', 'normal');
    const texto = (doc.splitTextToSize(valor ?? '', w - 31) as string[])[0] ?? '';
    doc.text(texto, x + 30, y + 5.2);
  };

  celda('Cliente:', f.cliente, margen, 90);
  celda('Identificación:', f.identificacion, margen + 90, 90);
  y += 8;
  celda('Dirección:', f.direccion_cliente, margen, 90);
  celda('Teléfono:', f.telefono_cliente, margen + 90, 90);
  y += 8;
  celda('Correo:', f.correo_cliente, margen, 180);
  y += 14;

  // 3. Detalle de factura
  subtitulo('Detalle de factura');
  tabla(
    [
      { titulo: 'Código', ancho: 18 },
      { titulo: 'Descripción', ancho: 64, alinear: 'left' },
      { titulo: 'Cant.', ancho: 16 },
      { titulo: 'P. unitario', ancho: 26, alinear: 'right' },
      { titulo: 'Descuento', ancho: 26, alinear: 'right' },
      { titulo: 'Subtotal', ancho: 30, alinear: 'right' },
    ],
    f.detalles.map((d: DetalleFactura) => [
      'P' + String(d.id_producto).padStart(3, '0'),
      d.descripcion,
      String(Number(d.cantidad)),
      formatearDinero(d.precio_unitario),
      formatearDinero(d.descuento),
      formatearDinero(d.subtotal),
    ])
  );

  // 4. Totales
  const pct = Number(f.detalles.find((d) => Number(d.porcentaje_iva) > 0)?.porcentaje_iva ?? 0);
  const totales: [string, string][] = [
    [`Subtotal IVA ${pct}%`, formatearDinero(f.subtotal_gravado)],
    ['Subtotal IVA 0%', formatearDinero(f.subtotal_0)],
    ['Subtotal sin impuestos', formatearDinero(f.subtotal)],
    ['Descuento', formatearDinero(f.descuento)],
    [`IVA ${pct}%`, formatearDinero(f.iva)],
    ['Propina', formatearDinero(f.propina)],
  ];

  asegurarEspacio(totales.length * 7 + 16);
  const xt = margen + ancho - 85;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(34, 34, 34);

  for (const [etq, valor] of totales) {
    doc.rect(xt, y, 85, 7);
    doc.text(etq, xt + 2, y + 4.8);
    doc.text(valor, xt + 83, y + 4.8, { align: 'right' });
    y += 7;
  }

  doc.setFillColor(...azul);
  doc.rect(xt, y, 85, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text('VALOR TOTAL', xt + 2, y + 5.7);
  doc.text(formatearDinero(f.total), xt + 83, y + 5.7, { align: 'right' });
  y += 16;

  // 5. Forma de pago
  subtitulo('Forma de pago');
  tabla(
    [
      { titulo: 'Forma de pago', ancho: 100, alinear: 'left' },
      { titulo: 'Valor', ancho: 40, alinear: 'right' },
      { titulo: 'Plazo', ancho: 40 },
    ],
    f.pagos.map((p: Pago) => [
      p.forma_pago,
      formatearDinero(p.valor),
      `${p.plazo} ${p.unidad_tiempo}`,
    ])
  );

  // 6. Clave de acceso (si existe)
  if (f.clave_acceso) {
    asegurarEspacio(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...azul);
    doc.text('Clave de acceso:', margen, y);
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(f.clave_acceso, margen + 27, y);
    y += 8;
  }

  // 7. Pie y numeración de páginas
  const totalPaginas = doc.getNumberOfPages();
  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Gracias por su compra. Documento de prueba sin validez tributaria.',
      105,
      284,
      { align: 'center' }
    );
    doc.text(`Página ${i} de ${totalPaginas}`, 195, 289, { align: 'right' });
  }

  doc.save(`Factura-${f.numero_factura}.pdf`);
}
