// src/App.tsx
import React, { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, RefreshCcw, Download, Image as ImageIcon } from "lucide-react";

// Paleta corporativa BIMEX
// Usaremos clases Tailwind con valores hex estáticos (no variables dinámicas)
// para evitar conflictos de compilación.
const PALETA = {
  dark: "#141d3d",
  mid: "#434d6f",
  teal: "#06807e",
  aqua: "#01b1af",
};

// Helpers de formato
const fmtMoney = (n: number) =>
  Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 0 }) : "-";
const fmtPct = (n: number) => (Number.isFinite(n) ? (n * 100).toFixed(1) + "%" : "-");

export default function AppMargenesIT() {
  // === Estado base ===
  const [totalJornadas, setTotalJornadas] = useState(140);
  const [tarifaCliente, setTarifaCliente] = useState(550);
  const [ocupacion, setOcupacion] = useState(0.8);
  const [estructura, setEstructura] = useState(0.1);
  const [roles, setRoles] = useState([
    { id: 1, name: "Project Manager", fte: 0.25, costeDiario: 360 },
    { id: 2, name: "Especialista", fte: 0.5, costeDiario: 330 },
    { id: 3, name: "Consultant", fte: 1.0, costeDiario: 192 },
  ]);
  // Logo opcional (URL). Si está vacío, mostramos el texto de marca.
  const [logoUrl, setLogoUrl] = useState("");

  // === Cálculos ===
  const calc = useMemo(() => {
    const totalFTE = roles.reduce((s, r) => s + (+r.fte || 0), 0) || 0;
    const jornadasPorPerfil = roles.map((r) => ({
      id: r.id,
      name: r.name,
      fte: +r.fte || 0,
      costeDiario: +r.costeDiario || 0,
      jornadas: totalFTE > 0 ? totalJornadas * ((+r.fte || 0) / totalFTE) : 0,
    }));
    const facturacionTotal = (totalJornadas || 0) * (tarifaCliente || 0);
    const detalle = jornadasPorPerfil.map((p) => {
      const coste = (p.jornadas || 0) * (p.costeDiario || 0);
      const facturacionAsignada = totalFTE > 0 ? facturacionTotal * (p.fte / totalFTE) : 0;
      const margen = facturacionAsignada - coste;
      const pctMargen = facturacionAsignada > 0 ? margen / facturacionAsignada : 0;
      return { ...p, coste, facturacionAsignada, margen, pctMargen };
    });
    const costeTotal = detalle.reduce((s, d) => s + d.coste, 0);
    const margenBruto = facturacionTotal - costeTotal;
    const costeAjustado = ocupacion > 0 ? costeTotal / ocupacion : Infinity; // 1/ocupación
    const margenPostOcupacion = facturacionTotal - costeAjustado;
    const costeEstructura = facturacionTotal * (estructura || 0);
    const margenFinal = margenPostOcupacion - costeEstructura;
    return {
      totalFTE,
      jornadasPorPerfil: detalle,
      facturacionTotal,
      costeTotal,
      margenBruto,
      costeAjustado,
      margenPostOcupacion,
      costeEstructura,
      margenFinal,
    };
  }, [roles, totalJornadas, tarifaCliente, ocupacion, estructura]);

  // === Handlers ===
  const updateRole = (id: number, patch: any) =>
    setRoles((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const addRole = () => {
    const nextId = roles.length ? Math.max(...roles.map((r) => r.id)) + 1 : 1;
    setRoles((prev) => [...prev, { id: nextId, name: "Nuevo Rol", fte: 0, costeDiario: 0 }]);
  };
  const removeRole = (id: number) => setRoles((prev) => prev.filter((r) => r.id !== id));
  const resetDefaults = () => {
    setTotalJornadas(140);
    setTarifaCliente(550);
    setOcupacion(0.8);
    setEstructura(0.1);
    setRoles([
      { id: 1, name: "Project Manager", fte: 0.25, costeDiario: 360 },
      { id: 2, name: "Especialista", fte: 0.5, costeDiario: 330 },
      { id: 3, name: "Consultant", fte: 1.0, costeDiario: 192 },
    ]);
  };

  return (
    <div className="min-h-screen p-0 m-0 bg-gradient-to-br from-[#141d3d] via-[#434d6f] to-[#06807e]">
      {/* Header */}
      <header className="w-full bg-[#141d3d] text-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt="BIMEX Analytics" className="h-10" />
            ) : (
              <div className="text-xl font-extrabold tracking-wide">
                <span className="text-white">BIMEX</span>
                <span className="text-[#a8b3d6]">ANALYTICS</span>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <div className="hidden md:flex items-center gap-2 text-sm">
              <ImageIcon className="h-4 w-4" />
              <Input
                placeholder="Pega aquí la URL del logo (opcional)"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-72 bg-white/10 border-white/20 text-white placeholder:text-white/60"
              />
            </div>
            <Button onClick={resetDefaults} className="bg-[#06807e] hover:bg-[#01b1af] text-white">
              <RefreshCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="rounded-2xl bg-white shadow-xl p-6">
          <Tabs defaultValue="modelo" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-[#434d6f] text-white rounded-lg">
              <TabsTrigger
                value="modelo"
                className="data-[state=active]:bg-white data-[state=active]:text-[#141d3d]"
              >
                Modelo Paramétrico
              </TabsTrigger>
              <TabsTrigger
                value="empleados"
                className="data-[state=active]:bg-white data-[state=active]:text-[#141d3d]"
              >
                Margen por Empleado
              </TabsTrigger>
              <TabsTrigger
                value="resumen"
                className="data-[state=active]:bg-white data-[state=active]:text-[#141d3d]"
              >
                Resumen Margen Total
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Modelo Paramétrico */}
            <TabsContent value="modelo" className="mt-4">
              <Card className="border border-[#434d6f]/30">
                <CardHeader className="bg-[#141d3d] rounded-t-xl">
                  <CardTitle className="text-white">Parámetros Generales</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  <div>
                    <Label>Total jornadas</Label>
                    <Input
                      type="number"
                      value={totalJornadas}
                      min={0}
                      onChange={(e) => setTotalJornadas(+e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Tarifa cliente (€/día)</Label>
                    <Input
                      type="number"
                      value={tarifaCliente}
                      min={0}
                      onChange={(e) => setTarifaCliente(+e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Ocupación (0-1)</Label>
                    <Input
                      type="number"
                      step={0.01}
                      value={ocupacion}
                      onChange={(e) =>
                        setOcupacion(Math.max(0, Math.min(1, +e.target.value)))
                      }
                    />
                    <p className="text-xs text-gray-500 mt-1">Ej.: 0.8 = 80%</p>
                  </div>
                  <div>
                    <Label>Estructura (0-1)</Label>
                    <Input
                      type="number"
                      step={0.01}
                      value={estructura}
                      onChange={(e) =>
                        setEstructura(Math.max(0, Math.min(1, +e.target.value)))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-4 border border-[#434d6f]/30">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Equipo y Costes</CardTitle>
                  <Button
                    size="sm"
                    onClick={addRole}
                    className="bg-[#06807e] hover:bg-[#01b1af] text-white"
                  >
                    Añadir rol
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#f4f6fb]">
                        <tr>
                          <th className="p-2 text-left">Rol</th>
                          <th className="p-2 text-left">FTE</th>
                          <th className="p-2 text-left">Coste diario (€)</th>
                          <th className="p-2 text-left">Jornadas (calc)</th>
                          <th className="p-2 text-left">Coste total (calc)</th>
                          <th className="p-2 text-left">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {calc.jornadasPorPerfil.map((r: any) => (
                          <tr key={r.id} className="border-b">
                            <td className="p-2">
                              <Input
                                value={r.name}
                                onChange={(e) => updateRole(r.id, { name: e.target.value })}
                              />
                            </td>
                            <td className="p-2">
                              <Input
                                type="number"
                                step={0.01}
                                value={r.fte}
                                onChange={(e) => updateRole(r.id, { fte: +e.target.value })}
                              />
                            </td>
                            <td className="p-2">
                              <Input
                                type="number"
                                step={1}
                                value={r.costeDiario}
                                onChange={(e) =>
                                  updateRole(r.id, { costeDiario: +e.target.value })
                                }
                              />
                            </td>
                            <td className="p-2">
                              <Input value={fmtMoney(r.jornadas)} readOnly />
                            </td>
                            <td className="p-2">
                              <Input value={fmtMoney(r.coste)} readOnly />
                            </td>
                            <td className="p-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeRole(r.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div>
                      <Label>Total FTE</Label>
                      <Input value={calc.totalFTE.toFixed(2)} readOnly />
                    </div>
                    <div>
                      <Label>Facturación total</Label>
                      <Input value={fmtMoney(calc.facturacionTotal)} readOnly />
                    </div>
                    <div>
                      <Label>Coste total</Label>
                      <Input value={fmtMoney(calc.costeTotal)} readOnly />
                    </div>
                    <div>
                      <Label>Margen bruto</Label>
                      <Input
                        value={`${fmtMoney(calc.margenBruto)} (${fmtPct(
                          calc.margenBruto / (calc.facturacionTotal || 1)
                        )})`}
                        readOnly
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 2: Margen por Empleado */}
            <TabsContent value="empleados" className="mt-4">
              <Card className="border border-[#434d6f]/30">
                <CardHeader className="bg-[#141d3d] rounded-t-xl">
                  <CardTitle className="text-white">Detalle por Empleado</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#f4f6fb]">
                        <tr>
                          <th className="p-2 text-left">Rol</th>
                          <th className="p-2 text-left">% Dedicación (calc)</th>
                          <th className="p-2 text-left">Facturación asignada (calc)</th>
                          <th className="p-2 text-left">Coste (calc)</th>
                          <th className="p-2 text-left">Margen (calc)</th>
                          <th className="p-2 text-left">% Margen (calc)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {calc.jornadasPorPerfil.map((r: any) => {
                          const totalFTE = calc.totalFTE || 0;
                          const dedic = totalFTE > 0 ? r.fte / totalFTE : 0;
                          return (
                            <tr key={r.id} className="border-b">
                              <td className="p-2">
                                <Input
                                  value={r.name}
                                  onChange={(e) => updateRole(r.id, { name: e.target.value })}
                                />
                              </td>
                              <td className="p-2">
                                <Input value={fmtPct(dedic)} readOnly />
                              </td>
                              <td className="p-2">
                                <Input value={fmtMoney(r.facturacionAsignada)} readOnly />
                              </td>
                              <td className="p-2">
                                <Input value={fmtMoney(r.coste)} readOnly />
                              </td>
                              <td className="p-2">
                                <Input value={fmtMoney(r.margen)} readOnly />
                              </td>
                              <td className="p-2">
                                <Input value={fmtPct(r.pctMargen)} readOnly />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: Resumen */}
            <TabsContent value="resumen" className="mt-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card className="border border-[#434d6f]/30">
                  <CardHeader className="bg-[#141d3d] rounded-t-xl">
                    <CardTitle className="text-white">Después de Ocupación</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>Coste ajustado (÷ ocupación)</Label>
                      <Input value={fmtMoney(calc.costeAjustado)} readOnly />
                    </div>
                    <div>
                      <Label>Margen post-ocupación</Label>
                      <Input
                        value={`${fmtMoney(calc.margenPostOcupacion)} (${fmtPct(
                          calc.margenPostOcupacion / (calc.facturacionTotal || 1)
                        )})`}
                        readOnly
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-[#434d6f]/30">
                  <CardHeader className="bg-[#141d3d] rounded-t-xl">
                    <CardTitle className="text-white">Estructura</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>Coste estructura</Label>
                      <Input value={fmtMoney(calc.costeEstructura)} readOnly />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-[#434d6f]/30">
                  <CardHeader className="bg-[#141d3d] rounded-t-xl">
                    <CardTitle className="text-white">Margen Final</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>Margen final</Label>
                      <Input
                        value={`${fmtMoney(calc.margenFinal)} (${fmtPct(
                          calc.margenFinal / (calc.facturacionTotal || 1)
                        )})`}
                        readOnly
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-4 border border-[#434d6f]/30">
                <CardHeader className="bg-[#141d3d] rounded-t-xl">
                  <CardTitle className="text-white">Resumen Rápido</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  <div>
                    <Label>Facturación total</Label>
                    <Input value={fmtMoney(calc.facturacionTotal)} readOnly />
                  </div>
                  <div>
                    <Label>Coste total</Label>
                    <Input value={fmtMoney(calc.costeTotal)} readOnly />
                  </div>
                  <div>
                    <Label>Margen bruto</Label>
                    <Input
                      value={`${fmtMoney(calc.margenBruto)} (${fmtPct(
                        calc.margenBruto / (calc.facturacionTotal || 1)
                      )})`}
                      readOnly
                    />
                  </div>
                  <div>
                    <Label>Margen final</Label>
                    <Input
                      value={`${fmtMoney(calc.margenFinal)} (${fmtPct(
                        calc.margenFinal / (calc.facturacionTotal || 1)
                      )})`}
                      readOnly
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
