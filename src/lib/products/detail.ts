import type {
  ApiComponentReference,
  ApiProduct,
  ApiComponentData,
  CompatibilityGroup,
  ComponentDetail,
  ComponentRef,
  ProductDetail,
  SpecItem,
} from "@/types/product-detail";

import {
  ACCESSORY_TYPE_LABELS,
  COCKPIT_TYPE_LABELS,
  COMPATIBILITY_GROUP_LABELS,
  COMPONENT_TYPE_LABELS,
  CONNECTION_MODE_LABELS,
  CONNECTION_TYPE_LABELS,
  COOLING_LABELS,
  DRIVE_TYPE_LABELS,
  FRAME_MATERIAL_LABELS,
  GRIP_LABELS,
  ITEM_TYPE_LABELS,
  MECHANISM_LABELS,
  MONITOR_MOUNT_STYLE_LABELS,
  MOUNT_TYPE_LABELS,
  ORIENTATION_LABELS,
  PADDLE_SENSOR_LABELS,
  PEDAL_COMPOSITION_LABELS,
  PLATFORM_LABELS,
  SEAT_TYPE_LABELS,
  SENSOR_LABELS,
  SHAPE_LABELS,
  SHIFTER_SENSOR_LABELS,
  SHIFTER_TYPE_LABELS,
} from "./labels";
import { formatImageLink } from "@/lib/utils/format-image-link";

const NOT_INFORMED = "Não informado";

/** Imagens da API → endereço que o navegador carrega (pasta de imagens do site ou link completo). */
const image = (url: string | null | undefined) => (url ? formatImageLink(url) : null);
const images = (urls: string[] | null | undefined) => (urls ?? []).map(formatImageLink);

const decimal = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

/** Valores da ficha técnica: ausente vira "Não informado"; sim/não e unidades em português. */
const fmt = {
  text: (value: string | null | undefined) => (value ? value : NOT_INFORMED),
  bool: (value: boolean | null | undefined) => (value === true ? "Sim" : value === false ? "Não" : NOT_INFORMED),
  number: (value: number | null | undefined, unit: string) => (value == null ? NOT_INFORMED : `${decimal(value)} ${unit}`),
  int: (value: number | null | undefined) => (value == null ? NOT_INFORMED : String(value)),
  label: <T extends string>(value: T | null | undefined, labels: Record<T, string>) => (value ? labels[value] : NOT_INFORMED),
  list: <T extends string>(values: T[] | null | undefined, labels: Record<T, string>) =>
    values?.length ? values.map((value) => labels[value]).join(", ") : NOT_INFORMED,
};

/** Medidas em cm; o que faltar aparece como "?". Sem nenhuma medida, "Não informado". */
function dimensions(...values: (number | null | undefined)[]) {
  if (values.every((value) => value == null)) return NOT_INFORMED;
  return `${values.map((value) => (value == null ? "?" : decimal(value))).join(" x ")} cm`;
}

function toRef(ref: ApiComponentReference): ComponentRef {
  return {
    id: ref.id ?? "",
    productId: ref.productId ?? null,
    name: [ref.brand, ref.model].filter(Boolean).join(" "),
    sku: ref.sku ?? "",
    mainImageUrl: image(ref.mainImageUrl),
  };
}

function specsOf(component: ApiComponentData): SpecItem[] {
  const items: [string, string][] = [];
  const { wheelBase: w, steeringWheel: s, pedal: p, shifter: sh, handbrake: h, accessory: a } = component;
  const { cockpit: c, seat: st, monitorStand: m } = component;

  if (w) {
    items.push(
      ["Acionamento", fmt.label(w.driveType, DRIVE_TYPE_LABELS)],
      ["Torque de pico", fmt.number(w.peakTorqueNm, "Nm")],
      ["Torque contínuo", fmt.number(w.holdingTorqueNm, "Nm")],
      ["Rotação máxima", fmt.number(w.maxRotationDeg, "graus")],
      ["Engate rápido", fmt.text(w.quickReleaseStandard)],
      ["Volante integrado", fmt.bool(w.integratedSteeringWheel)],
      ["Fonte inclusa", fmt.bool(w.powerSupplyIncluded)],
      ["Refrigeração", fmt.label(w.cooling, COOLING_LABELS)],
      ["Fixação", fmt.list(w.mountTypes, MOUNT_TYPE_LABELS)],
      ["Tela", fmt.bool(w.hasDisplay)],
    );
  }

  if (s) {
    items.push(
      ["Item", fmt.label(s.itemType, ITEM_TYPE_LABELS)],
      ["Formato", fmt.label(s.shape, SHAPE_LABELS)],
      ["Empunhadura", fmt.label(s.gripMaterial, GRIP_LABELS)],
      ["Diâmetro", fmt.number(s.diameterMm, "mm")],
      ["Botões", fmt.int(s.buttonCount)],
      ["Encoders", fmt.int(s.encoderCount)],
      ["Seletores multiposição", fmt.int(s.multiPositionSwitchCount)],
      ["Funky switch", fmt.bool(s.hasFunkySwitch)],
      ["Borboletas de câmbio", fmt.bool(s.hasShiftPaddles)],
      ["Sensor das borboletas", fmt.label(s.shiftPaddleSensor, PADDLE_SENSOR_LABELS)],
      ["Borboletas de embreagem", fmt.bool(s.hasClutchPaddles)],
      ["Tela", fmt.bool(s.hasDisplay)],
      ["Luzes de RPM", fmt.bool(s.hasRevLights)],
      ["Engate rápido", fmt.text(s.quickReleaseStandard)],
    );
  }

  if (p) {
    items.push(
      ["Composição", fmt.label(p.composition, PEDAL_COMPOSITION_LABELS)],
      ["Sensor do acelerador", fmt.label(p.throttleSensor, SENSOR_LABELS)],
      ["Sensor do freio", fmt.label(p.brakeSensor, SENSOR_LABELS)],
      ["Sensor da embreagem", fmt.label(p.clutchSensor, SENSOR_LABELS)],
      ["Força máxima do freio", fmt.number(p.brakeMaxForceKg, "kg")],
      ["Célula de carga", fmt.number(p.loadCellCapacityKg, "kg")],
      ["Curso ajustável", fmt.bool(p.adjustableTravel)],
      ["Rigidez ajustável", fmt.bool(p.adjustableStiffness)],
      ["Vibração", fmt.bool(p.hasVibration)],
      ["Invertível", fmt.bool(p.invertible)],
      ["Placa base", fmt.bool(p.hasBasePlate)],
    );
  }

  if (sh) {
    items.push(
      ["Tipo", fmt.label(sh.shifterType, SHIFTER_TYPE_LABELS)],
      ["Marchas (H)", fmt.text(sh.hPatternGears)],
      ["Sensor", fmt.label(sh.sensorType, SHIFTER_SENSOR_LABELS)],
      ["Mecanismo", fmt.label(sh.mechanism, MECHANISM_LABELS)],
    );
    if (sh.combinedWith) items.push(["Combinado com", toRef(sh.combinedWith).name]);
  }

  if (h) {
    items.push(
      ["Sensor", fmt.label(h.sensorType, SENSOR_LABELS)],
      ["Orientação", fmt.label(h.orientation, ORIENTATION_LABELS)],
      ["Força máxima", fmt.number(h.maxForceKg, "kg")],
      ["Tensão ajustável", fmt.bool(h.adjustableTension)],
    );
    if (h.combinedWith) items.push(["Combinado com", toRef(h.combinedWith).name]);
  }

  if (a) items.push(["Tipo de acessório", fmt.label(a.accessoryType, ACCESSORY_TYPE_LABELS)]);

  if (c) {
    items.push(
      ["Tipo", fmt.label(c.cockpitType, COCKPIT_TYPE_LABELS)],
      ["Dobrável", fmt.bool(c.foldable)],
      ["Material da estrutura", fmt.label(c.frameMaterial, FRAME_MATERIAL_LABELS)],
      ["Perfil", fmt.text(c.profileSize)],
      ["Torque máximo da base", fmt.number(c.maxTorqueNm, "Nm")],
      ["Fixação da base", fmt.list(c.wheelBaseMounts, MOUNT_TYPE_LABELS)],
      ["Banco incluso", fmt.bool(c.seatIncluded)],
      ["Tipo de banco", fmt.label(c.seatType, SEAT_TYPE_LABELS)],
      ["Suporte de câmbio", fmt.bool(c.includesShifterMount)],
      ["Suporte de monitor", fmt.bool(c.includesMonitorMount)],
      ["Peso máximo do usuário", fmt.number(c.maxUserWeightKg, "kg")],
      ["Dimensões (C x L x A)", dimensions(c.lengthCm, c.widthCm, c.heightCm)],
    );
  }

  if (st) {
    items.push(
      ["Tipo", fmt.label(st.seatType, SEAT_TYPE_LABELS)],
      ["Revestimento", fmt.text(st.coverMaterial)],
      ["Estrutura (concha)", fmt.text(st.shellMaterial)],
      ["Fixação", fmt.list(st.mountTypes, MOUNT_TYPE_LABELS)],
      ["Trilhos inclusos", fmt.bool(st.slidersIncluded)],
      ["Largura do assento", fmt.number(st.seatWidthCm, "cm")],
      ["Peso máximo do usuário", fmt.number(st.maxUserWeightKg, "kg")],
    );
  }

  if (m) {
    items.push(
      ["Montagem", fmt.label(m.mountStyle, MONITOR_MOUNT_STYLE_LABELS)],
      ["Monitores", fmt.int(m.monitorCount)],
      ["Tela máxima", fmt.number(m.maxScreenSizeInch, "pol.")],
      ["Carga por monitor", fmt.number(m.maxLoadPerMonitorKg, "kg")],
      ["VESA", fmt.text(m.vesaPatterns)],
      ["Altura ajustável", fmt.bool(m.adjustableHeight)],
    );
  }

  // Cockpits, bancos e suportes de monitor não têm ligação elétrica.
  if (!c && !st && !m) items.push(["Conexão", fmt.list(component.connections, CONNECTION_TYPE_LABELS)]);
  items.push(["Peso", fmt.number(component.weightKg, "kg")]);

  return items.map(([label, value]) => ({ label, value }));
}

function compatibilityGroupsOf(component: ApiComponentData): CompatibilityGroup[] {
  const groups = new Map<string, CompatibilityGroup>();

  for (const compatibility of component.compatibilities ?? []) {
    // O "outro lado" é a ponta da compatibilidade que não é esta peça; o grupo leva o tipo dele.
    const otherIsTarget = compatibility.source?.id === component.id;
    const other = otherIsTarget ? compatibility.target : compatibility.source;
    if (!other) continue;
    const label = compatibility.compatibilityType
      ? COMPATIBILITY_GROUP_LABELS[compatibility.compatibilityType][otherIsTarget ? 1 : 0]
      : "Outras";

    if (!groups.has(label)) groups.set(label, { label, items: [] });
    groups.get(label)!.items.push({
      id: compatibility.id ?? `${label}-${other.id}`,
      other: toRef(other),
      connectionMode: compatibility.connectionMode ? CONNECTION_MODE_LABELS[compatibility.connectionMode] : NOT_INFORMED,
      platforms: compatibility.platforms?.length ? compatibility.platforms.map((value) => PLATFORM_LABELS[value]).join(", ") : NOT_INFORMED,
      required: compatibility.required ? toRef(compatibility.required) : null,
      notes: compatibility.notes ?? null,
      sourceReference: compatibility.sourceReference ?? null,
    });
  }

  return [...groups.values()];
}

/** A peça no formato da tela: ficha técnica, imagens e compatibilidades agrupadas. */
export function toComponent(component: ApiComponentData): ComponentDetail {
  const groups = compatibilityGroupsOf(component);

  return {
    id: component.id ?? "",
    productId: component.productId ?? null,
    sku: component.sku ?? "",
    typeLabel: component.componentType ? COMPONENT_TYPE_LABELS[component.componentType] : "Componente",
    name: [component.brand, component.model].filter(Boolean).join(" "),
    quantity: component.quantity ?? 1,
    mainImageUrl: image(component.mainImageUrl),
    imageUrls: images(component.imageUrls),
    specs: specsOf(component),
    notes: component.notes ?? null,
    compatibilityCount: groups.reduce((total, group) => total + group.items.length, 0),
    compatibilityGroups: groups,
  };
}

export function toProductDetail(product: ApiProduct): ProductDetail {
  const components = (product.components ?? []).map(toComponent);
  const imageUrls = images(product.imageUrls);
  const componentImages = new Set(components.flatMap((component) => component.imageUrls));
  const usesComponentImages = imageUrls.length > 0 && imageUrls.every((url) => componentImages.has(url));
  const single =
    product.productType !== "Kit" && components.length === 1 && components[0].quantity === 1 ? components[0] : null;
  const ownImages = usesComponentImages ? [] : imageUrls;

  return {
    id: product.id ?? "",
    sku: product.sku ?? "",
    name: product.name ?? "",
    brand: product.brand ?? "",
    model: product.model ?? "",
    series: product.series ?? null,
    status: product.status ?? "Active",
    isActive: product.isActive ?? true,
    productType: product.productType ?? "Kit",
    platforms: product.platforms ?? [],
    connections: fmt.list(product.connections, CONNECTION_TYPE_LABELS),
    weight: fmt.number(product.weightKg, "kg"),
    targetLevel: product.targetLevel ?? null,
    levelNotes: product.levelNotes ?? null,
    notes: product.notes ?? null,
    url: product.url ?? null,
    reviewContent: product.reviewContent ?? null,
    // Preenchido no servidor (getProduct), que é onde o HTML é limpo.
    reviewHtml: "",
    youtubeUrl: product.youtubeUrl ?? null,
    mainImageUrl: image(product.mainImageUrl),
    imageUrls,
    // A API devolve as imagens das peças quando o produto não tem as próprias; aqui só dá para
    // perceber comparando as listas.
    usesComponentImages,
    components,
    singleComponent: single,
    // Imagens ficam nas peças; o produto só guarda fotos próprias (ex.: o kit montado).
    imagesTarget:
      single && ownImages.length === 0
        ? { target: "component", id: single.id, name: single.name, currentUrls: single.imageUrls }
        : { target: "product", id: product.id ?? "", name: product.name ?? "", currentUrls: ownImages },
  };
}

const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"];

/** Mesma regra da API: link http/https de um domínio do YouTube. */
export function isYoutubeUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && YOUTUBE_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Id do vídeo do YouTube em links watch, youtu.be, shorts e embed. Null se não reconhecer. */
export function youtubeVideoId(url: string | null): string | null {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\.|^m\./, "");

    if (host === "youtu.be") return parsed.pathname.slice(1) || null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.searchParams.get("v")) return parsed.searchParams.get("v");
      const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/);
      return match?.[1] ?? null;
    }
  } catch {
    // Link inválido: a tela mostra só o link.
  }

  return null;
}

export const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
};
