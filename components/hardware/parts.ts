/**
 * Hardware part data. Text lives here, never in the 3D, so sections can render
 * captions, lists and tooltips from one source. Sentences carry no full stop
 * (they are captions); add one if you set them as running text.
 */

export type HardwareDevice = "field-node" | "grading-station";

export type FieldNodePart = "spike" | "enclosure" | "vent" | "solar" | "antenna" | "led";
export type GradingStationPart = "tray" | "load-cell" | "camera" | "refractometer" | "probe" | "screen";

export type HardwarePart<Id extends string = string> = {
  /** Pass as `highlight` to the matching 3D model. */
  id: Id;
  device: HardwareDevice;
  name: string;
  /** What the part measures, or null when it measures nothing. */
  measures: string | null;
  /** Unit(s) of the measurement, set in mono wherever a value appears. Null when none. */
  unit: string | null;
  sentence: string;
};

export const HARDWARE_PARTS: {
  fieldNode: HardwarePart<FieldNodePart>[];
  gradingStation: HardwarePart<GradingStationPart>[];
} = {
  fieldNode: [
    {
      id: "spike",
      device: "field-node",
      name: "Soil probe",
      measures: "Soil moisture",
      unit: "%",
      sentence: "Sits in the bed beside the roots and reads how wet the soil is",
    },
    {
      id: "enclosure",
      device: "field-node",
      name: "Sealed enclosure",
      measures: "Air temperature, humidity, light",
      unit: "°C · % RH · lux",
      sentence: "Holds the ESP32 board and battery, sealed against heat and spray",
    },
    {
      id: "vent",
      device: "field-node",
      name: "Gas vent",
      measures: "Ethylene (ripening)",
      unit: "ppm",
      sentence: "Lets air reach the ethylene sensor so the node can tell when fruit is ripening",
    },
    {
      id: "solar",
      device: "field-node",
      name: "Solar panel",
      measures: null,
      unit: null,
      sentence: "Charges the battery, so the node needs no cable",
    },
    {
      id: "antenna",
      device: "field-node",
      name: "Antenna",
      measures: null,
      unit: null,
      sentence: "Sends readings over Bluetooth LE and Wi-Fi to the gateway",
    },
    {
      id: "led",
      device: "field-node",
      name: "Status light",
      measures: null,
      unit: null,
      sentence: "Shows green while the node is reporting",
    },
  ],
  gradingStation: [
    {
      id: "tray",
      device: "grading-station",
      name: "Tray and conveyor",
      measures: null,
      unit: null,
      sentence: "Carries each batch past every sensor in one pass",
    },
    {
      id: "load-cell",
      device: "grading-station",
      name: "Load cell",
      measures: "Weight",
      unit: "kg",
      sentence: "Weighs the batch as it stops on the plate",
    },
    {
      id: "camera",
      device: "grading-station",
      name: "Overhead camera",
      measures: "Size, colour, condition",
      unit: "mm",
      sentence: "Looks down on the batch to read size, colour and surface condition",
    },
    {
      id: "refractometer",
      device: "grading-station",
      name: "Refractometer",
      measures: "Sugar content",
      unit: "°Brix",
      sentence: "Reads sugar content, which size and colour cannot show",
    },
    {
      id: "probe",
      device: "grading-station",
      name: "Firmness probe",
      measures: "Firmness",
      unit: "N",
      sentence: "Presses the fruit to read how firm it is",
    },
    {
      id: "screen",
      device: "grading-station",
      name: "Screen",
      measures: null,
      unit: null,
      sentence: "Shows the batch readout and its grade",
    },
  ],
};
