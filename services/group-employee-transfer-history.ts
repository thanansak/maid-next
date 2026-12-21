import api from "@/lib/axios";
import type { TransferHistoryData } from "@/types/group-employee-transfer-history";

export async function fetchTransferHistories(
  limit = 20
): Promise<TransferHistoryData[]> {
  const res = await api.get<TransferHistoryData[]>(
    `/api/group-employee-transfer-histories?limit=${limit}`
  );
  return res.data;
}
