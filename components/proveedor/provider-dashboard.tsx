"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import type { Service, ServiceType } from "@/types";
import { serviceSchema } from "@/lib/validations";
import { createService, deleteService, getServices } from "@/lib/store/db";
import { useStoreVersion } from "@/lib/store/events";
import { useAuth } from "@/lib/auth/use-auth";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

const TIPO_OPTIONS = [
  { value: "salon", label: "Salón" },
  { value: "jardin", label: "Jardín" },
  { value: "sonido", label: "Sonido" },
  { value: "servicio", label: "Servicio" },
];

const MODELO_OPTIONS = [
  { value: "bloque", label: "Bloque de 4 horas" },
  { value: "paquete", label: "Paquete" },
  { value: "hora", label: "Por hora" },
];

interface ExtraRow {
  nombre: string;
  descripcion: string;
  precio: string;
}

const EMPTY_EXTRA: ExtraRow = { nombre: "", descripcion: "", precio: "" };

export function ProviderDashboard() {
  useStoreVersion();
  const { user } = useAuth();
  const services = getServices();
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<string | null>(null);

  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<ServiceType>("salon");
  const [ciudad, setCiudad] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [modelo, setModelo] = useState<Service["precio"]["modelo"]>("bloque");
  const [base, setBase] = useState("");
  const [horaExtra, setHoraExtra] = useState("");
  const [paquete, setPaquete] = useState("");
  const [extras, setExtras] = useState<ExtraRow[]>([{ ...EMPTY_EXTRA }]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors({});
    setSuccess(null);

    const cleanExtras = extras
      .filter((e) => e.nombre.trim() !== "")
      .map((e) => ({
        nombre: e.nombre.trim(),
        descripcion: e.descripcion.trim(),
        precio: e.precio === "" ? 0 : Number(e.precio),
      }));

    const parsed = serviceSchema.safeParse({
      nombre,
      tipo,
      ciudad,
      descripcion,
      precio: {
        modelo,
        base: base === "" ? 0 : Number(base),
        horaExtra: modelo === "bloque" && horaExtra !== "" ? Number(horaExtra) : undefined,
        paquete: modelo === "paquete" ? paquete : undefined,
      },
      extras: cleanExtras,
    });

    if (!parsed.success) {
      const mapped: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        mapped[key] = issue.message;
      }
      setErrors(mapped);
      return;
    }

    createService({
      nombre: parsed.data.nombre,
      tipo: parsed.data.tipo,
      ciudad: parsed.data.ciudad,
      descripcion: parsed.data.descripcion,
      precio: parsed.data.precio,
      extras: parsed.data.extras,
      providerName: user?.nombre,
    });

    setNombre("");
    setCiudad("");
    setDescripcion("");
    setBase("");
    setHoraExtra("");
    setPaquete("");
    setExtras([{ ...EMPTY_EXTRA }]);
    setShowForm(false);
    setSuccess("Servicio publicado correctamente.");
  }

  function handleDelete(id: string, serviceName: string) {
    if (window.confirm(`¿Deseas eliminar "${serviceName}"? Esta acción no se puede deshacer.`)) {
      deleteService(id);
    }
  }

  return (
    <DashboardShell
      title="Mis servicios"
      subtitle="Publica y administra los servicios que ofreces."
      actions={
        <Button onClick={() => setShowForm((v) => !v)}>
          {showForm ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          {showForm ? "Cerrar formulario" : "Nuevo servicio"}
        </Button>
      }
    >
      {success ? (
        <p role="status" className="mb-4 rounded-xl bg-success-container px-4 py-3 font-sans text-label-md text-on-success-container">
          {success}
        </p>
      ) : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mb-8 rounded-2xl border border-outline-variant bg-surface-container-lowest p-6"
        >
          <h2 className="mb-4 font-display text-headline-md text-on-surface">
            Publicar nuevo servicio
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Nombre del servicio"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Salón Xcaret"
              error={errors.nombre}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as ServiceType)}
                options={TIPO_OPTIONS}
              />
              <Select
                label="Ciudad"
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                options={[
                  { value: "", label: "Selecciona" },
                  { value: "Monterrey", label: "Monterrey" },
                  { value: "Guadalupe", label: "Guadalupe" },
                  { value: "San Nicolás", label: "San Nicolás" },
                  { value: "Apodaca", label: "Apodaca" },
                  { value: "Escobedo", label: "Escobedo" },
                ]}
                error={errors.ciudad}
              />
            </div>
          </div>

          <div className="mt-4">
            <Input
              label="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe el espacio o servicio, capacidad, equipamiento..."
              error={errors.descripcion}
              required
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Select
              label="Modelo de precio"
              value={modelo}
              onChange={(e) => setModelo(e.target.value as Service["precio"]["modelo"])}
              options={MODELO_OPTIONS}
            />
            <Input
              label="Precio base (MXN)"
              type="number"
              min={1}
              value={base}
              onChange={(e) => setBase(e.target.value)}
              placeholder="8000"
              error={errors["precio.base"]}
              required
            />
            {modelo === "bloque" ? (
              <Input
                label="Precio hora extra (MXN)"
                type="number"
                min={0}
                value={horaExtra}
                onChange={(e) => setHoraExtra(e.target.value)}
                placeholder="1500"
                error={errors["precio.horaExtra"]}
              />
            ) : modelo === "paquete" ? (
              <Input
                label="Nombre del paquete"
                value={paquete}
                onChange={(e) => setPaquete(e.target.value)}
                placeholder="Ej. Premium"
                error={errors["precio.paquete"]}
              />
            ) : null}
          </div>

          <fieldset className="mt-6">
            <legend className="mb-3 font-display text-label-md font-semibold text-on-surface">
              Servicios adicionales (opcional)
            </legend>
            <div className="flex flex-col gap-3">
              {extras.map((extra, index) => (
                <div key={index} className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_120px_40px]">
                  <Input
                    label="Nombre"
                    value={extra.nombre}
                    onChange={(e) =>
                      setExtras((prev) =>
                        prev.map((row, i) => (i === index ? { ...row, nombre: e.target.value } : row))
                      )
                    }
                    placeholder="Ej. Mesas de jardín"
                  />
                  <Input
                    label="Descripción"
                    value={extra.descripcion}
                    onChange={(e) =>
                      setExtras((prev) =>
                        prev.map((row, i) => (i === index ? { ...row, descripcion: e.target.value } : row))
                      )
                    }
                    placeholder="Breve descripción"
                  />
                  <Input
                    label="Precio"
                    type="number"
                    min={0}
                    value={extra.precio}
                    onChange={(e) =>
                      setExtras((prev) =>
                        prev.map((row, i) => (i === index ? { ...row, precio: e.target.value } : row))
                      )
                    }
                    placeholder="0"
                  />
                  <div className="flex items-end pb-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Quitar servicio adicional"
                      onClick={() =>
                        setExtras((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev))
                      }
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setExtras((prev) => [...prev, { ...EMPTY_EXTRA }])}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Agregar extra
            </Button>
          </fieldset>

          {errors.form ? (
            <p role="alert" className="mt-4 rounded-xl bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container">
              {errors.form}
            </p>
          ) : null}

          <div className="mt-6">
            <Button type="submit" size="lg">
              Publicar servicio
            </Button>
          </div>
        </form>
      ) : null}

      <ul className="flex flex-col gap-4">
        {services.map((service) => (
          <li
            key={service.id}
            className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-body-lg font-semibold text-on-surface">
                  {service.nombre}
                </h2>
                <Badge tone="primary">{service.tipo}</Badge>
                <Badge>{service.ciudad}</Badge>
              </div>
              <p className="mt-2 flex items-center gap-3 font-sans text-label-md text-on-surface-variant">
                {service.rating > 0 ? (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
                    {service.rating.toFixed(1)}
                  </span>
                ) : (
                  <span>Sin calificaciones aún</span>
                )}
                <span className="font-semibold text-on-surface">{formatPrice(service.precio.base)}</span>
                <span>{service.extras.length} extras</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Editar ${service.nombre}`}
                disabled
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Editar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDelete(service.id, service.nombre)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Eliminar
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </DashboardShell>
  );
}