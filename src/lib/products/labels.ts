import type { components } from "@/lib/api/schema";
import type { ComparisonStatus } from "@/types/comparison";
import type { CatalogStatus, Platform, ProductType, TargetLevel, ProductVisibility } from "@/types/product";

type S = components["schemas"];

// Rótulos em português dos enums da API, usados em toda a interface.

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  WheelBase: "Base",
  SteeringWheel: "Volante",
  Pedal: "Pedais",
  Shifter: "Câmbio",
  Handbrake: "Freio de mão",
  Accessory: "Acessório",
  Kit: "Kit",
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  Pc: "PC",
  Ps3: "PS3",
  Ps4: "PS4",
  Ps5: "PS5",
  XboxOne: "Xbox One",
  XboxSeries: "Xbox Series",
};

export const TARGET_LEVEL_LABELS: Record<TargetLevel, string> = {
  Beginner: "Iniciante",
  EntryIntermediate: "Intermediário de entrada",
  Intermediate: "Intermediário",
  Advanced: "Avançado",
  Professional: "Profissional",
};

export const CATALOG_STATUS_LABELS: Record<CatalogStatus, string> = {
  Active: "Ativo",
  Discontinued: "Descontinuado",
};

export const VISIBILITY_LABELS: Record<ProductVisibility, string> = {
  ativos: "Ativados",
  desativados: "Desativados",
};

export const COMPARISON_STATUS_LABELS: Record<ComparisonStatus, string> = {
  Draft: "Rascunho",
  Published: "Publicada",
};

/** Opções de um filtro, na ordem em que aparecem na tela. */
export function toOptions<T extends string>(labels: Record<T, string>, values?: T[]) {
  return (values ?? (Object.keys(labels) as T[])).map((value) => ({ value, label: labels[value] }));
}

// PS3 fica de fora do filtro: nenhum produto atual é só para PS3.
export const PLATFORM_FILTER_VALUES: Platform[] = ["Pc", "Ps4", "Ps5", "XboxOne", "XboxSeries"];

// ---- Componentes, compatibilidades e ficha técnica ----


export const COMPONENT_TYPE_LABELS: Record<S["ComponentType"], string> = {
  WheelBase: "Base",
  SteeringWheel: "Volante",
  Pedal: "Pedais",
  Shifter: "Câmbio",
  Handbrake: "Freio de mão",
  Accessory: "Acessório",
};

export const CONNECTION_TYPE_LABELS: Record<S["ConnectionType"], string> = {
  Usb: "USB",
  ViaWheelBase: "Via base",
  Wireless: "Sem fio",
  Bluetooth: "Bluetooth",
  ViaPedalSet: "Via pedaleira",
};

export const CONNECTION_MODE_LABELS: Record<S["ConnectionMode"], string> = {
  Direct: "Direto",
  ViaBase: "Via base",
  Adapter: "Adaptador",
  Usb: "USB",
};

/**
 * Nome do grupo de compatibilidades, no plural, pelo tipo da peça do outro lado:
 * [quando o outro lado é a origem, quando é o destino]. Ex.: WheelToBase no cartão da base → "Volantes";
 * no cartão do volante → "Bases".
 */
export const COMPATIBILITY_GROUP_LABELS: Record<S["CompatibilityType"], [source: string, target: string]> = {
  WheelToBase: ["Volantes", "Bases"],
  HubToBase: ["Hubs", "Bases"],
  RimToHub: ["Aros", "Hubs"],
  PedalToBase: ["Pedais", "Bases"],
  PedalToPedal: ["Pedais", "Pedais"],
  ShifterToBase: ["Câmbios", "Bases"],
  HandbrakeToBase: ["Freios de mão", "Bases"],
  AdapterToBase: ["Adaptadores", "Bases"],
  AccessoryToBase: ["Acessórios", "Bases"],
};

export const DRIVE_TYPE_LABELS: Record<S["WheelBaseDriveType"], string> = {
  Gear: "Engrenagem",
  Belt: "Correia",
  DirectDrive: "Direct Drive",
  Hybrid: "Híbrido",
};

export const COOLING_LABELS: Record<S["CoolingType"], string> = { Passive: "Passiva", Active: "Ativa" };

export const MOUNT_TYPE_LABELS: Record<S["MountType"], string> = {
  DeskClamp: "Grampo de mesa",
  Bottom: "Inferior",
  Front: "Frontal",
  Side: "Lateral",
};

export const ITEM_TYPE_LABELS: Record<S["SteeringWheelItemType"], string> = {
  Complete: "Completo",
  RimOnly: "Somente aro",
  HubOnly: "Somente hub",
};

export const SHAPE_LABELS: Record<S["SteeringWheelShape"], string> = {
  Round: "Redondo",
  DShape: "Formato D",
  Formula: "Fórmula",
  Butterfly: "Borboleta",
};

export const GRIP_LABELS: Record<S["GripMaterial"], string> = {
  Leather: "Couro",
  SyntheticLeather: "Couro sintético",
  Suede: "Camurça",
  Silicone: "Silicone",
  Rubber: "Borracha",
};

export const PADDLE_SENSOR_LABELS: Record<S["PaddleSensor"], string> = {
  Microswitch: "Microswitch",
  Hall: "Hall",
  Magnetic: "Magnético",
};

export const PEDAL_COMPOSITION_LABELS: Record<S["PedalComposition"], string> = {
  ThrottleBrakeClutch: "Acelerador, freio e embreagem",
  ThrottleBrake: "Acelerador e freio",
  Throttle: "Acelerador",
  Brake: "Freio",
  Clutch: "Embreagem",
};

export const SENSOR_LABELS: Record<S["PedalSensor"], string> = {
  Potentiometer: "Potenciômetro",
  Hall: "Hall",
  LoadCell: "Célula de carga",
};

export const SHIFTER_TYPE_LABELS: Record<S["ShifterType"], string> = {
  HPattern: "Câmbio H",
  Sequential: "Sequencial",
  HPatternAndSequential: "Câmbio H e sequencial",
};

export const SHIFTER_SENSOR_LABELS: Record<S["ShifterSensor"], string> = {
  Potentiometer: "Potenciômetro",
  Hall: "Hall",
  Magnetic: "Magnético",
};

export const MECHANISM_LABELS: Record<S["ShifterMechanism"], string> = {
  Spring: "Mola",
  PlanetaryGear: "Engrenagem planetária",
};

export const ORIENTATION_LABELS: Record<S["HandbrakeOrientation"], string> = {
  Vertical: "Vertical",
  Horizontal: "Horizontal",
  VerticalAndHorizontal: "Vertical e horizontal",
};

export const ACCESSORY_TYPE_LABELS: Record<S["AccessoryType"], string> = {
  Adapter: "Adaptador",
  ButtonBox: "Button box",
  EmergencyStop: "Botão de emergência",
  PedalPlate: "Placa de pedais",
  Dashboard: "Painel",
};
