// frontend/app/(copropietario)/mi-cuenta/useMiCuenta.ts
import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '@/lib/api'
import { fechaSolo, formatearPeriodoMesAnio } from '@/lib/fecha'
import { ExpensaResidenteItem, UnidadPropietarioItem, QrInfoServer } from './types'
import { EXPENSAS_305_SEED, UNIDADES_PROPIETARIO_JUAN_PEREZ } from './constants'

export function useMiCuenta() {
  const [expensas, setExpensas] = useState<ExpensaResidenteItem[]>(EXPENSAS_305_SEED)
  const [unidades, setUnidades] = useState<UnidadPropietarioItem[]>(UNIDADES_PROPIETARIO_JUAN_PEREZ)
  const [unidadActiva, setUnidadActiva] = useState<UnidadPropietarioItem | null>(
    UNIDADES_PROPIETARIO_JUAN_PEREZ[0]
  )
  const [qrInfo, setQrInfo] = useState<QrInfoServer | null>(null)
  const [usuarioActual, setUsuarioActual] = useState<{ nombre: string; correo: string }>({
    nombre: 'Residente',
    correo: '',
  })
  const [usandoDatosReales, setUsandoDatosReales] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [selectedReceipt, setSelectedReceipt] = useState<ExpensaResidenteItem | null>(null)
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState(false)

  const cargarDatosReales = useCallback(async () => {
    setLoading(true)
    try {
      const [resMe, resUnidades, resQr] = await Promise.allSettled([
        apiFetch('/api/v1/auth/me'),
        apiFetch('/api/v1/unidades?tipo=Departamento&limit=100'),
        apiFetch('/api/v1/cobro/qr'),
      ])

      if (resQr.status === 'fulfilled' && resQr.value.ok) {
        const q = await resQr.value.json().catch(() => null)
        if (q) setQrInfo(q)
      }

      let meCorreo = ''
      let meNombre = 'Residente'
      if (resMe.status === 'fulfilled' && resMe.value.ok) {
        const meJson = await resMe.value.json().catch(() => null)
        meCorreo = (meJson?.correo || '').trim().toLowerCase()
        meNombre = meJson?.nombreUsuario || meCorreo.split('@')[0] || 'Residente'
        setUsuarioActual({ nombre: meNombre, correo: meCorreo })
      }

      if (resUnidades.status !== 'fulfilled' || !resUnidades.value.ok) {
        return
      }

      const unJson = await resUnidades.value.json().catch(() => ({}))
      const listaDeptos: any[] = Array.isArray(unJson?.data) ? unJson.data : []
      if (listaDeptos.length === 0) return

      // Buscar departamentos asociados al usuario logueado por correo (propietario u ocupante)
      let misDeptos = listaDeptos.filter((d) => {
        if (!meCorreo) return false
        const cProp = (d.propietario?.correo || '').trim().toLowerCase()
        const cOcup = (d.ocupanteActual?.correo || '').trim().toLowerCase()
        return cProp === meCorreo || cOcup === meCorreo
      })

      // Si no hay coincidencia exacta (p.ej. Admin previsualizando o correo distinto), tomar unidades con ocupación vigente
      if (misDeptos.length === 0) {
        const conOcupante = listaDeptos.filter((d) => d.ocupanteActual || d.propietario)
        misDeptos = conOcupante.length > 0 ? conOcupante.slice(0, 3) : listaDeptos.slice(0, 2)
      }

      const mapeadas: UnidadPropietarioItem[] = misDeptos.map((d) => {
        const propNombre = d.propietario
          ? `${d.propietario.nombres} ${d.propietario.apellidos}`.trim()
          : 'Propietario Titular'
        const ocupNombre = d.ocupanteActual
          ? `${d.ocupanteActual.nombres} ${d.ocupanteActual.apellidos}`.trim()
          : undefined
        const estadoOcup =
          d.tipoOcupante === 'Inquilino'
            ? 'Alquilado'
            : d.ocupanteActual || d.propietario
            ? 'Ocupado por Propietario'
            : 'Desocupado'

        return {
          idDepartamento: d.id,
          numero: d.numero,
          tipo: d.tipoDepartamento?.nombre || d.tipo || 'Estándar',
          areaM2: Number(d.areaM2 || 80),
          alicuota: 5.0,
          estadoOcupacion: estadoOcup,
          inquilinoNombre: ocupNombre,
          propietarioNombre: propNombre,
          propietarioCi: d.propietario?.ciNit || undefined,
          expensaMes: Number(d.monto || d.tipoDepartamento?.montoExpensa || 350),
          estadoExpensa: 'Al Día',
        }
      })

      // Intentar consultar estado de cuenta real de la primera unidad accesible
      for (const u of mapeadas) {
        if (!u.idDepartamento) continue
        try {
          const resEst = await apiFetch(`/api/v1/expensas/estado-cuenta/${u.idDepartamento}`)
          if (!resEst.ok) continue
          const estJson = await resEst.json().catch(() => null)
          const movs: any[] = Array.isArray(estJson?.movimientos) ? estJson.movimientos : []
          const obligaciones = movs.filter((m) => m.tipo === 'OBLIGACION')
          const pagos = movs.filter((m) => m.tipo === 'PAGO')

          const propDpto = estJson?.departamento?.propietario
            ? `${estJson.departamento.propietario.nombres} ${estJson.departamento.propietario.apellidos}`.trim()
            : u.propietarioNombre || 'Propietario Titular'

          if (obligaciones.length > 0) {
            const itemsReales: ExpensaResidenteItem[] = obligaciones.map((ob) => {
              const pagoAsociado = pagos.find(
                (p) => p.periodo && ob.periodo && p.periodo.slice(0, 7) === ob.periodo.slice(0, 7)
              )
              const estNorm = (ob.estado || '').toLowerCase()
              const estadoMapeado: ExpensaResidenteItem['estado'] =
                estNorm === 'pagado'
                  ? 'PAGADA'
                  : estNorm === 'moroso' || estNorm === 'vencido'
                  ? 'EN_MORA'
                  : 'PENDIENTE'

              return {
                id: String(ob.idReferencia || ob.id),
                idExpensaReal: Number(ob.idReferencia) || undefined,
                periodo: ob.periodo ? formatearPeriodoMesAnio(ob.periodo) : ob.concepto,
                vencimiento: fechaSolo(ob.fecha) || '—',
                deptoNumero: u.numero,
                tipologia: `${u.tipo} (${u.areaM2} m²)`,
                alicuota: u.alicuota,
                montoExpensa: Number(ob.monto || ob.debe || 0),
                total: Number(ob.debe || ob.monto || 0),
                estado: estadoMapeado,
                fechaPago: pagoAsociado ? fechaSolo(pagoAsociado.fecha) : undefined,
                metodoPago: pagoAsociado?.metodoPago || undefined,
                nroComprobante:
                  pagoAsociado?.comprobanteUrl && !pagoAsociado.comprobanteUrl.startsWith('data:')
                    ? pagoAsociado.comprobanteUrl
                    : pagoAsociado
                    ? `REC-${pagoAsociado.idReferencia}`
                    : undefined,
                pagadoPor: pagoAsociado ? propDpto : undefined,
                propietario: propDpto,
                inquilino: u.inquilinoNombre || null,
              }
            })

            const saldoTotal = Number(estJson?.resumen?.saldoPendienteTotal || 0)
            u.estadoExpensa = saldoTotal > 0 ? 'Pendiente' : 'Al Día'
            u.ultimoPeriodo = itemsReales[0]?.periodo

            setUnidades(mapeadas)
            setUnidadActiva(u)
            setExpensas(itemsReales)
            setUsandoDatosReales(true)
            return
          }
        } catch {
          // Si 403/sin permiso sobre esa unidad, probar la siguiente o conservar vista segura
        }
      }

      // Al menos actualizar tarjetas de unidades con los datos reales encontrados
      if (mapeadas.length > 0) {
        setUnidades(mapeadas)
        setUnidadActiva(mapeadas[0])
      }
    } catch {
      // Conservar fallback seguro si el servidor no responde
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    cargarDatosReales()
  }, [cargarDatosReales])

  const pendingExpensas = expensas.filter((e) => e.estado === 'PENDIENTE' || e.estado === 'EN_MORA')
  const totalDeuda = pendingExpensas.reduce((acc, curr) => acc + curr.total, 0)

  const handleRegisterPayment = (paymentForm: any) => {
    setExpensas((prev) =>
      prev.map((item) =>
        item.id === paymentForm.expensaId
          ? {
              ...item,
              estado: 'EN_REVISION',
              metodoPago:
                paymentForm.metodo === 'QR_SIMPLE'
                  ? 'QR Simple Interbancario'
                  : 'Transferencia Bancaria',
              nroComprobante: `PEND-${paymentForm.nroReferencia || '77891'}`,
              fechaPago: paymentForm.fecha,
              pagadoPor: `${paymentForm.pagadoPorNombre} (${paymentForm.pagadoPorRol})`,
            }
          : item
      )
    )
    setPaymentSuccessMsg(true)
    setTimeout(() => setPaymentSuccessMsg(false), 4500)
  }

  return {
    expensas,
    setExpensas,
    unidades,
    unidadActiva,
    qrInfo,
    usuarioActual,
    usandoDatosReales,
    loading,
    selectedReceipt,
    setSelectedReceipt,
    paymentSuccessMsg,
    setPaymentSuccessMsg,
    pendingExpensas,
    totalDeuda,
    handleRegisterPayment,
    cargarDatosReales,
  }
}
