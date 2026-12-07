import type { IndustrySolution } from "@/lib/types/catalog";

export const INDUSTRY_SOLUTIONS: IndustrySolution[] = [
  {
    id: "sol-electronics-testing",
    slug: "electronics-electrical-testing",
    code: "IND-01",
    title: "Electronics & Electrical Testing",
    subtitle: "High-precision signal capture, component impedance & bench verification",
    heroImage: "/images/industry-rd-lab.jpg",
    summary:
      "Equip validation engineers with 14-bit oscilloscopes, 5.5-digit True-RMS multimeters, and LCR bridges for repeatable circuit verification.",
    overview:
      "Modern mixed-signal PCBs combine low-voltage digital buses with sensitive analog front-ends. LOVOKIT configures calibrated bench stacks that eliminate measurement blind spots across voltage, impedance, and waveform integrity.",
    challenges: [
      "Capturing micro-volt ripple on dense power rails without ADC quantization noise",
      "Decoding SPI, I2C, UART, and CAN protocol anomalies alongside analog timing",
      "Verifying passive inductor and capacitor ESR tolerances before board assembly",
    ],
    recommendedEquipment: [
      "4-Channel 14-Bit Digital Storage Oscilloscopes",
      "5.5-Digit Dual-Display Benchtop Multimeters",
      "100 kHz Precision Benchtop LCR Bridges",
      "Dual-Channel Arbitrary Function Generators",
    ],
    productSlugs: [
      "owon-xds3104ae-100mhz-4ch-14bit-oscilloscope",
      "owon-xdm2041-5-5-digit-benchtop-digital-multimeter",
      "matrix-lcr-8101-100khz-precision-benchtop-lcr-meter",
      "owon-dge2070-70mhz-dual-channel-arbitrary-function-generator",
    ],
    metrics: [
      { label: "Vertical Resolution", value: "Up to 14-bit" },
      { label: "Basic DCV Accuracy", value: "0.015%" },
      { label: "LCR Precision", value: "0.05%" },
    ],
  },
  {
    id: "sol-rd",
    slug: "research-and-development",
    code: "IND-02",
    title: "Research & Development Labs",
    subtitle: "Complete RF, signal generation & prototyping workstation ecosystems",
    heroImage: "/images/hero-bench.jpg",
    summary:
      "Accelerate hardware R&D cycles from first breadboard prototype to pre-compliance EMI verification with unified benchtop instruments.",
    overview:
      "R&D hardware teams need instruments that integrate cleanly over USB and LAN SCPI automation while remaining intuitive for hands-on debugging. Our R&D workbench packages span RF spectrum analysis, clean linear power, and deep-memory waveform capture.",
    challenges: [
      "Identifying radiated EMI spikes and RF matching issues early before certification",
      "Automating multi-day thermal and voltage sweep characterization scripts",
      "Powering sensitive RF and analog stages without switching-supply noise floor pollution",
    ],
    recommendedEquipment: [
      "1.5 GHz RF Spectrum Analyzers with Tracking Generators",
      "Triple-Channel Ultra-Low-Noise Linear DC Supplies",
      "70 MHz Arbitrary Waveform Generators",
    ],
    productSlugs: [
      "owon-xsa815-tg-1-5ghz-spectrum-analyzer-tracking-generator",
      "owon-xds3104ae-100mhz-4ch-14bit-oscilloscope",
      "matrix-mps-3005l-3-triple-channel-dc-power-supply",
    ],
    metrics: [
      { label: "RF Noise Floor", value: "-161 dBm/Hz" },
      { label: "Linear Ripple", value: "< 1 mVrms" },
      { label: "Remote Control", value: "SCPI / LAN / USB" },
    ],
  },
  {
    id: "sol-education",
    slug: "educational-institutions",
    code: "IND-03",
    title: "Educational Institutions",
    subtitle: "Rugged trainer kits & classroom instrumentation for colleges and polytechnics",
    heroImage: "/images/about-lab-facility.jpg",
    summary:
      "Turnkey ECE, EEE, and Mechatronics laboratory packages built for student safety, curriculum repeatability, and institutional tender billing.",
    overview:
      "Universities and technical training institutes require hardware that withstands continuous student use while demonstrating real-world engineering behavior. LOVOKIT supplies modular trainer kits paired with reliable oscilloscopes and power supplies.",
    challenges: [
      "Preventing costly bench downtime from accidental student short-circuits",
      "Standardizing lab benches across 20–60 student stations on tight academic budgets",
      "Meeting university tender specifications with formal GST & warranty documentation",
    ],
    recommendedEquipment: [
      "Analog & Digital Electronics Trainer Kits",
      "USB PC Oscilloscopes for Laptop-Based Labs",
      "Short-Circuit Protected Triple DC Power Supplies",
    ],
    productSlugs: [
      "lovokit-et-210-analog-digital-electronics-educational-trainer-kit",
      "hantek-6022be-20mhz-2ch-usb-pc-oscilloscope",
      "matrix-mps-3005l-3-triple-channel-dc-power-supply",
    ],
    metrics: [
      { label: "Protection", value: "Current-Limited" },
      { label: "Institutional Warranty", value: "Up to 3 Years" },
      { label: "Procurement", value: "GST / Tender Ready" },
    ],
  },
  {
    id: "sol-power-battery",
    slug: "battery-testing-power-electronics",
    code: "IND-04",
    title: "Battery Testing & Power Electronics",
    subtitle: "Dynamic electronic loads, AC sources & converter efficiency benches",
    heroImage: "/images/industry-power-ev.jpg",
    summary:
      "Validate Li-ion/LFP packs, EV chargers, solar inverters, and industrial SMPS topologies under programmable transient and grid profiles.",
    overview:
      "Power electronics engineers require accurate high-current sink and source instrumentation capable of dynamic load steps, brownout simulation, and long-duration thermal burn-in without drift.",
    challenges: [
      "Simulating 25 kHz dynamic load steps on DC-DC converters and battery BMS boards",
      "Testing global 110V/230V/400Hz AC input stability and inrush current behavior",
      "Measuring true battery amp-hour and watt-hour discharge profiles accurately",
    ],
    recommendedEquipment: [
      "300W Programmable DC Electronic Loads",
      "1000VA Programmable Pure-Sine AC Power Sources",
      "High-Resolution 14-Bit Power Oscilloscopes",
    ],
    productSlugs: [
      "matrix-mel-3030-300w-programmable-dc-electronic-load",
      "matrix-aps-7100-1kva-programmable-ac-power-source",
      "owon-xds3104ae-100mhz-4ch-14bit-oscilloscope",
    ],
    metrics: [
      { label: "Dynamic Load", value: "25 kHz Slew" },
      { label: "AC THD", value: "< 0.3% Pure Sine" },
      { label: "Load Power", value: "300W Continuous" },
    ],
  },
  {
    id: "sol-manufacturing",
    slug: "manufacturing-production-automation",
    code: "IND-05",
    title: "Manufacturing, QA & Industrial Automation",
    subtitle: "High-speed ATE pass/fail stations, Hipot safety & environmental audits",
    heroImage: "/images/prod-ac-source.jpg",
    summary:
      "Standardize end-of-line dielectric Hipot compliance, automated multimeter logging, and HVAC cleanroom airflow checks on your factory floor.",
    overview:
      "Production environments demand fast cycle times, clear Pass/Fail indicators, PLC/SCPI remote integration, and traceable electrical safety testing compliant with IEC standards.",
    challenges: [
      "Reducing end-of-line electrical safety test bottlenecks without sacrificing arc sensitivity",
      "Integrating multimeter and LCR pass/fail binning directly with production PLCs",
      "Auditing cleanroom ventilation and industrial cooling airflow quickly",
    ],
    recommendedEquipment: [
      "5kV AC / 6kV DC Hipot & Insulation Safety Testers",
      "High-Speed 65 rdgs/s Benchtop Multimeters",
      "Digital Vane Anemometers & Airflow Meters",
    ],
    productSlugs: [
      "matrix-est-5050-5kv-ac-dc-hipot-electrical-safety-tester",
      "owon-xdm2041-5-5-digit-benchtop-digital-multimeter",
      "uni-t-ut363bt-digital-vane-anemometer-airflow-meter",
    ],
    metrics: [
      { label: "Arc Shutdown", value: "< 1 ms" },
      { label: "Hipot Output", value: "5 kV AC / 6 kV DC" },
      { label: "Logging Speed", value: "65 readings/sec" },
    ],
  },
];
