import { apiRequest } from "./api";
import { getLoggedInAuthToken } from "./employee-session-service";

type UnknownRecord = Record<string, unknown>;

export type JobHistoryItem = {
  date: string;
  description: string;
  fromPosition: string;
  id: string;
  organization: string;
  position: string;
  status: string;
  type: string;
};

export type PayrollItem = {
  amount: string;
  basicSalary: string;
  components: PayrollComponent[];
  deductions: string;
  details: PayrollDetailField[];
  id: string;
  paidAt: string;
  period: string;
  status: string;
  totalAllowance: string;
};

export type PayrollDetailField = {
  key: string;
  label: string;
  value: string;
};

export type PayrollComponent = {
  amount: string;
  id: string;
  label: string;
  type: string;
};

export type InsuranceInfo = {
  memberNumber: string;
  policyNumber: string;
  provider: string;
  status: string;
  type: string;
  validUntil: string;
};

function getAuthHeaders() {
  const token = getLoggedInAuthToken();

  if (!token) {
    throw new Error("Token login tidak tersedia.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function readString(record: UnknownRecord, key: string) {
  const value = record[key];

  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return undefined;
}

function readNumber(record: UnknownRecord, key: string) {
  const value = record[key];

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalizedValue = value.replace(/[^\d,.-]/g, "").replace(",", ".");
    const numericValue = Number(normalizedValue);

    if (Number.isFinite(numericValue)) {
      return numericValue;
    }
  }

  return undefined;
}

function findList(data: unknown, keys: string[] = [], depth = 0): unknown[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (!isRecord(data) || depth > 5) {
    return [];
  }

  const candidates = [
    ...keys.map((key) => data[key]),
    data.data,
    data.items,
    data.results,
    data.records,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }

    if (isRecord(candidate) && Array.isArray(candidate.data)) {
      return candidate.data;
    }
  }

  for (const candidate of candidates) {
    const nestedList = findList(candidate, keys, depth + 1);

    if (nestedList.length > 0) {
      return nestedList;
    }
  }

  return [];
}

function readNestedString(record: UnknownRecord, keys: string[], nestedKeys: string[]) {
  for (const key of keys) {
    const directValue = readString(record, key);

    if (directValue) {
      return directValue;
    }

    const nestedValue = record[key];

    if (isRecord(nestedValue)) {
      for (const nestedKey of nestedKeys) {
        const value = readString(nestedValue, nestedKey);

        if (value) {
          return value;
        }
      }
    }
  }

  return undefined;
}

function firstAvailableString(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = readString(record, key);

    if (value) {
      return value;
    }
  }

  return undefined;
}

function combinePeriod(record: UnknownRecord) {
  const month = firstAvailableString(record, ["bulan", "month"]);
  const year = firstAvailableString(record, ["tahun", "year"]);

  if (month && year) {
    return formatPayrollPeriod(`${month} ${year}`);
  }

  return undefined;
}

const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatPayrollPeriod(period: string) {
  const value = period.trim();
  const monthYearMatch = value.match(/^(\d{1,2})[\s/-]+(\d{4})$/);

  if (monthYearMatch) {
    const monthIndex = Number(monthYearMatch[1]) - 1;

    if (monthIndex >= 0 && monthIndex < INDONESIAN_MONTHS.length) {
      return `${INDONESIAN_MONTHS[monthIndex]} ${monthYearMatch[2]}`;
    }
  }

  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return `${INDONESIAN_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }

  return value.replace(/\b(\d{1,2})\b/g, (match) => {
    const monthIndex = Number(match) - 1;
    return monthIndex >= 0 && monthIndex < INDONESIAN_MONTHS.length
      ? INDONESIAN_MONTHS[monthIndex]
      : match;
  });
}

function formatPayrollAmount(value: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatPayrollAmountString(value?: string) {
  if (!value) {
    return undefined;
  }

  const normalizedValue = value.replace(/[^\d,.-]/g, "").replace(",", ".");
  const numericValue = Number(normalizedValue);

  if (!Number.isFinite(numericValue)) {
    return value;
  }

  return formatPayrollAmount(numericValue);
}

function readFirstAvailableNumber(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = readNumber(record, key);

    if (value !== undefined) {
      return value;
    }
  }

  return undefined;
}

function readComponentAmount(record: UnknownRecord) {
  return readFirstAvailableNumber(record, [
    "amount",
    "nominal",
    "nilai",
    "value",
    "total",
    "jumlah",
    "subtotal",
    "salary",
    "gaji",
  ]);
}

function readComponentText(record: UnknownRecord) {
  return [
    "type",
    "tipe",
    "jenis",
    "category",
    "kategori",
    "name",
    "nama",
    "label",
    "kode",
    "code",
    "komponen",
    "attribute",
    "atribut",
  ]
    .map((key) => readString(record, key))
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function readComponentLabel(record: UnknownRecord) {
  return (
    firstAvailableString(record, [
      "name",
      "nama",
      "label",
      "komponen",
      "attribute",
      "atribut",
      "description",
      "keterangan",
    ]) ||
    readNestedString(
      record,
      ["salary_attribute", "salaryAttribute", "atribut_gaji", "atributGaji", "component"],
      ["name", "nama", "label", "komponen", "attribute", "atribut"]
    ) ||
    "Atribut Gaji"
  );
}

function getPayrollComponents(record: UnknownRecord) {
  return findList(record, [
    "atribut_gaji",
    "atributGaji",
    "salary_attributes",
    "salaryAttributes",
    "payroll_attributes",
    "payrollAttributes",
    "payroll_details",
    "payrollDetails",
    "details",
    "detail",
    "components",
    "komponen",
    "rincian",
    "items",
  ]).filter(isRecord);
}

function parsePayrollComponents(record: UnknownRecord): PayrollComponent[] {
  return getPayrollComponents(record)
    .map((component, index) => {
      const amount = readComponentAmount(component);

      if (amount === undefined) {
        return undefined;
      }

      return {
        amount: formatPayrollAmount(Math.abs(amount)),
        id: readString(component, "id") || `${index}`,
        label: readComponentLabel(component),
        type:
          firstAvailableString(component, ["type", "tipe", "jenis", "category", "kategori"]) ||
          "-",
      };
    })
    .filter((component): component is PayrollComponent => Boolean(component));
}

function readNestedPayrollNumber(record: UnknownRecord, parentKeys: string[], valueKeys: string[]) {
  for (const parentKey of parentKeys) {
    const parent = record[parentKey];

    if (!isRecord(parent)) {
      continue;
    }

    const value = readFirstAvailableNumber(parent, valueKeys);

    if (value !== undefined) {
      return formatPayrollAmount(value);
    }
  }

  return undefined;
}

function sumPayrollComponents(record: UnknownRecord, matcher: (text: string) => boolean) {
  const total = getPayrollComponents(record).reduce((sum, component) => {
    const text = readComponentText(component);
    const amount = readComponentAmount(component);

    if (amount === undefined || !matcher(text)) {
      return sum;
    }

    return sum + Math.abs(amount);
  }, 0);

  return total > 0 ? formatPayrollAmount(total) : undefined;
}

function readPayrollComponentValue(record: UnknownRecord, matcher: (text: string) => boolean) {
  const component = getPayrollComponents(record).find((item) => matcher(readComponentText(item)));
  const amount = component ? readComponentAmount(component) : undefined;

  return amount !== undefined ? formatPayrollAmount(Math.abs(amount)) : undefined;
}

const PAYROLL_DETAIL_FIELDS: Array<{ key: string; label: string; type: "amount" | "text" }> = [
  { key: "gaji_pokok", label: "Gaji Pokok", type: "amount" },
  { key: "tunjangan_jabatan", label: "Tunjangan Jabatan", type: "amount" },
  { key: "tunjangan_perumahan", label: "Tunjangan Perumahan", type: "amount" },
  { key: "tunjangan_admin_bank", label: "Tunjangan Admin Bank", type: "amount" },
  { key: "tunjangan_jpk", label: "Tunjangan JPK", type: "amount" },
  { key: "tunjangan_pajak", label: "Tunjangan Pajak", type: "amount" },
  { key: "er_jamsostek_jkk", label: "ER Jamsostek JKK", type: "amount" },
  { key: "er_jamsostek_jht", label: "ER Jamsostek JHT", type: "amount" },
  { key: "er_jamsostek_jkm", label: "ER Jamsostek JKM", type: "amount" },
  { key: "tunjangan_jpk_pensiun", label: "Tunjangan JPK Pensiun", type: "amount" },
  { key: "tunjangan_jp_bpjs", label: "Tunjangan JP BPJS", type: "amount" },
  { key: "potongan_mandiri_inhealth", label: "Potongan Mandiri Inhealth", type: "amount" },
  { key: "thr_days", label: "Hari THR", type: "text" },
  { key: "thr", label: "THR", type: "amount" },
  { key: "bonus", label: "Bonus", type: "amount" },
  { key: "keterangan_bonus", label: "Keterangan Bonus", type: "text" },
  { key: "total_gaji", label: "Total Gaji", type: "amount" },
];

function readPayrollDetailFields(record: UnknownRecord): PayrollDetailField[] {
  return PAYROLL_DETAIL_FIELDS.map((field) => {
    const rawValue = readString(record, field.key);

    if (!rawValue) {
      return undefined;
    }

    return {
      key: field.key,
      label: field.label,
      value: field.type === "amount" ? formatPayrollAmountString(rawValue) || rawValue : rawValue,
    };
  }).filter((field): field is PayrollDetailField => Boolean(field));
}

export function getMutations() {
  return apiRequest("/mutations", {
    method: "GET",
    headers: getAuthHeaders(),
  });
}

export function getPayroll() {
  return apiRequest("/payroll", {
    method: "GET",
    headers: getAuthHeaders(),
  });
}

export function getPayrollDetail(id: string) {
  return apiRequest(`/payroll/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
}

export function getInsurance() {
  return apiRequest("/insurance", {
    method: "GET",
    headers: getAuthHeaders(),
  });
}

export function parseJobHistory(data: unknown): JobHistoryItem[] {
  return findList(data, ["mutations", "mutation", "riwayat_mutasi", "riwayatJabatan", "job_history"]).map((item, index) => {
    if (!isRecord(item)) {
      return {
        date: "-",
        description: String(item),
        fromPosition: "-",
        id: String(index),
        organization: "-",
        position: "Riwayat Jabatan",
        status: "-",
        type: "-",
      };
    }

    const fromPosition =
      readNestedString(
        item,
        ["jabatan_lama", "from_position", "old_position", "old_jabatan", "posisi_lama"],
        ["nama_jabatan", "nama", "name", "title", "position"]
      ) || "-";
    const position =
      readNestedString(
        item,
        [
          "jabatan_baru",
          "to_position",
          "new_position",
          "new_jabatan",
          "posisi_baru",
          "jabatan",
          "position",
        ],
        ["nama_jabatan", "nama", "name", "title", "position"]
      ) || "Riwayat Jabatan";
    const organization =
      readNestedString(
        item,
        ["unit", "divisi", "department", "departemen", "branch", "cabang", "lokasi"],
        ["nama", "name", "title", "kode", "code"]
      ) || "-";

    return {
      id: readString(item, "id") || String(index),
      fromPosition,
      organization,
      position,
      description:
        readString(item, "keterangan") ||
        readString(item, "description") ||
        readString(item, "deskripsi") ||
        readString(item, "reason") ||
        readString(item, "jenis_mutasi") ||
        "-",
      date:
        readString(item, "tanggal") ||
        readString(item, "tanggal_mulai") ||
        readString(item, "tanggal_efektif") ||
        readString(item, "effective_date") ||
        readString(item, "created_at") ||
        "-",
      status: readString(item, "status") || "-",
      type:
        readString(item, "jenis_mutasi") ||
        readString(item, "type") ||
        readString(item, "tipe") ||
        "Mutasi",
    };
  });
}

export function parsePayroll(data: unknown): PayrollItem[] {
  return findList(data, [
    "payroll",
    "payrolls",
    "payroll_data",
    "salary",
    "salaries",
    "gaji",
    "slip_gaji",
    "slips",
    "project_payroll",
    "projectPayroll",
  ]).map(parsePayrollRecord);
}

function parsePayrollRecord(item: unknown, index = 0): PayrollItem {
    if (!isRecord(item)) {
      return {
        amount: String(item),
        basicSalary: "-",
        components: [],
        deductions: "-",
        details: [],
        id: String(index),
        paidAt: "-",
        period: "Payroll",
        status: "-",
        totalAllowance: "-",
      };
    }

    return {
      id: readString(item, "id") || String(index),
      period:
        formatPayrollPeriod(
          firstAvailableString(item, [
            "periode",
            "period",
            "periode_gaji",
            "payroll_period",
            "bulan_tahun",
            "month_year",
          ]) ||
            combinePeriod(item) ||
            firstAvailableString(item, ["tanggal", "pay_date", "paid_at", "created_at"]) ||
            "Payroll"
        ) ||
        "Payroll",
      amount:
        formatPayrollAmountString(
          firstAvailableString(item, [
            "take_home_pay",
            "thp",
            "net_salary",
            "net_amount",
            "gaji_bersih",
            "total_gaji",
            "total",
            "amount",
            "nominal",
            "gaji",
          ])
        ) ||
        sumPayrollComponents(item, (text) => text.includes("earning") || text.includes("pendapatan")) ||
        "-",
      basicSalary:
        formatPayrollAmountString(
          firstAvailableString(item, [
            "basic_salary",
            "gaji_pokok",
            "salary",
            "base_salary",
            "pokok",
          ])
        ) ||
        readNestedPayrollNumber(
          item,
          ["gaji", "salary", "atribut_gaji", "atributGaji", "salary_attribute", "salaryAttribute"],
          ["basic_salary", "gaji_pokok", "salary", "base_salary", "pokok", "nominal", "amount"]
        ) ||
        readPayrollComponentValue(
          item,
          (text) =>
            text.includes("gaji pokok") ||
            text.includes("basic salary") ||
            text.includes("base salary") ||
            text === "pokok"
        ) ||
        "-",
      totalAllowance:
        formatPayrollAmountString(
          firstAvailableString(item, [
            "total_allowance",
            "allowances",
            "tunjangan",
            "total_tunjangan",
            "allowance",
            "total_earnings",
            "pendapatan",
            "total_pendapatan",
          ])
        ) ||
        readNestedPayrollNumber(
          item,
          ["gaji", "salary", "atribut_gaji", "atributGaji", "salary_attribute", "salaryAttribute"],
          ["total_allowance", "allowances", "tunjangan", "total_tunjangan", "allowance"]
        ) ||
        sumPayrollComponents(
          item,
          (text) =>
            text.includes("tunjangan") ||
            text.includes("allowance") ||
            text.includes("bonus") ||
            text.includes("insentif") ||
            text.includes("lembur")
        ) ||
        "0",
      deductions:
        formatPayrollAmountString(
          firstAvailableString(item, [
            "total_deduction",
            "deductions",
            "potongan",
            "total_potongan",
            "deduction",
            "total_deductions",
          ])
        ) ||
        readNestedPayrollNumber(
          item,
          ["gaji", "salary", "atribut_gaji", "atributGaji", "salary_attribute", "salaryAttribute"],
          ["total_deduction", "deductions", "potongan", "total_potongan", "deduction"]
        ) ||
        sumPayrollComponents(
          item,
          (text) =>
            text.includes("potongan") ||
            text.includes("deduction") ||
            text.includes("bpjs") ||
            text.includes("pph") ||
            text.includes("pajak") ||
            text.includes("kasbon")
        ) ||
        "0",
      paidAt: firstAvailableString(item, ["paid_at", "pay_date", "tanggal_bayar", "tanggal"]) || "-",
      status: firstAvailableString(item, ["status", "payment_status", "status_pembayaran"]) || "-",
      components: parsePayrollComponents(item),
      details: readPayrollDetailFields(item),
    };
}

export function parsePayrollDetail(data: unknown): PayrollItem | undefined {
  const list = findList(data, [
    "payroll",
    "payrolls",
    "payroll_data",
    "salary",
    "salaries",
    "gaji",
    "slip_gaji",
    "slips",
    "project_payroll",
    "projectPayroll",
  ]);

  if (list.length > 0) {
    return parsePayrollRecord(list[0]);
  }

  if (isRecord(data) && isRecord(data.data)) {
    return parsePayrollRecord(data.data);
  }

  if (isRecord(data)) {
    return parsePayrollRecord(data);
  }

  return undefined;
}

export function parseInsurance(data: unknown): InsuranceInfo {
  const list = findList(data, ["insurance", "insurances", "asuransi", "benefits"]);
  const source = list[0] || (isRecord(data) && isRecord(data.data) ? data.data : data);

  if (!isRecord(source)) {
    return {
      memberNumber: "-",
      policyNumber: "-",
      provider: "-",
      status: "-",
      type: "-",
      validUntil: "-",
    };
  }

  return {
    provider:
      readNestedString(
        source,
        ["provider", "nama_asuransi", "insurance", "asuransi", "company", "perusahaan"],
        ["nama", "name", "provider", "title", "nama_asuransi"]
      ) ||
      "-",
    policyNumber:
      firstAvailableString(source, [
        "policy_number",
        "nomor_polis",
        "no_polis",
        "polis",
        "policy_no",
      ]) || "-",
    memberNumber:
      firstAvailableString(source, [
        "member_number",
        "nomor_peserta",
        "no_peserta",
        "member_no",
        "card_number",
        "nomor_kartu",
      ]) || "-",
    type: firstAvailableString(source, ["type", "jenis", "jenis_asuransi", "insurance_type"]) || "-",
    validUntil:
      firstAvailableString(source, [
        "valid_until",
        "expired_at",
        "tanggal_berakhir",
        "masa_berlaku",
        "end_date",
      ]) || "-",
    status: firstAvailableString(source, ["status", "status_asuransi", "is_active"]) || "-",
  };
}
